import settings from './core/settings.js';
import { runtime } from './core/runtime.js';
import { getCurrentCourseChapters } from './core/chapterCache.js';
import styles from './styles.css';
import { imageData } from './assets/imageBase64.js';
import { toggleAnswers, refreshAnswersForNewPage, hasQuestionPage, canAutoAnswer, syncAnswerButtons } from './features/answers/display.js';
import fixBlankPage from './platform/zjooc/fixBlankPage.js';
import { autoPlay, stopAutoPlay, isOnChapterPage } from './features/autoplay/autoPlay.js';
import { createButton, toggleButtonState } from './components/button.js';
import loadFont from './ui/loadFont.js';
import { showConfirmDialog } from './ui/dialog.js';
import { displaySuccessNotification, displayErrorNotification } from './ui/notifications.js';
import { exposeCopyText } from './ui/copyText.js';
import { createIcon, icons } from './ui/icons.js';
import { createLinkIcon } from './assets/linkIcons.js';
import { createUserAvatar, syncUserAvatar } from './ui/userAvatar.js';
import autoPlayZJLLL, { stopAutoPlayZJLLL } from './platform/zjlll/autoPlay.js';
import { hasEditorToUnlock, initializeEditorSync } from './features/editor/pasteUnlock.js';
import { installNetworkHooks } from './features/intercept/network.js';
import { installHistoryHooks } from './features/intercept/history.js';
import checkIfZJLLL from './platform/zjlll/ifZJLLL.js';
import { initializeLoginCaptcha, isZjoocLoginPage } from './platform/zjooc/loginCaptcha.js';
(function () {
    const isLoginPage = isZjoocLoginPage(window.location);
    if (document.getElementById('scriptWindow-root')) {
        return;
    }

    if (window.top != window) {
        console.log('当前脚本在iframe中执行，窗口不渲染');
        return;
    }

    const style = document.createElement('style');
    style.type = 'text/css';
    style.textContent = styles;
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

    function clampWindowPosition(left, top) {
        const width = windowDiv.offsetWidth || 300;
        const height = windowDiv.offsetHeight;
        const maxLeft = Math.max(0, window.innerWidth - width);
        const maxTop = Math.max(0, window.innerHeight - height);
        return {
            left: Math.min(Math.max(0, Number(left) || 0), maxLeft),
            top: Math.min(Math.max(0, Number(top) || 0), maxTop),
        };
    }

    let panelPosition = settings.position || { left: 10, top: 10 };

    function applyWindowPosition() {
        const next = clampWindowPosition(panelPosition.left ?? 10, panelPosition.top ?? 10);
        windowDiv.style.left = `${next.left}px`;
        windowDiv.style.top = `${next.top}px`;
        return next;
    }

    // 创建header
    const header = document.createElement('div');
    header.id = 'window-header'
    const zzxLogo = document.createElement('img')
    zzxLogo.src = imageData['zzxLogo']
    zzxLogo.style.width = '20px'

    const titleText = document.createElement('span')
    const scriptVersion = typeof GM_info !== 'undefined' && GM_info.script ? GM_info.script.version : '';
    titleText.textContent = scriptVersion ? `在浙学助手 v${scriptVersion}` : '在浙学助手';
    titleText.style.marginLeft = '10px'

    const title = document.createElement('div')
    title.style.display = 'flex'

    title.appendChild(zzxLogo)
    title.appendChild(titleText)

    header.appendChild(title)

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
    const contentLayout = document.createElement('div');
    contentLayout.id = 'window-content-layout';
    let isMinimized = false;

    function syncPanelHeight() {
        contentDiv.style.height = isMinimized ? '0px' : `${contentLayout.offsetHeight}px`;
    }

    // 创建导航栏
    const navBar = document.createElement('div');
    navBar.id = 'window-navBar';
    navBar.dataset.active = 'home';

    const navIndicator = document.createElement('div');
    navIndicator.className = 'nav-indicator';
    navBar.appendChild(navIndicator);

    const pages = [
        { id: 'home', label: '首页', icon: icons.home },
        { id: 'settings', label: '设置', icon: icons.settings },
        { id: 'links', label: '链接', icon: icons.links },
    ];

    let currentPage = null;
    let pageSwitchToken = 0;
    let refreshHomeActions = () => {};

    function syncNav(pageId) {
        navBar.dataset.active = pageId;
        navBar.querySelectorAll('.window-pageLink').forEach((el) => {
            const active = el.dataset.page === pageId;
            el.classList.toggle('is-active', active);
            el.setAttribute('aria-current', active ? 'page' : 'false');
        });
    }

    function switchTo(pageId) {
        if (currentPage === pageId) {
            return;
        }
        currentPage = pageId;
        syncNav(pageId);
        const token = ++pageSwitchToken;
        const renderers = {
            home: renderHomePage,
            settings: renderSettingsPage,
            links: renderLinksPage,
        };
        const render = renderers[pageId] || renderHomePage;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion) {
            render();
            return;
        }
        displayArea.classList.add('is-switching');
        window.setTimeout(() => {
            if (token !== pageSwitchToken) {
                return;
            }
            render({ fromSwitch: true });
            requestAnimationFrame(() => {
                if (token !== pageSwitchToken) {
                    return;
                }
                displayArea.classList.remove('is-switching');
            });
        }, 140);
    }

    pages.forEach((page) => {
        const pageLink = document.createElement('button');
        pageLink.type = 'button';
        pageLink.className = 'window-pageLink';
        pageLink.dataset.page = page.id;
        pageLink.title = page.label;
        pageLink.setAttribute('aria-label', page.label);
        pageLink.appendChild(createIcon(page.icon));
        pageLink.addEventListener('click', () => switchTo(page.id));
        navBar.appendChild(pageLink);
    });

    // 创建内容显示区域
    const displayArea = document.createElement('div');
    displayArea.id = 'window-display';
    const captchaPanel = isLoginPage ? document.createElement('div') : null;

    // 组装元素
    contentLayout.append(navBar, displayArea);
    contentDiv.appendChild(contentLayout);
    windowDiv.appendChild(header);
    windowDiv.appendChild(contentDiv);
    windowRoot.appendChild(windowDiv);
    document.body.appendChild(windowRoot);
    renderHomePage();
    if (captchaPanel) initializeLoginCaptcha({ panel: captchaPanel });
    const canObserveResize = typeof ResizeObserver !== 'undefined';
    if (canObserveResize) {
        syncPanelHeight();
        const panelResize = new ResizeObserver(entries => {
            if (!windowDiv.offsetWidth) return;
            if (entries.some(({ target }) => target === contentLayout)) syncPanelHeight();
            applyWindowPosition();
        });
        panelResize.observe(contentLayout);
        panelResize.observe(windowDiv);
    }
    applyWindowPosition();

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
        pageObserver.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'hidden', 'style']
        });
    }

    // 最小化/还原功能
    minimizeButton.addEventListener('click', () => {
        isMinimized = !isMinimized;
        contentDiv.inert = isMinimized;
        if (canObserveResize) {
            syncPanelHeight();
        } else {
            contentDiv.hidden = isMinimized;
            applyWindowPosition();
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
        panelPosition = { left: e.clientX - offsetX, top: e.clientY - offsetY };
        applyWindowPosition();
    }

    function onMouseUp() {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        panelPosition = applyWindowPosition();
        settings.position = panelPosition;
    }

    window.addEventListener('resize', applyWindowPosition);
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', applyWindowPosition);
    }

    window.addEventListener('keydown', function (event) {
        if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;

        if (event.key === 'F9') {
            event.preventDefault();
            windowDiv.style.display = windowDiv.style.display === 'none' ? '' : 'none';
        } else if (!isLoginPage && event.key === 'F2' && hasQuestionPage()) {
            event.preventDefault();
            toggleAnswers();
        }
    });

    // The login page shares the window shell, but does not start course services.
    if (isLoginPage) return;

    function findVideo() {
        return [...document.querySelectorAll('video')].find(video => video.checkVisibility?.() !== false);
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

    function applySwitchStyles() {
        const switches = displayArea.querySelectorAll('.switch');

        // 遍历每一个 switch 元素，应用样式
        switches.forEach(switchElement => {
            const checkbox = switchElement.querySelector('.checkbox');
            const slider = switchElement.querySelector('.slider');

            // 隐藏 checkbox
            checkbox.style.display = 'none';

            // 设置 slider 样式
            slider.style.width = '60px';
            slider.style.height = '30px';
            slider.style.backgroundColor = 'lightgray';
            slider.style.borderRadius = '20px';
            slider.style.overflow = 'hidden';
            slider.style.display = 'flex';
            slider.style.alignItems = 'center';
            slider.style.border = '4px solid transparent';
            slider.style.transition = '.3s';
            slider.style.cursor = 'pointer';
            slider.style.position = 'relative';

            // 设置 slider::before 样式
            const before = document.createElement('div');
            before.style.content = '""';
            before.style.width = '100%';
            before.style.height = '100%';
            before.style.backgroundColor = '#fff';
            before.style.transform = 'translateX(-30px)';
            before.style.borderRadius = '20px';
            before.style.transition = '.3s';
            before.style.position = 'absolute';
            slider.appendChild(before);

            // 监听 checkbox 状态变化，控制样式
            checkbox.addEventListener('change', () => {
                if (checkbox.checked) {
                    slider.style.backgroundColor = '#2196F3';
                    before.style.transform = 'translateX(30px)';
                } else {
                    slider.style.backgroundColor = 'lightgray';
                    before.style.transform = 'translateX(-30px)';
                }
            });

            // 点击状态时调整样式
            slider.addEventListener('mousedown', () => {
                if (!checkbox.checked) {
                    before.style.transform = 'translateX(0)';
                }
            });

            slider.addEventListener('mouseup', () => {
                if (checkbox.checked) {
                    before.style.transform = 'translateX(30px)';
                }
            });

            // 初始化状态：根据 checkbox 的初始状态调整样式
            if (checkbox.checked) {
                slider.style.backgroundColor = '#2196F3';
                before.style.transform = 'translateX(30px)';
            }
        });
    }

    function renderLinksPage(options = {}) {
        if (!options.fromSwitch) {
            pageSwitchToken += 1;
            displayArea.classList.remove('is-switching');
        }
        currentPage = 'links';
        syncNav('links');
        displayArea.innerHTML = '';

        const groups = [
            {
                title: '本脚本',
                items: [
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
                ],
            },
            {
                title: '其他平台',
                items: [
                    {
                        name: 'OCS 网课助手',
                        tags: ['学习通', '智慧树', '中国大学MOOC', '雨课堂（更新中）', '职教云', '智慧职教'],
                        href: 'https://docs.ocsjs.com/',
                        icon: 'ocs',
                    },
                ],
            },
            {
                title: '题库',
                items: [
                    {
                        name: 'ZE 题库',
                        desc: 'ZError AI 在线题库',
                        badge: 'OCS 官方授权',
                        href: 'https://tiku.zerror.cc',
                        icon: 'tiku',
                    },
                ],
            },
        ];

        const root = document.createElement('div');
        root.className = 'ze-links';
        groups.forEach((group) => {
            const section = document.createElement('div');
            section.className = 'ze-links-group';
            const heading = document.createElement('div');
            heading.className = 'ze-links-title';
            heading.textContent = group.title;
            section.appendChild(heading);
            group.items.forEach((item) => {
                const link = document.createElement('a');
                link.className = 'ze-link-card';
                link.href = item.href;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';

                const text = document.createElement('div');
                text.className = 'ze-link-text';
                const title = document.createElement('strong');
                title.textContent = item.name;
                text.appendChild(title);
                if (item.desc) {
                    const desc = document.createElement('span');
                    desc.textContent = item.desc;
                    text.appendChild(desc);
                }
                if (item.badge) {
                    const badge = document.createElement('em');
                    badge.className = 'ze-link-badge';
                    badge.textContent = item.badge;
                    text.appendChild(badge);
                }
                if (item.tags && item.tags.length) {
                    const tags = document.createElement('div');
                    tags.className = 'ze-link-tags';
                    item.tags.forEach((label) => {
                        const tag = document.createElement('span');
                        tag.className = 'ze-link-tag';
                        if (label.includes('更新中')) {
                            tag.classList.add('is-wip');
                        }
                        tag.textContent = label;
                        tags.appendChild(tag);
                    });
                    text.appendChild(tags);
                }

                link.appendChild(createLinkIcon(item.icon));
                link.appendChild(text);
                section.appendChild(link);
            });
            root.appendChild(section);
        });
        displayArea.appendChild(root);
    }

    // 设置页面
    function renderSettingsPage(options = {}) {
        if (!options.fromSwitch) {
            pageSwitchToken += 1;
            displayArea.classList.remove('is-switching');
        }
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

        const userDataContainer = document.createElement('div');
        userDataContainer.setAttribute('id', 'userDataContainer');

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
        qrImage.style.width = '50%';
        imgContainer.appendChild(qrImage);

        const rightContainer = document.createElement('div');
        rightContainer.style.width = '50%';
        rightContainer.style.alignContent = 'center';
        rightContainer.style.justifyItems = 'center';
        // rightContainer.style.backgroundColor = '#e8e8e8';

        const instructions = document.createElement('instructions');
        const span1 = document.createElement('span');
        const fingerImg = document.createElement('img');
        fingerImg.src = imageData['fingerEmoji'];
        fingerImg.style.width = '16.8px';
        instructions.appendChild(fingerImg);
        span1.innerHTML = '关注公众号';
        span1.style.fontFamily = 'SmileySans-Oblique, sans-serif';
        span1.style.fontSize = '12px';


        const span2 = document.createElement('span');
        span2.innerHTML = '未耕之地';
        span2.style.color = '#03a9f5';
        span2.style.fontFamily = 'SmileySans-Oblique, sans-serif';
        span2.style.fontSize = '12px';

        const div2 = document.createElement('div');

        const span3 = document.createElement('span');
        span3.innerHTML = '发送验证码完成登录';
        span3.style.fontFamily = 'SmileySans-Oblique, sans-serif';
        span3.style.fontSize = '12px';
        div2.appendChild(span3);

        instructions.appendChild(span1);
        instructions.appendChild(span2);
        instructions.appendChild(div2);

        const text = document.createElement('p');
        text.innerHTML = '验证码：';
        text.style.fontFamily = 'SmileySans-Oblique, sans-serif';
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
        const DoVideoLabel = document.createElement('label');
        DoVideoLabel.classList.add('switch');

        const DoVideoCheckbox = document.createElement('input');
        DoVideoCheckbox.type = 'checkbox';
        DoVideoCheckbox.classList.add('checkbox');
        DoVideoCheckbox.classList.add('dovideo');

        const sliderDiv3 = document.createElement('div');
        sliderDiv3.classList.add('slider');

        DoVideoLabel.appendChild(DoVideoCheckbox);
        DoVideoLabel.appendChild(sliderDiv3);

        // 创建静音文本
        const DoVideoText = document.createElement('span');
        DoVideoText.textContent = '课件速刷';
        DoVideoText.style.whiteSpace = 'nowrap';
        DoVideoText.style.marginRight = '0px'; // 给文字和开关之间添加间距

        // 包装文字和静音开关的容器
        const DoVideoWrapper = document.createElement('div');
        DoVideoWrapper.setAttribute('id', 'DoVideoWrapper');
        DoVideoWrapper.style.display = 'flex';
        DoVideoWrapper.style.width = '89%'; // 宽度设置为100%
        DoVideoWrapper.style.alignItems = 'center'; // 对齐方式设置为垂直居中
        DoVideoWrapper.style.justifyContent = 'flex-start'; // 靠左对齐
        DoVideoWrapper.style.marginBottom = '0px'; // 添加下方间隔
        DoVideoWrapper.style.marginTop = '8px'; // 添加下方间隔
        DoVideoWrapper.appendChild(DoVideoText);
        const questionMark2 = document.createElement('div');
        questionMark2.addEventListener('click', () => {
            window.open('https://pages.zaizhexue.top/home/QuickCoursewareBrowsing');
        });
        questionMark2.classList.add('question-mark');
        questionMark2.innerHTML = '<svg t="1741083582512" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5218" width="20" height="20"><path d="M512 981.3C253.2 981.3 42.7 770.8 42.7 512S253.2 42.7 512 42.7 981.3 253.2 981.3 512 770.8 981.3 512 981.3z m0-853.3c-211.7 0-384 172.3-384 384s172.3 384 384 384 384-172.3 384-384-172.3-384-384-384z" fill="#BDBDBD" p-id="5219"></path><path d="M512 640c-23.6 0-42.7-19.1-42.7-42.7 0-53.5 28.7-101.8 74.8-126.2 22.9-12.1 42.6-40.4 35.1-76.2-5.4-25.7-26.2-46.6-51.9-51.9-21.4-4.5-42.3 0.4-58.7 13.8-16.2 13.2-25.5 32.6-25.5 53.5 0 23.6-19.1 42.7-42.7 42.7s-42.7-19.1-42.7-42.7c0-46.6 20.8-90.2 57-119.7 36.2-29.4 83.6-40.8 129.9-31.1 58.4 12.2 105.9 59.6 118.1 118.1 14.3 68.6-17.3 136.6-78.8 169-18.1 9.6-29.4 29.1-29.4 50.8 0.2 23.5-18.9 42.6-42.5 42.6z" fill="#BDBDBD" p-id="5220"></path><path d="M512 725.3m-42.7 0a42.7 42.7 0 1 0 85.4 0 42.7 42.7 0 1 0-85.4 0Z" fill="#BDBDBD" p-id="5221"></path></svg>';
        questionMark2.style.marginLeft = '4px';
        questionMark2.style.marginRight = '88px';
        DoVideoWrapper.appendChild(questionMark2);
        DoVideoWrapper.appendChild(DoVideoLabel);

        DoVideoCheckbox.checked = settings.speedRun;
        DoVideoCheckbox.addEventListener('change', async function () {
            if (!settings.speedRun) {
                const result = await showConfirmDialog(`不建议开启，关闭该选项也可以使用"自动播放"挂课，但开启后"自动播放"将在几秒内完成所有课件，会有被清空的风险，因此除真的非来不及，否则不建议开启！`);
                if (!result) {
                    renderSettingsPage();
                    return;
                }
            }
            settings.speedRun = this.checked;
        });



        displayArea.appendChild(DoVideoWrapper);

        const answerInterval = document.createElement('label');
        answerInterval.className = 'ze-answer-interval';
        const intervalInput = document.createElement('input');
        intervalInput.type = 'number';
        intervalInput.min = '0';
        intervalInput.step = 'any';
        intervalInput.value = settings.autoAnswerInterval;
        intervalInput.setAttribute('aria-label', '自动答题间隔（秒）');
        intervalInput.addEventListener('input', () => {
            settings.autoAnswerInterval = intervalInput.valueAsNumber;
        });
        intervalInput.addEventListener('change', () => {
            intervalInput.value = settings.autoAnswerInterval;
        });
        const intervalValue = document.createElement('span');
        intervalValue.append(intervalInput, '秒');
        answerInterval.append('自动答题间隔', intervalValue);
        displayArea.appendChild(answerInterval);

        const shortcutHelp = document.createElement('section');
        shortcutHelp.className = 'ze-shortcut-help';
        shortcutHelp.innerHTML = `
            <h3>快捷键</h3>
            <dl>
                <div><dt>显示或隐藏面板</dt><dd><kbd>F9</kbd> / <kbd>Shift+F9</kbd></dd></div>
                <div><dt>切换答案显示</dt><dd><kbd>F2</kbd></dd></div>
            </dl>
        `;
        displayArea.appendChild(shortcutHelp);

        applySwitchStyles();
    }

    function renderHomePage(options = {}) {
        if (!options.fromSwitch) {
            pageSwitchToken += 1;
            displayArea.classList.remove('is-switching');
        }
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
        syncButton.classList.add('ze-action-button');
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



        // 创建“视频静音”按钮
        const muteLabel = document.createElement('label');
        muteLabel.classList.add('switch');

        const muteCheckbox = document.createElement('input');
        muteCheckbox.type = 'checkbox';
        muteCheckbox.classList.add('checkbox');

        const sliderDiv = document.createElement('div');
        sliderDiv.classList.add('slider');

        muteLabel.appendChild(muteCheckbox);
        muteLabel.appendChild(sliderDiv);

        // 创建静音文本
        const muteText = document.createElement('span');
        muteText.textContent = '视频静音';
        muteText.style.marginRight = '10px'; // 给文字和开关之间添加间距

        // 包装文字和静音开关的容器
        const muteWrapper = document.createElement('div');
        muteWrapper.style.display = 'flex';
        muteWrapper.style.width = '89%'; // 宽度设置为100%
        muteWrapper.style.alignItems = 'center'; // 对齐方式设置为垂直居中
        muteWrapper.style.justifyContent = 'flex-start'; // 靠左对齐
        muteWrapper.style.marginBottom = '0px'; // 添加下方间隔
        muteWrapper.appendChild(muteText);
        muteWrapper.appendChild(muteLabel);

        // 设置静音开关的初始状态
        muteCheckbox.checked = settings.mute;
        muteCheckbox.addEventListener('change', toggleMute);
        // 初始加载时设置视频的静音状态

        // 获取body-container容器
        const bodyContainer = document.createElement('div');
        bodyContainer.classList.add('body-container');

        const speedRow = document.createElement('div');
        speedRow.className = 'ze-speed-row';

        const speedText = document.createElement('div');
        speedText.className = 'ze-speed-label';
        speedText.textContent = '视频倍速';

        // 创建外部容器
        const radioInputDiv = document.createElement('div');
        radioInputDiv.classList.add('radio-input');
        const currentSpeed = settings.speed;

        // 创建第一个label
        const label1 = document.createElement('label');
        const input1 = document.createElement('input');
        input1.type = 'radio';
        input1.name = 'video_speed';
        input1.id = 'value-1';
        input1.value = '1';
        const span1 = document.createElement('span');
        span1.textContent = '1';
        label1.appendChild(input1);
        label1.appendChild(span1);
        input1.addEventListener('change', (e) => {
            if (e.target.checked) {
                setVideoSpeed(e.target.value); // 调用设置倍速的函数
            }
        });
        if (input1.value === currentSpeed) {
            input1.checked = true; // 设置为选中
        }


        // 创建第二个label
        const label2 = document.createElement('label');
        const input2 = document.createElement('input');
        input2.type = 'radio';
        input2.name = 'video_speed';
        input2.id = 'value-2';
        input2.value = '2';
        const span2 = document.createElement('span');
        span2.textContent = '2';
        label2.appendChild(input2);
        label2.appendChild(span2);
        input2.addEventListener('change', (e) => {
            if (e.target.checked) {
                setVideoSpeed(e.target.value); // 调用设置倍速的函数
            }
        });
        if (input2.value === currentSpeed) {
            input2.checked = true; // 设置为选中
        }

        // 创建第三个label
        const label3 = document.createElement('label');
        const input3 = document.createElement('input');
        input3.type = 'radio';
        input3.name = 'video_speed';
        input3.id = 'value-3';
        input3.value = '3';
        const span3 = document.createElement('span');
        span3.textContent = '3';
        label3.appendChild(input3);
        label3.appendChild(span3);
        input3.addEventListener('change', (e) => {
            if (e.target.checked) {
                setVideoSpeed(e.target.value); // 调用设置倍速的函数
            }
        });
        if (input3.value === currentSpeed) {
            input3.checked = true; // 设置为选中
        }

        // 创建第四个label
        const label4 = document.createElement('label');
        const input4 = document.createElement('input');
        input4.type = 'radio';
        input4.name = 'video_speed';
        input4.id = 'value-4';
        input4.value = '4';
        const span4 = document.createElement('span');
        span4.textContent = '4';
        label4.appendChild(input4);
        label4.appendChild(span4);
        label4.appendChild(span4);
        input4.addEventListener('change', (e) => {
            if (e.target.checked) {
                setVideoSpeed(e.target.value); // 调用设置倍速的函数
            }
        });

        if (input4.value === currentSpeed) {
            input4.checked = true; // 设置为选中
        }

        // 创建两个span元素
        const selection1 = document.createElement('span');
        selection1.classList.add('selection');
        const selection2 = document.createElement('span');
        selection2.classList.add('selection2');

        // 将所有元素添加到radioInputDiv中
        radioInputDiv.appendChild(label1);
        radioInputDiv.appendChild(label2);
        radioInputDiv.appendChild(label3);
        radioInputDiv.appendChild(label4);
        radioInputDiv.appendChild(selection1);
        radioInputDiv.appendChild(selection2);



        speedRow.appendChild(speedText);
        speedRow.appendChild(radioInputDiv);
        bodyContainer.appendChild(speedRow);


        const emptyMessage = document.createElement('p');
        emptyMessage.className = 'ze-home-empty';
        emptyMessage.textContent = '当前页面没有可用操作';

        buttonContainer.append(autoAnswerButton, showAnswerButton, syncButton, autoplayButton, muteWrapper, bodyContainer, emptyMessage);
        displayArea.appendChild(buttonContainer);
        syncAnswerButtons();
        applySwitchStyles();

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
                [bodyContainer, hasVideo]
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
                const response = await fetch('https://app.zaizhexue.top/validateToken', {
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

                    renderHomePage();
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
})();
