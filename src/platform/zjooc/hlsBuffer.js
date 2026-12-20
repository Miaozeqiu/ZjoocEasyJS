// 在浙学 CKPlayer 的 hls.js 0.7.5 没有 backBufferLength。
// 只适配该版本的课件实例，不改浏览器 SourceBuffer 或其他网站播放器。
const INSTALLED = Symbol.for('ze.zjooc.hlsBuffer');
const AHEAD = 45;
const KEEP = 60;
const BATCH = 30;
export const BUFFER_STALLED = 'ze-course-buffer-stalled';

function bufferedAhead(video) {
    const ranges = video.buffered;
    for (let i = 0; i < ranges.length; i++) {
        if (ranges.start(i) <= video.currentTime && video.currentTime < ranges.end(i)) {
            return ranges.end(i) - video.currentTime;
        }
    }
    return 0;
}

function guardPlayer(Hls, hls, video) {
    const controller = hls.coreComponents?.find(c =>
        typeof c.doAppending === 'function' && typeof c.onSBUpdateEnd === 'function');
    if (!controller || controller[INSTALLED] || !(hls.config?.maxMaxBufferLength > 0) ||
        !['on', 'off', 'trigger'].every(key => typeof hls[key] === 'function')) return;
    const original = controller.doAppending;
    const config = hls.config;
    const previousLimit = config.maxMaxBufferLength;
    const limit = Math.min(previousLimit, AHEAD);
    config.maxMaxBufferLength = limit;
    let blockedAt = null;
    const retried = new WeakSet();
    const trimmed = new WeakSet();

    // remove 和 append 共用 updateend。保留队首，原控制器会看到 pending > 0，
    // 并在删除结束后继续处理同一段，不会提前上报 FRAG_BUFFERED。
    function reclaim(buffer, segment, urgent) {
        if (video.seeking || video.ended || (video.paused && !urgent)) return false;
        const duration = hls.streamController?.fragCurrent?.duration || 0;
        const keep = Math.max(urgent ? 25 : KEEP, duration * 2);
        const end = video.currentTime - keep;
        if (!(end > 0)) return false;
        try {
            const ranges = buffer.buffered;
            if (!ranges.length || end - ranges.start(0) < (urgent ? 1 : BATCH)) return false;
            buffer.remove(0, end);
            controller.parent = segment.parent;
            controller.appending = true;
            return true;
        } catch {
            // 换源或浏览器已经清理了这条轨道。
            return false;
        }
    }

    function append() {
        const segment = this.segments?.[0];
        const buffer = this.sourceBuffer?.[segment?.type];
        if (this.appending || this._needsFlush || buffer?.updating) return;
        if (!buffer || this.media !== video || video.error || segment.parent !== 'main' ||
            this.mediaSource?.readyState !== 'open') {
            return original.call(this);
        }
        if (!trimmed.has(segment) && reclaim(buffer, segment, false)) {
            trimmed.add(segment);
            return;
        }
        // 站点定制版先出队，再在配额错误时延时写入并重新入队，可能乱序或重写。
        // 只有浏览器接受该段后才出队，保持原控制器的串行写入状态。
        try {
            buffer.ended = false;
            buffer.appendBuffer(segment.data);
        } catch (error) {
            const quota = error.name === 'QuotaExceededError' || error.code === 22;
            if (quota && !retried.has(segment) && reclaim(buffer, segment, true)) {
                retried.add(segment);
                return;
            }
            // 无安全回收空间或重试失败，由 HLS 的错误处理器重新调度分片。
            this.segments = [];
            hls.trigger(Hls.Events.ERROR, {
                type: Hls.ErrorTypes.MEDIA_ERROR,
                details: quota ? Hls.ErrorDetails.BUFFER_FULL_ERROR : Hls.ErrorDetails.BUFFER_APPEND_ERROR,
                parent: segment.parent, fatal: !quota, err: error
            });
            return;
        }
        this.segments.shift();
        this.parent = segment.parent;
        this.appendError = 0;
        this.appended++;
        this.appending = true;
    }

    function onError(_, data) {
        if (!data || hls.media !== video || (data.frag && data.frag.type !== 'main') ||
            (data.parent && data.parent !== 'main')) return;
        const codes = Hls.ErrorDetails;
        if (data.details !== codes.FRAG_LOOP_LOADING_ERROR && data.details !== codes.BUFFER_FULL_ERROR &&
            data.details !== codes.BUFFER_APPEND_ERROR) return;
        // 已有可播放数据时限制重复预取，接近断点仍不能推进才通知连播模块。
        const ahead = bufferedAhead(video);
        if (!data.fatal && ahead > 3) {
            blockedAt = video.currentTime + ahead;
            config.maxMaxBufferLength = Math.min(config.maxMaxBufferLength, 3);
            return;
        }
        queueMicrotask(() => {
            if (controller.doAppending === append && hls.media === video && !video.ended && !video.seeking) {
                video.dispatchEvent(new Event(BUFFER_STALLED));
            }
        });
    }

    function onBuffered() {
        if (blockedAt === null || hls.media !== video) return;
        // 同一分片重新解析不代表可播放范围扩大。真正越过断点后再恢复正常预取。
        const ahead = bufferedAhead(video);
        if (ahead > 0 && video.currentTime + ahead > blockedAt + 1) {
            config.maxMaxBufferLength = limit;
            blockedAt = null;
        }
    }

    function detach() {
        hls.off(Hls.Events.ERROR, onError);
        hls.off(Hls.Events.FRAG_BUFFERED, onBuffered);
        hls.off(Hls.Events.MEDIA_DETACHING, detach);
        if (controller.doAppending === append) controller.doAppending = original;
        config.maxMaxBufferLength = previousLimit;
        delete controller[INSTALLED];
    }

    controller.doAppending = append;
    controller[INSTALLED] = true;
    hls.on(Hls.Events.ERROR, onError);
    hls.on(Hls.Events.FRAG_BUFFERED, onBuffered);
    hls.on(Hls.Events.MEDIA_DETACHING, detach);
}

export function installCourseBuffers(win) {
    if (win.location.hostname !== 'www.zjooc.cn' || win[INSTALLED]) return;
    function patch() {
        const Hls = win.Hls;
        if (Hls?.version !== '0.7.5' || !Hls.Events || !Hls.ErrorDetails || !Hls.ErrorTypes) return;
        const original = Hls.prototype?.attachMedia;
        if (typeof original !== 'function' || original[INSTALLED]) return;
        function attach(media) {
            if (media?.matches?.('#video-show > [class^="ckplayer"] > video')) {
                try {
                    guardPlayer(Hls, this, media);
                } catch (error) {
                    console.warn('[ZE视频] 使用原播放器缓冲策略', error);
                }
            }
            return original.apply(this, arguments);
        }
        attach[INSTALLED] = true;
        if (Object.getOwnPropertyDescriptor(Hls.prototype, 'attachMedia')?.writable) {
            Hls.prototype.attachMedia = attach;
        }
    }
    // CKPlayer 动态加载 hls.js。在它的 onload 创建实例之前接入。
    win.document.addEventListener('load', event => {
        if (event.target.tagName === 'SCRIPT' && /\/hls(?:\.min)?\.js(?:[?#]|$)/i.test(event.target.src)) patch();
    }, true);
    win[INSTALLED] = true;
    patch();
}
