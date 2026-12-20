import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { installCourseBuffers, BUFFER_STALLED } from '../src/platform/zjooc/hlsBuffer.js';

function fixture({ version = '0.7.5', course = true, hostname = 'www.zjooc.cn' } = {}) {
    class Player extends EventEmitter {
        static version = version;
        static Events = { ERROR: 'error', MEDIA_DETACHING: 'detach', FRAG_BUFFERED: 'buffered' };
        static ErrorTypes = { MEDIA_ERROR: 'mediaError' };
        static ErrorDetails = {
            BUFFER_FULL_ERROR: 'bufferFullError', BUFFER_APPEND_ERROR: 'bufferAppendError',
            FRAG_LOOP_LOADING_ERROR: 'fragLoopLoadingError'
        };
        config = { maxMaxBufferLength: 600 };
        streamController = { fragCurrent: { duration: 20 } };
        attachMedia(media) { this.media = media; }
        trigger(name, data) { this.emit(name, name, data); }
    }
    const document = new EventTarget();
    const win = { location: { hostname }, document };
    installCourseBuffers(win);
    win.Hls = Player;
    const load = new Event('load');
    Object.assign(document, { tagName: 'SCRIPT', src: '/dist/static/lib/js/ckplayer/hls/hls.js' });
    document.dispatchEvent(load);
    const attach = Player.prototype.attachMedia;
    document.dispatchEvent(new Event('load'));
    assert.equal(Player.prototype.attachMedia, attach);
    const video = Object.assign(new EventTarget(), {
        matches: () => course, currentTime: 100, buffered: { length: 1, start: () => 0, end: () => 125 }
    });
    const writes = [], removes = [], errors = [];
    const track = {
        updating: false, start: 0, failures: 0,
        get buffered() { return { length: 1, start: () => this.start }; },
        remove(start, end) { removes.push([start, end]); this.updating = true; },
        appendBuffer(data) {
            writes.push(data);
            if (this.failures-- > 0) throw new DOMException('满', 'QuotaExceededError');
            this.updating = true;
        }
    };
    const hls = new Player();
    const original = () => assert.fail('unexpected native append');
    const controller = {
        sourceBuffer: { video: track }, media: video, mediaSource: { readyState: 'open' },
        segments: [1, 2].map(data => ({ type: 'video', parent: 'main', data })),
        appended: 0, doAppending: original, onSBUpdateEnd() {
            track.updating = this.appending = false;
            this.doAppending();
        }
    };
    hls.coreComponents = [controller];
    hls.on('error', (_, data) => errors.push(data.details));
    hls.attachMedia(video);
    return { hls, video, controller, track, writes, removes, errors, original };
}

test('仅在浙学指定版本的课件会调整缓冲，不影响其它视频或新版播放器', () => {
    for (const options of [{ hostname: 'example.com' }, { version: '1.5.0' }, { course: false }]) {
        const f = fixture(options);
        assert.equal(f.hls.config.maxMaxBufferLength, 600);
        assert.equal(f.controller.doAppending, f.original);
    }
});

test('预取限制和历史回收按实例生效，清理结束前不出队、不并发写入', () => {
    const { hls, controller, track, removes, writes, original } = fixture();
    assert.equal(hls.config.maxMaxBufferLength, 45);
    controller.doAppending();
    controller.doAppending();
    assert.deepEqual(removes, [[0, 40]]);
    assert.equal(controller.segments.length, 2);
    assert.deepEqual(writes, []);
    track.start = 40;
    controller.onSBUpdateEnd();
    controller.onSBUpdateEnd();
    assert.deepEqual(writes, [1, 2]);
    assert.equal(controller.appended, 2);
    hls.trigger('detach');
    assert.equal(controller.doAppending, original);
    assert.equal(hls.config.maxMaxBufferLength, 600);
    assert.equal(hls.listenerCount('buffered'), 0);
});

test('配额不足仅回收已播放的历史，保留至少两段，原分片只重试一次', () => {
    const { video, controller, track, removes, writes, errors } = fixture();
    video.currentTime = 75;
    track.failures = 1;
    controller.doAppending();
    assert.deepEqual(removes, [[0, 35]]);
    assert.equal(controller.segments[0].data, 1);
    assert.equal(controller.appended, 0);
    controller.onSBUpdateEnd();
    controller.onSBUpdateEnd();
    assert.deepEqual(writes, [1, 1, 2]);
    assert.deepEqual(errors, []);
    assert.equal(controller.segments.length, 0);
});

test('持续配额错误交回 HLS 调度，暂停重复预取，缓冲增长后再解除限制', () => {
    const { hls, video, controller, track, removes, writes, errors } = fixture();
    video.currentTime = 75;
    track.failures = 3;
    controller.doAppending();
    controller.onSBUpdateEnd();
    assert.deepEqual(removes, [[0, 35]]);
    assert.deepEqual(writes, [1, 1]);
    assert.deepEqual(errors, ['bufferFullError']);
    assert.equal(hls.config.maxMaxBufferLength, 3);
    hls.trigger('buffered');
    assert.equal(hls.config.maxMaxBufferLength, 3);
    video.buffered.end = () => 146;
    hls.trigger('buffered');
    assert.equal(hls.config.maxMaxBufferLength, 45);
});

test('无安全历史或正在定位时不删除，切课后不向旧视频发送恢复事件', async () => {
    for (const seeking of [true, false]) {
        const { hls, video, controller, track, removes, errors } = fixture();
        video.currentTime = seeking ? 125 : 1;
        video.buffered.end = () => video.currentTime + 1;
        video.seeking = seeking;
        let count = 0;
        video.addEventListener(BUFFER_STALLED, () => count++);
        track.failures = 1;
        controller.doAppending();
        await Promise.resolve();
        assert.deepEqual(removes, []);
        assert.deepEqual(errors, ['bufferFullError']);
        assert.equal(count, seeking ? 0 : 1);
        hls.trigger('error', { details: 'fragLoopLoadingError' });
        hls.trigger('detach');
        await Promise.resolve();
        assert.equal(count, seeking ? 0 : 1);
    }
});

test('非配额写入异常不重试，不把失败数据报成已写入', () => {
    const { video, controller, track, errors, removes } = fixture();
    video.currentTime = 10;
    track.appendBuffer = () => { throw new DOMException('无效', 'InvalidStateError'); };
    controller.doAppending();
    assert.deepEqual(errors, ['bufferAppendError']);
    assert.equal(controller.appended, 0);
    assert.deepEqual(removes, []);
});

test('反复加载同一分片时只看播放点所在区间，后方有数据也不能掩盖断点', async () => {
    const { hls, video } = fixture();
    let signals = 0;
    video.addEventListener(BUFFER_STALLED, () => signals++);
    video.currentTime = 280;
    video.buffered = { length: 2, start: i => i ? 300 : 0, end: i => i ? 380 : 280.384 };
    hls.trigger('error', { details: 'fragLoopLoadingError', frag: { type: 'main' } });
    await Promise.resolve();
    assert.equal(signals, 1);
});
