import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';

Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null },
});
const { installNetworkHooks } = await import('../src/features/intercept/network.js');
const { runtime } = await import('../src/core/runtime.js');

function pageFetch(originalFetch) {
    globalThis.window = { fetch: originalFetch };
    globalThis.XMLHttpRequest = class { open() {} };
    installNetworkHooks();
    return window;
}

test('媒体和事件流响应原样返回，且不复制响应体', async t => {
    for (const contentType of ['application/vnd.apple.mpegurl', 'video/mp2t', 'application/octet-stream', 'text/event-stream']) {
        const response = new Response('stream data', { headers: { 'Content-Type': contentType } });
        const clone = t.mock.method(response, 'clone');
        const nativePromise = Promise.resolve(response);
        const page = pageFetch(() => nativePromise);

        const pagePromise = page.fetch('https://example.test/stream');
        assert.equal(pagePromise, nativePromise);
        assert.equal(await pagePromise, response);
        assert.equal(await response.text(), 'stream data');
        assert.equal(clone.mock.callCount(), 0, contentType);
    }
});

test('JSON 响应无需等到响应体读完，试卷数据仍会载入缓存', async t => {
    let body;
    const response = new Response(new ReadableStream({ start(controller) { body = controller; } }), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
    const originalFetch = t.mock.fn(() => Promise.resolve(response));
    const page = pageFetch(originalFetch);
    const request = new Request('https://example.test/ajax');

    const pending = page.fetch(request);
    assert.equal(pending, originalFetch.mock.calls[0].result);
    assert.equal(originalFetch.mock.calls[0].this, page);
    assert.deepEqual(originalFetch.mock.calls[0].arguments, [request]);
    assert.equal(await pending, response);
    assert.equal(runtime.cachedPaperSubjectList, null);

    const questions = [{ id: 'fixture' }];
    const payload = { data: { paperSubjectList: questions } };
    body.enqueue(new TextEncoder().encode(JSON.stringify(payload)));
    body.close();
    assert.deepEqual(await response.json(), payload);
    await setImmediate();
    assert.deepEqual(runtime.cachedPaperSubjectList, questions);
});
