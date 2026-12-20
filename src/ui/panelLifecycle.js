// 脚本管理器可能早于 head/body 注入，也可能在 DOMContentLoaded 之后才运行。
export function whenPageReady(start) {
    if (window.top !== window) return;
    if (document.head && document.body) {
        start();
        return;
    }
    const observer = new MutationObserver(() => {
        if (!document.head || !document.body) return;
        observer.disconnect();
        start();
    });
    observer.observe(document, { childList: true, subtree: true });
}

// 保留原来的节点和监听器，避免页面重绘后重复初始化业务逻辑。
export function mountPanel({ style, root, panel, header, content, reset }) {
    const observer = new MutationObserver(repair);

    function repair() {
        if (!document.head || !document.body) return;
        const missing = !root.isConnected || !panel.isConnected || !header.isConnected || !content.isConnected;
        if (!missing && style.isConnected) return false;

        observer.disconnect();
        if (!style.isConnected) document.head.append(style);
        if (header.parentNode !== panel) panel.prepend(header);
        if (content.parentNode !== panel) panel.append(content);
        if (panel.parentNode !== root) root.append(panel);
        if (!root.isConnected) document.body.append(root);

        // 只监听直接子节点，视频播放时的进度、字幕变化不触发修复。
        for (const node of [document.documentElement, document.head, document.body, root, panel]) {
            observer.observe(node, { childList: true });
        }
        return missing;
    }

    function restore(resetPosition = true) {
        repair();
        root.hidden = panel.hidden = false;
        for (const node of [root, panel]) {
            for (const prop of ['display', 'visibility', 'opacity']) node.style.removeProperty(prop);
        }
        if (resetPosition) reset();
    }

    repair();
    window.addEventListener('pageshow', repair);

    let holdTimer;
    const clearHold = () => clearTimeout(holdTimer);
    const isF9 = event => event.key === 'F9' || event.code === 'F9' || event.keyCode === 120;
    window.addEventListener('keydown', event => {
        if (!isF9(event) || event.ctrlKey || event.altKey || event.metaKey) return;
        event.preventDefault();
        if (event.repeat) return;
        clearHold();
        if (event.shiftKey || repair() || root.hidden || panel.hidden) {
            restore();
            return;
        }
        const hidden = panel.style.display === 'none' ||
            panel.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) === false;
        if (hidden) restore(false);
        else panel.style.display = 'none';
        holdTimer = setTimeout(restore, 800);
    }, true);
    window.addEventListener('keyup', event => {
        if (isF9(event)) clearHold();
    }, true);
    window.addEventListener('blur', clearHold);
    window.addEventListener('pagehide', event => {
        clearHold();
        if (!event.persisted) observer.disconnect();
    });
}
