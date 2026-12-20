import getCourseId from '../../platform/zjooc/getCourseId.js';
import { createDialog, createDialogButton } from '../../ui/dialog.js';
import { md5 } from './md5.js';

let isDoVideoRunning = false;
let doVideoModal = null;

function createTimestamp(length = 32) {
    const chars = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function createAjaxTimestamp() {
    return createTimestamp(32) + Date.parse(new Date());
}

function signedHeaders() {
    const timedate = Date.parse(new Date());
    return {
        signcheck: md5(timedate + 'gxpt_lanao'),
        timedate: String(timedate),
    };
}

async function getVideoMsg(courseId) {
    const time = createAjaxTimestamp();
    const url = `https://www.zjooc.cn/ajax?service=/jxxt/api/course/courseStudent/getStudentCourseChapters&params[pageNo]=1&params[courseId]=${courseId}&params[urlNeed]=0&time=${time}&checkTimeout=true`;
    const response = await fetch(url, { headers: signedHeaders() });
    const data = JSON.parse(await response.text());
    const videoMsg = [];

    if (data.data && Array.isArray(data.data)) {
        data.data.forEach((chapter) => {
            if (!Array.isArray(chapter.children)) {
                return;
            }
            chapter.children.forEach((section) => {
                if (!Array.isArray(section.children)) {
                    return;
                }
                section.children.forEach((resource) => {
                    videoMsg.push({
                        Name: `${chapter.name}-${section.name}-${resource.name}`,
                        courseId,
                        chapterId: resource.id,
                        learnStatus: resource.learnStatus || 0,
                        time: resource.vedioTimeLength || 0,
                    });
                });
            });
        });
    }

    return videoMsg;
}

function createDoVideoModal() {
    closeDoVideoModal();
    doVideoModal = createDialog('正在完成课程');
    const { dialog, body } = doVideoModal;
    body.innerHTML = `
        <p id="do-video-progress">准备中…</p>
        <progress class="ze-dialog-progress" aria-label="课件完成进度"></progress>
        <p id="do-video-current"></p>
    `;
    document.body.append(dialog);
    dialog.show();
}

function updateDoVideoProgress(current, total, currentName) {
    if (!doVideoModal) {
        return;
    }
    const { body } = doVideoModal;
    const progress = body.querySelector('progress');
    progress.max = total || 1;
    progress.value = current;
    body.querySelector('#do-video-progress').textContent = `进度 ${current} / ${total}`;
    body.querySelector('#do-video-current').textContent = currentName;
}

function closeDoVideoModal() {
    if (doVideoModal) {
        doVideoModal.dialog.close();
        doVideoModal = null;
    }
}

function showDoVideoResult(title, ...messages) {
    const { heading, body, actions } = doVideoModal;
    heading.textContent = title;
    body.replaceChildren(...messages.map(message => {
        const line = document.createElement('p');
        line.textContent = message;
        return line;
    }));
    actions.append(createDialogButton('关闭', closeDoVideoModal, { primary: true }));
}

export function stopDoVideo() {
    isDoVideoRunning = false;
    closeDoVideoModal();
}

export async function doVideo() {
    if (isDoVideoRunning) {
        return;
    }

    isDoVideoRunning = true;
    createDoVideoModal();

    const courseId = getCourseId();
    if (!courseId) {
        isDoVideoRunning = false;
        closeDoVideoModal();
        throw new Error('无法获取课程ID，请进入章节内容后再试');
    }

    try {
        const videoList = await getVideoMsg(courseId);
        const videoCount = videoList.length;

        if (videoCount === 0) {
            updateDoVideoProgress(0, 0, '没有未完成的视频！');
            await new Promise((resolve) => setTimeout(resolve, 2000));
            closeDoVideoModal();
            isDoVideoRunning = false;
            return true;
        }

        for (let idx = 0; idx < videoCount; idx++) {
            if (!isDoVideoRunning) {
                return;
            }

            const video = videoList[idx];
            updateDoVideoProgress(idx + 1, videoCount, video.Name);

            const time = createAjaxTimestamp();
            const url = video.time > 0
                ? `https://www.zjooc.cn/ajax?service=/learningmonitor/api/learning/monitor/videoPlaying&params[chapterId]=${video.chapterId}&params[courseId]=${video.courseId}&params[playTime]=${video.time}&params[percent]=100&time=${time}&checkTimeout=true`
                : `https://www.zjooc.cn/ajax?service=/learningmonitor/api/learning/monitor/finishTextChapter&params[courseId]=${video.courseId}&params[chapterId]=${video.chapterId}&time=${time}&checkTimeout=true`;

            await fetch(url, { headers: signedHeaders() });
            await new Promise((resolve) => setTimeout(resolve, 100));
        }

        if (doVideoModal && isDoVideoRunning) {
            showDoVideoResult('课程已完成', `共完成 ${videoCount} 个课件`);
        }

        isDoVideoRunning = false;
        return true;
    } catch (error) {
        if (doVideoModal && isDoVideoRunning) {
            showDoVideoResult('执行失败', error.message);
        }
        isDoVideoRunning = false;
        throw error;
    }
}
