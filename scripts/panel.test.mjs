import { test } from 'node:test';
import { setImmediate, setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';
import { JSDOM, VirtualConsole } from 'jsdom';
import webpackStream from 'webpack-stream';

// CI runs tests before building dist. Exercise the actual entry point from source.
const bundle = await new Promise((resolve, reject) => {
    webpackStream({
        mode: 'production', entry: './src/main.js', stats: 'errors-only',
        module: { rules: [{ test: /\.css$/, type: 'asset/source' }] },
        optimization: { minimize: false },
    }).once('error', reject).once('data', file => resolve(file.contents.toString()));
});

function page(t, url = 'https://www.zjooc.cn/') {
    const errors = [];
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', e => errors.push(e.message));
    const { window } = new JSDOM('<!doctype html><body></body>', {
        url, pretendToBeVisual: true, runScripts: 'outside-only', virtualConsole,
    });
    const { document } = window;
    window.matchMedia = () => ({ matches: true });
    window.fetch = () => new Promise(() => {});
    const inject = () => window.eval(bundle);
    const key = (options = {}, type = 'keydown') => document.body.dispatchEvent(new window.KeyboardEvent(type, {
        key: 'F9', bubbles: true, cancelable: true, ...options,
    }));
    const press = options => { key(options); key(options, 'keyup'); };
    t.after(() => {
        window.dispatchEvent(new window.PageTransitionEvent('pagehide'));
        window.close();
        assert.deepEqual(errors, []);
    });
    return { window, document, inject, key, press };
}

test('在 head、body 之前注入和两次注入只创建一个窗口、一个快捷键监听', async t => {
    const { document, inject, press } = page(t);
    document.head.remove();
    document.body.remove();
    inject();
    inject();
    document.documentElement.append(document.createElement('head'), document.createElement('body'));
    await setImmediate();
    assert.equal(document.querySelectorAll('#scriptWindow-root').length, 1);
    const panel = document.querySelector('#scriptWindow');
    assert.ok(panel.querySelector('.ze-home-actions'));
    document.addEventListener('keydown', event => event.stopPropagation());
    press();
    assert.equal(panel.style.display, 'none');
    press({ key: 'Unidentified', code: 'F9' });
    assert.equal(panel.style.display, '');
});

test('损坏的位置缓存、空壳和旧版考试模式记录不能阻止面板启动', t => {
    const { document, window, inject, press } = page(t);
    document.body.innerHTML = '<div id="scriptWindow-root"></div>';
    window.localStorage.setItem('floating_window_position', '{');
    window.localStorage.setItem('exam_mode', 'true');
    inject();
    const panel = document.querySelector('#scriptWindow');
    assert.equal(panel.style.display, '');
    assert.equal(document.querySelectorAll('#scriptWindow-root').length, 1);
    press();
    assert.equal(panel.style.display, 'none');
});

test('站点禁用本地存储时可使用浮窗、菜单和普通页面请求', t => {
    const { document, window, inject, press } = page(t);
    Object.defineProperty(window, 'localStorage', {
        get() { throw new window.DOMException('disabled', 'SecurityError'); },
    });
    inject();
    document.querySelector('[data-page="settings"]').click();
    assert.ok(document.querySelector('.ze-shortcut-help'));
    press({ shiftKey: true });
    const xhr = new window.XMLHttpRequest();
    xhr.open('GET', '/fixture');
    assert.equal(xhr.readyState, 1);
});

test('间隔支持单击输入和左右拖动，只在松开时保存，取消时还原', t => {
    const { window, document, inject } = page(t);
    inject();
    document.querySelector('[data-page="settings"]').click();
    const input = document.querySelector('.ze-answer-interval input');
    const stored = () => window.localStorage.getItem('auto_answer_interval_seconds');
    input.setPointerCapture = id => assert.equal(id, 1);
    const pointer = (type, clientX, pointerId = 1) => input.dispatchEvent(new window.PointerEvent(type, {
        pointerId, clientX, pointerType: 'mouse', bubbles: true, cancelable: true,
    }));
    pointer('pointerdown', 100);
    pointer('pointerup', 102);
    assert.equal(document.activeElement, input);
    input.value = '2.5';
    input.dispatchEvent(new window.Event('input'));
    input.dispatchEvent(new window.Event('change'));
    assert.equal(input.value, '3');
    pointer('pointerdown', 100);
    pointer('pointermove', 124);
    assert.equal(input.value, '5');
    assert.equal(stored(), '3');
    pointer('pointerup', 110, 2);
    pointer('pointerup', 124);
    assert.equal(stored(), '5');
    for (const type of ['pointercancel', 'lostpointercapture']) {
        pointer('pointerdown', 100);
        pointer('pointermove', 88);
        assert.equal(input.value, '4');
        pointer(type, 88);
        assert.equal(input.value, '5');
        assert.equal(stored(), '5');
    }
    pointer('pointerdown', 100);
    pointer('pointerup', 0);
    assert.equal(stored(), '0');
    assert.equal(window.localStorage.getItem('floating_window_position'), null);
});

test('页面替换 body 或移除样式后保留页签、隐藏状态、位置和原始事件', async t => {
    const { document, window, inject, press } = page(t);
    window.localStorage.setItem('floating_window_position', JSON.stringify({ left: 155, top: 91 }));
    inject();
    const panel = document.querySelector('#scriptWindow');
    const style = document.head.querySelector('style');
    panel.querySelector('[data-page="links"]').click();
    press();
    document.body.replaceWith(document.createElement('body'));
    style.remove();
    await setImmediate();
    assert.equal(document.querySelector('#scriptWindow'), panel);
    assert.ok(style.isConnected);
    assert.ok(panel.querySelector('.ze-links'));
    assert.equal(panel.style.display, 'none');
    press();
    assert.equal(panel.style.display, '');
    assert.equal(panel.parentElement.style.getPropertyValue('--ze-left'), '155px');
    panel.remove();
    await setImmediate();
    assert.equal(document.querySelector('#scriptWindow'), panel);
    panel.querySelector('[data-page="home"]').click();
    assert.ok(panel.querySelector('.ze-home-actions'));
});

test('Shift+F9 或长按 F9 强制恢复，普通按键重复不会来回闪烁', async t => {
    const { document, window, inject, key, press } = page(t);
    inject();
    const panel = document.querySelector('#scriptWindow');
    panel.querySelector('#window-header button').click();
    panel.style.display = 'none';
    panel.parentElement.style.opacity = '0';
    press({ shiftKey: true });
    assert.equal(panel.style.display, '');
    assert.equal(panel.parentElement.style.opacity, '');
    assert.equal(panel.querySelector('#window-header button').getAttribute('aria-expanded'), 'true');
    assert.deepEqual(JSON.parse(window.localStorage.getItem('floating_window_position')), { left: 10, top: 10 });
    key();
    key({ repeat: true });
    assert.equal(panel.style.display, 'none');
    await wait(850);
    key({}, 'keyup');
    assert.equal(panel.style.display, '');
});
