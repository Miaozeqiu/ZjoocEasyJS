import settings from './core/settings.js';
import { runtime } from './core/runtime.js';
import { getCurrentCourseChapters } from './core/chapterCache.js';
import styles from './styles.css';
import panelSurfaces from './assets/panel.css';
import { imageData } from './assets/imageBase64.js';
import { toggleAnswers, refreshAnswersForNewPage, hasQuestionPage, canAutoAnswer, syncAnswerButtons } from './features/answers/display.js';
import fixBlankPage from './platform/zjooc/fixBlankPage.js';
import { installCourseBuffers } from './platform/zjooc/hlsBuffer.js';
import { autoPlay, stopAutoPlay, isOnChapterPage } from './features/autoplay/autoPlay.js';
import { createButton, toggleButtonState } from './components/button.js';
import { enableIntervalDrag } from './components/intervalDrag.js';
import loadFont from './ui/loadFont.js';
import { whenPageReady, mountPanel } from './ui/panelLifecycle.js';
import { showConfirmDialog } from './ui/dialog.js';
import { displaySuccessNotification, displayErrorNotification } from './ui/notifications.js';
import { exposeCopyText } from './ui/copyText.js';
import { createIcon, icons } from './ui/icons.js';
import { pluginIcon } from './assets/pluginIcon.js';
import { linkArrow, settingsArt } from './ui/panelArt.js';
import { createLinkIcon } from './assets/linkIcons.js';
import { createUserAvatar, syncUserAvatar } from './ui/userAvatar.js';
import autoPlayZJLLL, { stopAutoPlayZJLLL } from './platform/zjlll/autoPlay.js';
import { hasEditorToUnlock, initializeEditorSync } from './features/editor/pasteUnlock.js';
import { installNetworkHooks } from './features/intercept/network.js';
import { installHistoryHooks } from './features/intercept/history.js';
import checkIfZJLLL from './platform/zjlll/ifZJLLL.js';
import { initializeLoginCaptcha, isZjoocLoginPage } from './platform/zjooc/loginCaptcha.js';

if (window.top === window && window.location.hostname === 'www.zjooc.cn') {
    installCourseBuffers(typeof unsafeWindow === 'undefined' ? window : unsafeWindow);
}

whenPageReady(() => {
    const isLoginPage = isZjoocLoginPage(window.location);
    const existing = document.getElementById('scriptWindow-root');
    if (existing?.querySelector('#scriptWindow #window-header')) return;
    existing?.remove();

    const style = document.createElement('style');
    style.type = 'text/css';
    style.textContent = panelSurfaces + styles;
    document.head.appendChild(style);

    if (checkIfZJLLL()) {
        return;
    }

    if (!isLoginPage) {
        loadFont('SmileySans-Oblique', 'https://fastly.jsdelivr.net/gh/Miaozeqiu/fontRepository/SmileySans-Oblique.ttf.ec5470fd.woff2').then(success => {
            if (success) {
                document.body.style.fontFamily = 'SmileySans-Oblique, sans-serif';
            }
        });
    }
    const loginState = runtime.loginState;
    const routeGuard = runtime.routeGuard;

    function stopAllAutoPlay(reason) {
        console.log('[ZE自动播放] 停止：', reason);
        stopAutoPlay();
        stopAutoPlayZJLLL();
    }

    if (!isLoginPage) exposeCopyText();

    // 创建浮动窗口元素
    const windowRoot = document.createElement('div');
    windowRoot.id = 'scriptWindow-root';
    const windowDiv = document.createElement('div');
    windowDiv.id = 'scriptWindow';
    if (isLoginPage) windowDiv.classList.add('ze-login-window');

    function applyWindowPosition({ left, top }) {
        windowRoot.style.setProperty('--ze-left', `${Math.max(0, Number(left) || 0)}px`);
        windowRoot.style.setProperty('--ze-top', `${Math.max(0, Number(top) || 0)}px`);
    }
    applyWindowPosition(settings.position);

    // 创建header
    const header = document.createElement('div');
    header.id = 'window-header';
    const title = document.createElement('div');
    title.className = 'ze-window-title';
    title.innerHTML = `${pluginIcon}<span>在浙学助手</span>`;
    const scriptVersion = typeof GM_info !== 'undefined' && GM_info.script ? GM_info.script.version : '';
    if (scriptVersion) {
        const version = document.createElement('small');
        version.textContent = `v${scriptVersion}`;
        title.appendChild(version);
    }
    header.appendChild(title);

    // 创建最小化按钮
    const minimizeButton = document.createElement('button');
    minimizeButton.type = 'button';
    minimizeButton.setAttribute('aria-label', '最小化');
    minimizeButton.setAttribute('aria-expanded', 'true');
    minimizeButton.setAttribute('aria-controls', 'window-content');
    minimizeButton.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">
              <path d="M0 0h24v24H0V0z" fill="none"></path>
              <path d="M19 13H5v-2h14v2z"></path>
          </svg>
      `;
    header.appendChild(minimizeButton);

    // 创建主体容器
    const contentDiv = document.createElement('div');
    contentDiv.id = 'window-content';
    let isMinimized = false;

    // 外层跟随窗口伸缩，内部按钮组只提供导航所需的自然高度。
    const navBar = document.createElement('div');
    navBar.id = 'window-navBar';

    const navItems = document.createElement('div');
    navItems.className = 'ze-nav-items';
    navBar.appendChild(navItems);

    const pages = [
        { id: 'home', label: '首页', icon: icons.home },
        { id: 'settings', label: '设置', icon: icons.settings },
        { id: 'links', label: '链接', icon: icons.links },
    ];

    let currentPage = null;
    let pageAnimation;
    let refreshHomeActions = () => {};

    function syncNav(pageId) {
        navItems.querySelectorAll('.window-pageLink').forEach((el, index) => {
            const active = el.dataset.page === pageId;
            if (active) navItems.style.setProperty('--ze-active-tab', index);
            el.classList.toggle('is-active', active);
            el.setAttribute('aria-current', active ? 'page' : 'false');
        });
    }

    function switchTo(pageId) {
        if (currentPage === pageId) {
            return;
        }
        const renderers = {
            home: renderHomePage,
            settings: renderSettingsPage,
            links: renderLinksPage,
        };
        pageAnimation?.cancel();
        renderers[pageId]();
        displayArea.scrollTop = 0;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            pageAnimation = displayArea.animate?.(
                [{ opacity: 0.45 }, { opacity: 1 }],
                { duration: 160, easing: 'ease-out' }
            );
        }
    }

    pages.forEach((page) => {
        const pageLink = document.createElement('button');
        pageLink.type = 'button';
        pageLink.className = 'window-pageLink';
        pageLink.dataset.page = page.id;
        pageLink.title = page.label;
        pageLink.setAttribute('aria-label', page.label);
        pageLink.appendChild(createIcon(page.icon, { class: 'ze-nav-icon' }));
        pageLink.addEventListener('click', () => switchTo(page.id));
        navItems.appendChild(pageLink);
    });

    // 创建内容显示区域
    const displayArea = document.createElement('div');
    displayArea.id = 'window-display';
    const captchaPanel = isLoginPage ? document.createElement('div') : null;

    // 组装元素
    contentDiv.append(navBar, displayArea);
    mountPanel({
        style, root: windowRoot, panel: windowDiv, header, content: contentDiv,
        reset() {
            if (isMinimized) minimizeButton.click();
            const position = { left: 10, top: 10 };
            applyWindowPosition(position);
            settings.position = position;
            if (!displayArea.childElementCount) renderHomePage();
        },
    });
    // 只测量两列的自然高度，避免动画中的外框尺寸反馈到下一次测量。
    if (typeof ResizeObserver !== 'undefined') {
        const panelResize = new ResizeObserver(entries => {
            if (!windowDiv.offsetWidth) return;
            for (const entry of entries) {
                const property = entry.target === navItems ? '--ze-nav-height' : '--ze-page-height';
                const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
                contentDiv.style.setProperty(property, `${height}px`);
            }
        });
        panelResize.observe(navItems, { box: 'border-box' });
        panelResize.observe(displayArea, { box: 'border-box' });
    }

    let homeRefreshPending = false;
    const pageObserver = new MutationObserver(mutations => {
        if (currentPage !== 'home' || homeRefreshPending || mutations.every(({ target }) => windowRoot.contains(target))) {
            return;
        }
        homeRefreshPending = true;
        requestAnimationFrame(() => {
            homeRefreshPending = false;
            if (currentPage === 'home') refreshHomeActions();
        });
    });
    if (!isLoginPage) {
        pageObserver.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'hidden', 'style']
        });
    }

    window.addEventListener('pagehide', event => {
        if (!event.persisted) pageObserver.disconnect();
    });

    // 最小化/还原功能
    minimizeButton.addEventListener('click', () => {
        isMinimized = !isMinimized;
        contentDiv.inert = isMinimized;
        if (typeof ResizeObserver === 'undefined') {
            contentDiv.hidden = isMinimized;
        }
        if (isMinimized) {
            minimizeButton.setAttribute('aria-label', '展开');
            minimizeButton.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">
              <path d="M0 0h24v24H0V0z" fill="none"></path>
              <path d="M18 4H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H6V6h12v12z" fill="white"></path>
          </svg>
      `;
        } else {
            minimizeButton.setAttribute('aria-label', '最小化');
            minimizeButton.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">
              <path d="M0 0h24v24H0V0z" fill="none"></path>
              <path d="M19 13H5v-2h14v2z" fill="white"></path>
          </svg>
      `;
        }
        minimizeButton.setAttribute('aria-expanded', String(!isMinimized));
    });

    // 拖动功能
    let isDragging = false;
    let offsetX, offsetY;

    header.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) {
            return;
        }
        e.preventDefault();
        isDragging = true;
        offsetX = e.clientX - windowDiv.offsetLeft;
        offsetY = e.clientY - windowDiv.offsetTop;
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });

    function onMouseMove(e) {
        if (!isDragging) {
            return;
        }
        applyWindowPosition({ left: e.clientX - offsetX, top: e.clientY - offsetY });
    }

    function onMouseUp() {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        const position = { left: windowDiv.offsetLeft, top: windowDiv.offsetTop };
        applyWindowPosition(position);
        settings.position = position;
    }

    renderHomePage();
    // 登录页面只需要面板和验证码入口。
    if (captchaPanel) initializeLoginCaptcha({ panel: captchaPanel });
    if (isLoginPage) return;

    window.addEventListener('keydown', function (event) {
        if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
        if (event.key === 'F2' && hasQuestionPage()) {
            event.preventDefault();
            toggleAnswers();
        }
    });

    function findVideo() {
        return [...document.querySelectorAll('video')].find(video => video.checkVisibility?.() !== false);
    }

    function createSwitch(name, checked) {
        const label = document.createElement('label');
        label.className = 'ze-switch';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.setAttribute('aria-label', name);
        input.checked = checked;
        const track = document.createElement('span');
        track.className = 'ze-switch-track';
        track.setAttribute('aria-hidden', 'true');
        label.append(input, track);
        return { label, input };
    }

    function toggleMute(event) {
        const video = findVideo();
        if (!video) return;
        video.muted = event.currentTarget.checked;
        settings.mute = video.muted;
    }

    function setVideoSpeed(speed) {
        const video = findVideo();
        if (!video) return;
        video.playbackRate = Number(speed);
        settings.speed = speed;
    }

    function renderLinksPage() {
        currentPage = 'links';
        syncNav('links');
        displayArea.innerHTML = '';

        const links = [
            {
                name: '官网',
                desc: '使用文档与题库',
                href: 'https://pages.zaizhexue.top/',
                icon: 'site',
            },
            {
                name: 'GitHub',
                desc: '源码仓库',
                href: 'https://github.com/Miaozeqiu/ZjoocEasyJS',
                icon: 'github',
            },
            {
                name: 'OCS 网课助手',
                tags: ['学习通', '智慧树', '中国大学MOOC', '雨课堂（更新中）', '职教云', '智慧职教'],
                href: 'https://docs.ocsjs.com/',
                icon: 'ocs',
            },
            {
                name: 'ZE 题库',
                desc: 'ZError AI 在线题库',
                badge: 'OCS 官方授权',
                href: 'https://tiku.zerror.cc',
                icon: 'tiku',
            },
        ];

        const root = document.createElement('div');
        root.className = 'ze-links';
        for (const item of links) {
            const link = document.createElement('a');
            link.className = 'ze-link-card';
            link.dataset.icon = item.icon;
            link.href = item.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';

            const title = document.createElement('strong');
            title.textContent = item.name;
            link.append(createLinkIcon(item.icon), title);
            if (item.desc) {
                const desc = document.createElement('span');
                desc.className = 'ze-link-desc';
                desc.textContent = item.desc;
                link.append(desc);
            }
            if (item.badge) {
                const badge = document.createElement('em');
                badge.className = 'ze-link-badge';
                badge.textContent = item.badge;
                link.append(badge);
            }
            if (item.tags) {
                const tags = document.createElement('div');
                tags.className = 'ze-link-tags';
                for (const label of item.tags) {
                    const tag = document.createElement('span');
                    tag.textContent = label;
                    tags.append(tag);
                }
                link.append(tags);
            }
            link.insertAdjacentHTML('beforeend', linkArrow);
            root.append(link);
        }
        displayArea.appendChild(root);
    }

    // 设置页面
    function renderSettingsPage() {
        currentPage = 'settings';
        syncNav('settings');
        displayArea.innerHTML = '';

        const userInfoContainer = document.createElement('div');
        userInfoContainer.setAttribute('id', 'userInfoContainer');

        const userInfo = document.createElement('div');
        userInfo.appendChild(createUserAvatar({
            userId: settings.userId,
            name: settings.username,
        }));
        if (loginState.logged && settings.token && !settings.userId) {
            syncUserAvatar();
        }

        const userTextContainer = document.createElement('div');
        userTextContainer.setAttribute('id', 'userTextContainer');

        const username = document.createElement('span');
        username.textContent = settings.username;
        username.setAttribute('id', 'username');
        userTextContainer.appendChild(username);

        const createTime = document.createElement('span');
        createTime.setAttribute('id', 'createTime');
        createTime.textContent = settings.createTime || '';
        userTextContainer.appendChild(createTime);

        if (!loginState.logged) {
            userInfoContainer.style.display = 'none';
        } else {
            userInfoContainer.style.display = 'flex';
        }

        userInfoContainer.appendChild(userInfo);
        userInfoContainer.appendChild(userTextContainer);
        displayArea.appendChild(userInfoContainer);


        const imgContainer = document.createElement('div');
        imgContainer.setAttribute('id', 'imgContainer');
        if (loginState.logged) {
            imgContainer.style.display = 'none';
        } else {
            imgContainer.style.display = 'flex';
        }
        imgContainer.style.width = '100%';
        imgContainer.style.marginBottom = '20px';
        const qrImage = document.createElement('img');
        qrImage.src = imageData['weChatQr'];
        qrImage.alt = '未耕之地公众号二维码';
        imgContainer.appendChild(qrImage);

        const rightContainer = document.createElement('div');
        const instructions = document.createElement('div');
        instructions.className = 'ze-login-instructions';
        instructions.innerHTML = `
            <div>关注公众号</div>
            <strong class="ze-login-account">未耕之地</strong>
            <div>发送验证码完成登录</div>
        `;
        const text = document.createElement('p');
        text.textContent = '验证码：';
        const btn = createButton('点击生成', async () => {
            await toggleButtonState(btn, true, loginState);
        });
        if (loginState.code) {
            const iconContainer = btn.querySelector('.icon');
            btn.classList.add('loading');
            iconContainer.innerHTML = `<div class="VerificationCode">${loginState.code}<div>`;
            btn.disabled = true;
        }
        rightContainer.appendChild(instructions)
        rightContainer.appendChild(text);
        rightContainer.appendChild(btn);
        imgContainer.appendChild(rightContainer);

        // 将元素添加到 displayArea
        displayArea.appendChild(imgContainer);

        // 创建“课件速刷”开关
        const speedRunSwitch = createSwitch('课件速刷', settings.speedRun);
        const DoVideoWrapper = document.createElement('div');
        DoVideoWrapper.id = 'DoVideoWrapper';
        DoVideoWrapper.className = 'ze-setting-row';
        DoVideoWrapper.innerHTML = settingsArt.bolt;
        const help = document.createElement('button');
        help.type = 'button';
        help.className = 'ze-setting-help';
        help.innerHTML = settingsArt.help;
        help.setAttribute('aria-label', '课件速刷说明');
        help.setAttribute('aria-expanded', 'false');
        const hint = document.createElement('p');
        hint.id = 'ze-speed-hint';
        hint.hidden = true;
        hint.textContent = '开启后可能清空观看进度。使用自动播放时，无需开启此项。';
        help.setAttribute('aria-controls', hint.id);
        help.addEventListener('click', () => {
            hint.hidden = !hint.hidden;
            help.setAttribute('aria-expanded', String(!hint.hidden));
        });
        DoVideoWrapper.append('课件速刷', help, speedRunSwitch.label);

        speedRunSwitch.input.addEventListener('change', async function () {
            if (!settings.speedRun) {
                const result = await showConfirmDialog(`不建议开启，关闭该选项也可以使用"自动播放"挂课，但开启后"自动播放"将在几秒内完成所有课件，会有被清空的风险，因此除真的非来不及，否则不建议开启！`);
                if (!result) {
                    renderSettingsPage();
                    return;
                }
            }
            settings.speedRun = this.checked;
        });

        displayArea.append(DoVideoWrapper, hint);

        const answerInterval = document.createElement('label');
        answerInterval.className = 'ze-setting-row ze-answer-interval';
        answerInterval.innerHTML = settingsArt.timer;
        const intervalInput = document.createElement('input');
        intervalInput.type = 'number';
        intervalInput.min = '0';
        intervalInput.step = '1';
        intervalInput.value = settings.autoAnswerInterval;
        intervalInput.setAttribute('aria-label', '自动答题间隔（秒）');
        intervalInput.addEventListener('input', () => {
            settings.autoAnswerInterval = intervalInput.valueAsNumber;
        });
        intervalInput.addEventListener('change', () => {
            intervalInput.value = settings.autoAnswerInterval;
        });
        enableIntervalDrag(intervalInput);
        const intervalValue = document.createElement('span');
        intervalValue.className = 'ze-value-control';
        const unit = document.createElement('span');
        unit.className = 'ze-unit';
        unit.textContent = '秒';
        intervalValue.append(intervalInput, unit);
        answerInterval.append('自动答题间隔', intervalValue);
        displayArea.appendChild(answerInterval);

        const shortcutHelp = document.createElement('section');
        shortcutHelp.className = 'ze-shortcut-help';
        shortcutHelp.innerHTML = `
            <h3>${settingsArt.keyboard}快捷键</h3>
            <dl>
                <div><dt>显示或隐藏面板</dt><dd><kbd>F9</kbd></dd></div>
                <div><dt>展开并重置位置</dt><dd><kbd>Shift+F9</kbd></dd></div>
                <div><dt>切换答案显示</dt><dd><kbd>F2</kbd></dd></div>
            </dl>
        `;
        displayArea.appendChild(shortcutHelp);

    }

    function renderHomePage() {
        currentPage = 'home';
        syncNav('home');
        displayArea.innerHTML = '';
        if (captchaPanel) {
            displayArea.appendChild(captchaPanel);
            return;
        }

        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'ze-home-actions';

        // 创建“显示答案”按钮
        const showAnswerButton = document.createElement('button');
        showAnswerButton.type = 'button';
        showAnswerButton.classList.add('showAnswerButton', 'ze-action-button');
        showAnswerButton.setAttribute('aria-keyshortcuts', 'F2');

        showAnswerButton.addEventListener('click', async () => {
            await toggleAnswers();
        });

        const autoAnswerButton = document.createElement('button');
        autoAnswerButton.type = 'button';
        autoAnswerButton.classList.add('autoAnswerButton', 'ze-action-button');
        autoAnswerButton.addEventListener('click', () => toggleAnswers('fill'));

        // 创建“初始化同步”按钮
        const syncButton = document.createElement('button');
        syncButton.textContent = '解除复制限制';
        syncButton.classList.add('ze-action-button', 'ze-copy-button');
        syncButton.addEventListener('click', initializeEditorSync);




        // 创建“自动播放视频”按钮
        const autoplayButton = document.createElement('button');
        autoplayButton.setAttribute('id', 'autoplay-button-id');
        if (!runtime.isPlaying) {
            autoplayButton.textContent = '自动播放';
        } else {
            autoplayButton.textContent = '停止自动播放';
        }
        autoplayButton.classList.add('ze-action-button');

        autoplayButton.addEventListener('click', async function () {
            if (autoplayButton.innerText === '自动播放') {
                const myRun = ++runtime.autoPlayRunId;
                runtime.isPlaying = true;
                // 如果文本是"开始自动播放"，启动自动播放
                autoplayButton.innerText = '停止自动播放';
                let msg = null;
                try {
                // 检测当前域名是否为 www.zjooc.cn
                if (window.location.hostname !== 'www.zjooc.cn') {
                    displaySuccessNotification('该功能尚不完善', '如想为该功能优化做测试，请前往脚本官网联系开发者');
                        msg = await autoPlayZJLLL();
                    } else {
                        const chapters = getCurrentCourseChapters();
                        if (!chapters) {
                            msg = ["error", "没有拿到当前课程的章节数据，请刷新页面后重新进入章节内容"];
                        } else {
                            msg = await autoPlay(chapters, routeGuard);
                        }
                    }
                } catch (error) {
                    console.error('自动播放出错:', error);
                    msg = ["error", `自动播放出错：${error.message}`];
                }
                    console.log(msg);

                if (myRun !== runtime.autoPlayRunId) return;
                autoplayButton.innerText = '自动播放';
                runtime.isPlaying = false;
                refreshHomeActions();

                if (msg && msg[0] === "error") {
                    displayErrorNotification('自动播放未完成', [msg[1]]);
                } else if (msg) {
                        displaySuccessNotification(msg[1], '');
                    }
            } else {
                runtime.autoPlayRunId++;
                runtime.isPlaying = false;
                stopAllAutoPlay('用户点击停止');
                autoplayButton.innerText = '自动播放';
                refreshHomeActions();
                displaySuccessNotification('已停止自动播放', '');
            }
        });



        const muteSwitch = createSwitch('视频静音', settings.mute);
        muteSwitch.input.addEventListener('change', toggleMute);
        const muteWrapper = document.createElement('div');
        muteWrapper.className = 'ze-mute-row';
        muteWrapper.append('视频静音', muteSwitch.label);

        const speedRow = document.createElement('label');
        speedRow.className = 'ze-speed-row';
        const speedSelect = document.createElement('select');
        speedSelect.name = 'video_speed';
        const currentSpeed = settings.speed;
        for (const value of ['1', '2', '3', '4']) {
            speedSelect.append(new Option(`${value}×`, value, false, value === currentSpeed));
        }
        speedSelect.addEventListener('change', () => setVideoSpeed(speedSelect.value));
        const speedValue = document.createElement('span');
        speedValue.className = 'ze-value-control';
        speedValue.append(speedSelect);
        speedRow.append('视频倍速', speedValue);

        const emptyMessage = document.createElement('p');
        emptyMessage.className = 'ze-home-empty';
        emptyMessage.textContent = '当前页面没有可用操作';

        buttonContainer.append(autoAnswerButton, showAnswerButton, syncButton, autoplayButton, muteWrapper, speedRow, emptyMessage);
        displayArea.appendChild(buttonContainer);
        syncAnswerButtons();

        refreshHomeActions = () => {
            const hasVideo = Boolean(findVideo());
            const canAutoplay = window.location.hostname === 'www.zjooc.cn'
                ? isOnChapterPage()
                : Boolean(document.querySelector('div.chapter'));
            const controls = [
                [autoAnswerButton, runtime.answerMode === 'fill' || canAutoAnswer()],
                [showAnswerButton, hasQuestionPage()],
                [syncButton, hasEditorToUnlock()],
                [autoplayButton, runtime.isPlaying || canAutoplay],
                [muteWrapper, hasVideo],
                [speedRow, hasVideo]
            ];
            controls.forEach(([control, available]) => {
                control.hidden = !available;
            });
            emptyMessage.hidden = controls.some(([, available]) => available);
        };
        refreshHomeActions();
    }

    async function validateTokenWithRetry(retries = 3) {
        const attemptFetch = async (retryCount) => {
            try {
                const response = await fetch('https://backend.zerrorai.com/validateToken', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ token: settings.token })
                });

                if (response.ok) {
                    const data = await response.json();
                    loginState.logged = true;

                    // 更新用户信息显示
                    let userInfoContainer = document.getElementById('userInfoContainer');
                    if (userInfoContainer) userInfoContainer.style.display = 'flex';
                    let imgContainer = document.getElementById('imgContainer');
                    if (imgContainer) imgContainer.style.display = 'none';

                    settings.username = data.user.nickname;
                    await syncUserAvatar(data.user);

                    const createTimeElement = document.getElementById('createTime');
                    const userCreatedTime = new Date(data.user.createdTime);
                    const formattedDate = `${userCreatedTime.getMonth() + 1}/${userCreatedTime.getDate()}/${userCreatedTime.getFullYear()}`;
                    if (createTimeElement) createTimeElement.textContent = formattedDate;
                    settings.createTime = formattedDate;

                    if (currentPage === 'home') renderHomePage();
                } else {
                    const errorData = await response.json();
                    throw errorData;  // 抛出错误以触发 catch 块
                }
            } catch (error) {
                console.error('Error:', error);

                if (retryCount > 0) {
                    // 如果还有剩余重试次数，则等待一段时间后再次尝试
                    await new Promise(resolve => setTimeout(resolve, 1000));  // 等待1秒
                    return attemptFetch(retryCount - 1);  // 减少重试计数并重试
                } else {
                    // 处理最终失败情况
                    if (error.error === 'Token expired') {
                        displayErrorNotification('登录过期', ['已过期，请重新登录']);
                    } else {
                        displayErrorNotification('登录信息出错', ['请重新登录']);
                    }
                    settings.token = "";
                    renderSettingsPage();
                }
            }
        };

        await attemptFetch(retries);
    }

    validateTokenWithRetry();  // 调用带有重试功能的验证函数
    

    fixBlankPage();

    installNetworkHooks();

    installHistoryHooks({
        onLeaveChapterPage(href) {
            runtime.autoPlayRunId++;
            runtime.isPlaying = false;
            stopAllAutoPlay('页面已离开章节内容：' + href);
            const autoplayButton = document.getElementById('autoplay-button-id');
            if (autoplayButton) {
                autoplayButton.innerText = '自动播放';
            }
            refreshHomeActions();
        },
        refreshAnswersForNewPage
    });
});
