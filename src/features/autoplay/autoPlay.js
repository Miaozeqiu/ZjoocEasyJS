import settings from '../../core/settings.js';
import { BUFFER_STALLED } from '../../platform/zjooc/hlsBuffer.js';
import { createDialog, createDialogButton } from '../../ui/dialog.js';
import { doVideo, stopDoVideo } from '../speedrun/doVideo.js';
// 全局控制变量
let isRunning = false;
let runId = 0;
let cancelCurrentVideo = null;
let closeTaskModal = null;

// 配置常量
const DELAY_BETWEEN_CLICKS = 200; // 点击后最短等待，给页面开始切换的时间
const DELAY_AFTER_CLICK = 2000; // 等待页面切换完成的最长时间（毫秒）
const DELAY_AFTER_FINISH = 500; // 单个课件完成后稍等，给站点保存进度
const MAX_RETRY = 3; // 最大重试次数
const CHECK_INTERVAL = 500; // 视频进度检测间隔（毫秒）
const STUCK_LIMIT = 10000; // 正常播放时无进度多久算卡住（毫秒）
const BUFFERING_STUCK_LIMIT = 30000; // 缓冲时无进度多久算卡住（毫秒）
const START_TIMEOUT = 15000; // 调用 play() 后多久还没开始播放算失败（毫秒）
const FIND_VIDEO_TIMEOUT = 10000; // 等待视频元素出现的最长时间（毫秒）
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function waitUntil(predicate, { timeout = DELAY_AFTER_CLICK, interval = 100, active } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (active && !active()) return false;
    if (predicate()) return true;
    await sleep(interval);
  }
  return predicate();
}

function findCompleteButton() {
  return Array.from(document.querySelectorAll('button'))
    .find(btn => btn.textContent.includes('完成学习'));
}

function currentVideo() {
  return Array.from(document.querySelectorAll('video'))
    .find(video => video.checkVisibility?.() !== false);
}

function currentVideoKey(video) {
  if (!video) return '';
  return video.currentSrc || video.src || video.getAttribute('src') || '';
}

// CKPlayer 的类名带随机后缀。只操作当前课件播放器内的清晰度菜单。
function qualityLabel(video) {
  return video?.closest('#video-show > [class^="ckplayer"]')
    ?.querySelector('[data-title="点击选择清晰度"]')?.textContent.trim();
}

function standardDefinitionOption(video) {
  if (!['高清', '超清'].includes(qualityLabel(video))) return null;
  const menu = video.parentElement.querySelector(':scope > [class^="definitionp"]');
  if (!menu) return null;
  return Array.from(menu.children).find(item =>
    item.tagName === 'P' && item.textContent.trim() === '标清');
}

function escapeHtml(text) {
  return String(text ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function normalizeText(text) {
  return String(text ?? '').replace(/\s+/g, '');
}

// 所有节展平成一维数组，下标与页面上的节一一对应
function flattenSections(parsedData) {
  return (parsedData.data || []).flatMap(chapter => chapter.children || []);
}

// 创建任务树结构
function createTaskTree(parsedData, defaultTasks) {
  const taskMap = new Map();
  defaultTasks.forEach(([sectionIndex, lessons]) => {
    lessons.forEach(lesson => {
      taskMap.set(`${sectionIndex}-${lesson.index}`, true);
    });
  });

  // 计算全局的sectionIndex
  let globalSectionIndex = 0;

  return (parsedData.data || []).map((chapter, chapterIndex) => {
    const chapterChildren = (chapter.children || []).map((section) => {
      const currentSectionIndex = globalSectionIndex++;
      return {
        name: section.name,
        sectionIndex: currentSectionIndex, // 使用全局递增的索引
        children: (section.children || []).map((lesson, lessonIndex) => {
          const isNotCompleted = lesson.learnStatus !== 2;
          return {
            name: lesson.name,
            chapterIndex,
            sectionIndex: currentSectionIndex, // 使用全局递增的索引
            lessonIndex,
            resourceType: lesson.resourceType,
            defaultSelected: isNotCompleted,
            selected: taskMap.has(`${currentSectionIndex}-${lessonIndex}`) || isNotCompleted
          };
        })
      };
    });

    return {
      name: chapter.name,
      children: chapterChildren
    };
  });
}

// 修改findTasks函数，使用全局递增的sectionIndex
function findTasks(parsedData) {
  let globalSectionIndex = 0;

  return (parsedData.data || [])
    .flatMap(chapter => {
      const sectionResults = (chapter.children || []).map((section) => {
        const currentSectionIndex = globalSectionIndex++;

        const lessons = (section.children || [])
          .map((lesson, lessonIndex) =>
            lesson.learnStatus !== 2
              ? {
                index: lessonIndex,
                resourceType: lesson.resourceType,
                chapterName: "",
                sectionName: section.name,
                lessonName: lesson.name
              }
              : null
          )
          .filter(Boolean);

        return lessons.length ? [currentSectionIndex, lessons] : null;
      }).filter(Boolean);

      return sectionResults;
    });
}

// 显示任务选择弹窗
function showTaskModal(taskTree) {
  return new Promise(resolve => {
    const { dialog, body, actions } = createDialog('请选择要完成的课件');
    dialog.classList.add('ze-task-dialog');

    const renderTree = items => items.map(item => item.children ? `
      <div class="ze-task-group">
        <strong>${escapeHtml(item.name)}</strong>
        <div class="ze-task-children">${renderTree(item.children)}</div>
      </div>
    ` : `
      <label class="ze-task-choice">
        <input type="checkbox" class="task-checkbox" ${item.selected ? 'checked' : ''}
          data-unfinished="${item.defaultSelected}"
          data-section="${item.sectionIndex}" data-lesson="${item.lessonIndex}"
          data-resource-type="${item.resourceType}">
        <span>${escapeHtml(item.name)}（${item.resourceType === 1 ? '视频' : '文档'}）</span>
      </label>
    `).join('');

    body.innerHTML = renderTree(taskTree);
    const choices = Array.from(body.querySelectorAll('input.task-checkbox'));

    const close = (result) => {
      closeTaskModal = null;
      dialog.close();
      resolve(result);
    };

    const handleConfirm = () => {
      const selectedTasks = [];
      // 使用更可靠的选择器并确保正确获取所有选中的复选框
      const checkboxes = choices.filter(input => input.checked);
      console.log('选中的复选框数量:', checkboxes.length);

      checkboxes.forEach(checkbox => {
        // 确保数据属性存在且正确转换为整数
        const sectionIndex = parseInt(checkbox.dataset.section, 10);
        const lessonIndex = parseInt(checkbox.dataset.lesson, 10);
        const resourceType = parseInt(checkbox.dataset.resourceType, 10);

        // 验证数据有效性
        if (!isNaN(sectionIndex) && !isNaN(lessonIndex) && !isNaN(resourceType)) {
          selectedTasks.push({
            sectionIndex,
            lessonIndex,
            resourceType
          });
        } else {
          console.error('无效的任务数据:', checkbox.dataset);
        }
      });

      console.log('最终选择的任务:', selectedTasks);
      close(selectedTasks);
    };

    const cancel = createDialogButton('取消', () => close(null));
    cancel.autofocus = true;
    const start = createDialogButton('开始任务', handleConfirm, { primary: true });
    const selection = document.createElement('div');
    selection.className = 'ze-task-selection';
    const count = document.createElement('span');
    count.setAttribute('role', 'status');
    const toggleAll = createDialogButton('全选', () => {
      const checked = !choices.every(input => input.checked);
      choices.forEach(input => { input.checked = checked; });
      syncSelection();
    });
    const unfinished = createDialogButton('仅选未完成', () => {
      choices.forEach(input => { input.checked = input.dataset.unfinished === 'true'; });
      syncSelection();
    });

    function syncSelection() {
      const selected = choices.filter(input => input.checked).length;
      toggleAll.textContent = selected && selected === choices.length ? '取消全选' : '全选';
      count.textContent = `已选 ${selected} / ${choices.length}`;
      start.disabled = selected === 0;
    }

    toggleAll.disabled = unfinished.disabled = choices.length === 0;
    body.addEventListener('change', syncSelection);
    syncSelection();
    selection.append(toggleAll, unfinished, count);
    actions.append(selection, cancel, start);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      close(null);
    });
    closeTaskModal = () => close(null);
    document.body.append(dialog);
    dialog.showModal();
  });
}


// 查找节元素
function findSections() {
  return Array.from(document.querySelectorAll('li span.of_eno'))
    .filter(span => span.parentElement.tagName === 'LI');
}

// 当前页面是否还是课程章节页
function isOnChapterPage() {
  return findSections().length > 0;
}

// 查找课件元素
function findLessons() {
  const allITags = document.getElementsByTagName('i');
  return Array.from(allITags).filter(tag =>
    tag.classList.contains('iconfont') && // 包含 iconfont 类
    tag.parentElement.tagName === 'SPAN' && // 父元素是 <SPAN>
    !tag.classList.contains('icon-bianji') // 不包含 icon-bianji 类
  );
}

// 按名称在元素列表里定位：先精确匹配，再找唯一包含匹配，都不行再退回下标
function pickByName(elements, name, fallbackIndex, getText) {
  const target = normalizeText(name);
  if (target) {
    const exact = elements.filter(el => normalizeText(getText(el)) === target);
    if (exact.length === 1) return { element: exact[0], matchedBy: 'name' };
    const partial = elements.filter(el => normalizeText(getText(el)).includes(target));
    if (partial.length === 1) return { element: partial[0], matchedBy: 'name' };
  }
  return { element: elements[fallbackIndex], matchedBy: 'index' };
}

// 在浙学切课会销毁并重建 CKPlayer。先等待新节点或新媒体源，避免播放上一节。
async function playLesson(active, routeGuard, icon, name) {
  // 同一课件重新打开后也不反复切清晰度。
  const recovery = { triedSD: false };
  for (let attempt = 0; attempt < 2; attempt++) {
    if (!active()) return 'cancelled';
    const label = normalizeText(icon.parentElement.textContent);
    const previous = currentVideo();
    const key = currentVideoKey(previous);
    const alreadySelected = icon.closest('.el-tabs__item')?.classList.contains('is-active');
    const changed = () => {
      const next = currentVideo();
      if (!next) return false;
      const nextKey = currentVideoKey(next);
      return next !== previous || (nextKey && nextKey !== key);
    };
    await clickAndSettle(icon, routeGuard, changed, active);
    if (!active()) return 'cancelled';
    try {
      // 初次点击已选中的课件时，站点有时会保留原播放器。
      return await playVideo(active, alreadySelected && !attempt ? () => true : changed, recovery);
    } catch (error) {
      if (attempt || error.name === 'NotAllowedError') throw error;
      // Vue 可能同时替换课件标签。只重选原来的视频，不能误点同名文档。
      const candidates = findLessons().filter(el =>
        normalizeText(el.parentElement.textContent) === label
        && el.className === icon.className);
      if (candidates.length === 1) icon = candidates[0];
      else if (!candidates.includes(icon)) throw error;
      console.warn('[ZE自动播放] 重新打开课件', name, error.message);
    }
  }
}

function playVideo(active, ready, recovery) {
  return new Promise((resolve, reject) => {
    let video = null;
    let settled = false;
    let attempt = 0;
    let lastTime = 0;
    let lastProgress = Date.now();
    let waitingSince = lastProgress;
    let progressed = false;
    let retried = false;
    let attachments = 0;
    let switching = null;

    function detach() {
      attempt++;
      video?.removeEventListener('ended', onEnded);
      video?.removeEventListener('error', onError);
      video?.removeEventListener(BUFFER_STALLED, onError);
      video = null;
    }

    function finish(result, error) {
      if (settled) return;
      settled = true;
      clearInterval(timer);
      const player = switching?.container.querySelector('video') || video;
      detach();
      if (cancelCurrentVideo === cancel) cancelCurrentVideo = null;
      if (result !== 'done') player?.pause();
      if (error) reject(error);
      else resolve(result);
    }

    function cancel() {
      finish('cancelled');
    }

    function onEnded() {
      if (!active()) return cancel();
      if (!switching && currentVideo() === video && video.ended) finish('done');
    }

    function onError() {
      if (!active()) return cancel();
      if (!switching && currentVideo() === video) recoverOrFail('视频加载出错');
    }

    function recoverOrFail(reason) {
      const option = !recovery.triedSD && standardDefinitionOption(video);
      if (!option) return finish(null, new Error(reason));
      recovery.triedSD = true;
      switching = {
        container: video.closest('#video-show'),
        key: currentVideoKey(video),
        deadline: Date.now() + START_TIMEOUT
      };
      attempt++; // 旧源的 play() 可能在切换后才拒绝。
      console.warn('[ZE自动播放]', reason, '尝试切换标清', video.currentTime);
      option.click();
    }

    function checkSwitch(found) {
      // CKPlayer 通常复用 video 并更换 blob 地址，菜单文字会先于媒体源更新。
      const key = currentVideoKey(found);
      if (key && (found !== video || key !== switching.key) &&
          switching.container.contains(found) && qualityLabel(found) === '标清' &&
          !found.error && found.readyState >= 1) {
        switching = null;
        retried = false;
        // 换源时由站点保留断点。重新绑定事件并应用原来的静音和倍速。
        attach(found);
      } else if (Date.now() >= switching.deadline) {
        finish(null, new Error('切换标清超时'));
      }
    }

    function applySettings() {
      video.muted = settings.mute;
      const rate = parseFloat(settings.speed) || 1;
      if (video.playbackRate !== rate) video.playbackRate = rate;
    }

    function startPlayback() {
      const id = ++attempt;
      lastTime = video.currentTime;
      lastProgress = Date.now();
      applySettings();
      video.play().catch(error => {
        // pause() 或换源会异步拒绝旧的 play()，不能影响新的一次播放。
        if (id !== attempt || settled || currentVideo() !== video) return;
        if (!active()) return cancel();
        if (error.name === 'NotAllowedError') return finish(null, error);
        if (error.name !== 'AbortError') recoverOrFail('视频无法开始播放');
      });
    }

    function attach(found) {
      detach();
      if (++attachments > 3) return finish(null, new Error('播放器反复重建'));
      video = found;
      progressed = false;
      video.addEventListener('ended', onEnded);
      video.addEventListener('error', onError);
      video.addEventListener(BUFFER_STALLED, onError);
      startPlayback();
    }

    function checkProgress() {
      if (!active()) return cancel();
      const found = currentVideo();
      if (switching) return checkSwitch(found);
      if (!found || (!video && !ready())) {
        if (video) {
          detach();
          waitingSince = Date.now();
        }
        if (Date.now() - waitingSince >= FIND_VIDEO_TIMEOUT) {
          finish(null, new Error('等待课件播放器超时'));
        }
        return;
      }
      if (found !== video) return attach(found);
      if (video.ended) return onEnded();
      if (video.error) return onError();
      applySettings();
      // 即使 play() 一直 pending、没有 playing 事件，也必须检查真实进度。
      const now = Date.now();
      if (Math.abs(video.currentTime - lastTime) >= 0.1) {
        lastProgress = now;
        lastTime = video.currentTime;
        progressed = true;
        return;
      }
      const buffering = video.readyState < 3 || video.seeking;
      const limit = !progressed ? START_TIMEOUT : buffering ? BUFFERING_STUCK_LIMIT : STUCK_LIMIT;
      if (now - lastProgress < limit) return;
      const reason = !progressed ? '视频未能开始播放' : buffering ? '视频缓冲超时' : '播放进度停滞';
      console.warn('[ZE自动播放]', reason, {
        time: video.currentTime, paused: video.paused, readyState: video.readyState,
        seeking: video.seeking, rate: video.playbackRate
      });
      if (retried) return recoverOrFail(reason);
      retried = true;
      video.pause();
      startPlayback();
    }

    cancelCurrentVideo = cancel;
    const timer = setInterval(() => {
      try {
        checkProgress();
      } catch (error) {
        finish(null, error);
      }
    }, CHECK_INTERVAL);
  });
}

// 完成学习按钮
async function completeLesson(active) {
  for (let retry = 0; retry < MAX_RETRY; retry++) {
    if (!active()) return false;
    const button = findCompleteButton();

    if (button) {
      button.disabled = false;
      button.click();
      await sleep(DELAY_AFTER_FINISH);
      return true;
    }
    await sleep(1000);
  }
  return false;
}

// 点击页面元素，等新内容出现后再恢复路由监听
async function clickAndSettle(element, routeGuard, ready, active) {
  routeGuard.listenRoute = false;
  try {
    element?.click();
    await sleep(DELAY_BETWEEN_CLICKS);
    if (ready) {
      await waitUntil(ready, { timeout: DELAY_AFTER_CLICK, active });
    } else {
      await sleep(DELAY_AFTER_CLICK);
    }
  } finally {
    routeGuard.listenRoute = true;
  }
}

// 停止执行
function stopAutoPlay() {
  console.log('正在停止自动播放...');
  isRunning = false;

  try {
    stopDoVideo();
  } catch (error) {
    console.error('停止课件速刷时出错:', error);
  }

  if (cancelCurrentVideo) {
    try {
      cancelCurrentVideo();
    } catch (error) {
      console.error('停止视频播放时出错:', error);
    }
  }

  if (closeTaskModal) {
    console.log('正在关闭任务选择窗口');
    closeTaskModal();
  }

  console.log('自动播放已停止');
}


// 主流程
async function autoPlay(parsedData, routeGuard) {
  const myRun = ++runId;
  isRunning = true;
  const active = () => isRunning && runId === myRun;

  console.log("视频速刷：", settings.speedRun);
  if (settings.speedRun) {
    try {
      const ok = await doVideo();
      if (!active() || !ok) {
        return ["info", "用户已停止任务"];
      }
      return ["success", "所有任务已完成"];
    } catch (error) {
      return ["error", "课件速刷失败：" + error.message];
    }
  }
  const sections = findSections();
  if (!sections.length) {
    console.log('未找到节元素');
    return ["error", "请进入 章节内容>任意课件 再尝试自动播放"];
  }

  if (!parsedData || !Array.isArray(parsedData.data) || parsedData.data.length === 0) {
    console.log('未找到数据');
    return ["error", "没有拿到当前课程的章节数据，请刷新页面后重新进入章节内容"];
  }

  const sectionsData = flattenSections(parsedData);
  if (sectionsData.length !== sections.length) {
    console.log(`[ZE自动播放] 页面节数(${sections.length})与章节数据节数(${sectionsData.length})不一致，将优先按名称定位`);
  }

  // 生成默认任务列表
  const defaultTasks = findTasks(parsedData);
  const taskTree = createTaskTree(parsedData, defaultTasks);

  // 显示选择弹窗
  const selectedTasks = await showTaskModal(taskTree);
  console.log(selectedTasks);
  if (!selectedTasks) {
    if (runId === myRun) isRunning = false;
    return ["info", "用户取消任务"];
  }
  if (!active()) return ["info", "已停止自动播放"];

  // 重组任务结构
  const taskMap = new Map();
  selectedTasks.forEach(({ sectionIndex, lessonIndex, resourceType }) => {
    if (!taskMap.has(sectionIndex)) {
      taskMap.set(sectionIndex, []);
    }
    taskMap.get(sectionIndex).push({ index: lessonIndex, resourceType });
  });

  let tasks = Array.from(taskMap.entries());
  if (!tasks.length) {
    console.log('所有任务已完成');
    if (runId === myRun) isRunning = false;
    return ["success", "所有任务已完成"];
  }

  const lessonName = (sectionIndex, index) =>
    sectionsData[sectionIndex]?.children?.[index]?.name || `第${sectionIndex + 1}节第${index + 1}课`;

  const videoFailures = [];
  let failedTasks = new Map();

  try {
    for (let retry = 0; retry < MAX_RETRY; retry++) {
      failedTasks = new Map();
      const markFailed = (sectionIndex, lesson) => {
        if (!failedTasks.has(sectionIndex)) failedTasks.set(sectionIndex, []);
        failedTasks.get(sectionIndex).push(lesson);
      };

      for (const [sectionIndex, lessons] of tasks) {
        if (!active()) break;

        const currentSections = findSections();
        const section = pickByName(
          currentSections,
          sectionsData[sectionIndex]?.name,
          sectionIndex,
          el => el.textContent
        );
        if (!section.element) {
          console.log('[ZE自动播放] 找不到节，跳过:', sectionsData[sectionIndex]?.name);
          lessons.forEach(lesson => markFailed(sectionIndex, lesson));
          continue;
        }
        const firstLessonName = sectionsData[sectionIndex]?.children?.[lessons[0].index]?.name;
        await clickAndSettle(section.element, routeGuard, () => {
          const lessonElements = findLessons();
          if (!lessonElements.length) return false;
          if (!firstLessonName) return true;
          return lessonElements.some(el => normalizeText(el.parentElement?.textContent).includes(normalizeText(firstLessonName)));
        }, active);
        if (!active()) break;

        for (const lesson of lessons) {
          if (!active()) break;
          const { index, resourceType } = lesson;
          const name = lessonName(sectionIndex, index);

          const lessonElements = findLessons();
          const picked = pickByName(lessonElements, name, index, el => el.parentElement?.textContent);
          console.log(`[ZE自动播放] 正在完成「${name}」（${picked.matchedBy === 'name' ? '按名称' : '按序号'}定位，共${lessonElements.length}个课件）`);
          if (!picked.element) {
            console.log('[ZE自动播放] 找不到课件，跳过:', name);
            markFailed(sectionIndex, lesson);
            continue;
          }

          if (resourceType === 1) {
            try {
              const result = await playLesson(active, routeGuard, picked.element, name);
              if (result === 'cancelled') break;
            } catch (error) {
              if (error.name === 'NotAllowedError') {
                throw new Error('浏览器阻止了自动播放，请手动播放一次视频后重试');
              }
              // 已经在当前课件内重试过，避免外层循环再次成倍重试。
              videoFailures.push(name + '（' + error.message + '）');
              continue;
            }
          } else {
            await clickAndSettle(picked.element, routeGuard, findCompleteButton, active);
            if (!active()) break;
            console.log('处理文档类型资源');
            routeGuard.listenRoute = false;
            try {
              const ok = await completeLesson(active);
              if (!ok && active()) {
                console.log(`[ZE自动播放] 文档「${name}」没有找到完成学习按钮`);
                markFailed(sectionIndex, lesson);
                continue;
              }
            } finally {
              routeGuard.listenRoute = true;
            }
          }
          await sleep(DELAY_AFTER_FINISH);
        }
      }

      if (!active() || failedTasks.size === 0 || retry === MAX_RETRY - 1) break;

      tasks = Array.from(failedTasks.entries());
      console.log('开始重试失败的任务:', tasks);
    }
  } catch (error) {
    console.error('执行异常:', error);
    if (runId === myRun) isRunning = false;
    return ["error", `自动播放出错：${error.message}`];
  }

  if (!active()) {
    return ["info", "已停止自动播放"];
  }
  isRunning = false;

  if (failedTasks.size > 0 || videoFailures.length) {
    const names = Array.from(failedTasks.entries())
      .flatMap(([sectionIndex, lessons]) => lessons.map(({ index }) => lessonName(sectionIndex, index)));
    names.push(...videoFailures);
    return ["error", `有${names.length}个课件未完成：${names.join('、')}`];
  }
  return ["success", "所有任务已完成"];
}

export { autoPlay, stopAutoPlay, isOnChapterPage };
