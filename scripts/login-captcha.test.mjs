import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

// Application sources use browser ES modules; keep the existing CommonJS Gulp
// configuration unchanged and load these two isolated modules as ES modules.
const dataModule = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const ocrUrl = dataModule(await readFile(new URL('../src/platform/zjooc/captchaOcr.js', import.meta.url), 'utf8'));
const { createCaptchaRecognizer, normalizeCaptcha } = await import(ocrUrl);
const loginSource = await readFile(new URL('../src/platform/zjooc/loginCaptcha.js', import.meta.url), 'utf8');
const { initializeLoginCaptcha, isZjoocLoginPage } = await import(dataModule(loginSource.replace("'./captchaOcr.js'", JSON.stringify(ocrUrl))));
const LOGIN = 'https://background.zjooc.cn/gxptLogin?redirect_url=https%3A%2F%2Fwww.zjooc.cn&app_key=fixture-app';
const SOURCE = 'data:image/png;base64,AAAA';
const next = () => new Promise(resolve => setTimeout(resolve, 130));
const defer = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };

function page(t, recognize, { url = LOGIN, loaded = true, value = '', template = false } = {}) {
    const binding = template ? ' :src="captcha.image"' : '';
    const dom = new JSDOM(`<form><div class="login_box"><div class="forms code"><input name="captchaCode" maxlength="5" value="${value}"><img alt="点击刷新" src="${loaded ? SOURCE : ''}"${binding}></div><button class="dologin">登录</button></div></form><div id="scriptWindow"><div id="window-display"></div></div>`, { url });
    const { window } = dom;
    const image = window.document.querySelector('img');
    const input = window.document.querySelector('input');
    Object.defineProperties(image, {
        complete: { value: loaded, configurable: true },
        naturalWidth: { value: loaded ? 100 : 0, configurable: true },
        naturalHeight: { value: loaded ? 35 : 0, configurable: true },
    });
    const calls = [];
    let disposed = 0, submissions = 0;
    window.document.querySelector('form').addEventListener('submit', event => { event.preventDefault(); submissions++; });
    const recognizer = { recognize: async img => { calls.push(img.getAttribute('src')); return recognize(img); }, dispose: () => { disposed++; } };
    const panel = window.document.querySelector('#window-display');
    const result = initializeLoginCaptcha({ window, panel, recognizer });
    t.after(() => { window.dispatchEvent(new window.Event('pagehide')); window.close(); });
    return { window, image, input, panel, result, calls, recognizer, disposed: () => disposed, submissions: () => submissions,
        button: () => window.document.querySelector('#zerror-login-captcha button'),
        status: () => window.document.querySelector('[role=status]')?.textContent };
}

test('正式版及开发加载器均匹配登录页，入口在课程面板之前隔离', async () => {
    for (const path of ['src/metadata.js', 'scripts/zjooc-dev.user.js']) {
        const source = await readFile(new URL('../' + path, import.meta.url), 'utf8');
        assert.match(source, /@match\s+https:\/\/background\.zjooc\.cn\/gxptLogin\*/);
    }
    const main = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
    assert(main.includes('initializeLoginCaptcha({ panel: captchaPanel })'));
    assert(main.indexOf('if (isLoginPage) return;') < main.indexOf('    validateTokenWithRetry();'));
    assert(isZjoocLoginPage(new URL(LOGIN)));
    for (const value of ['https://www.zjooc.cn/', 'https://background.zjooc.cn/register', 'http://background.zjooc.cn/gxptLogin', 'https://evil.example/gxptLogin']) {
        assert(!isZjoocLoginPage(new URL(value)));
    }
});

test('图片就绪后识别五位字母数字，触发 Vue 所需事件，不提交登录', async t => {
    const pending = defer();
    const p = page(t, () => pending.promise);
    let inputEvents = 0, changeEvents = 0;
    p.input.addEventListener('input', () => inputEvents++);
    p.input.addEventListener('change', () => changeEvents++);
    pending.resolve('a2B4c\n');
    await next();
    assert.equal(p.input.value, 'a2B4c');
    assert.equal(inputEvents, 1);
    assert.equal(changeEvents, 1);
    assert.equal(p.calls.length, 1);
    assert.equal(p.submissions(), 0);
    assert(p.panel.contains(p.button()));
    assert.equal(p.window.document.querySelector('.login_box #zerror-login-captcha'), null);
    assert.match(p.status(), /核对后登录/);
});

test('普通学习页不挂载识别入口或启动 OCR', async t => {
    const p = page(t, () => assert.fail('must not recognize'), { url: 'https://www.zjooc.cn/' });
    await next();
    assert.equal(p.result, false);
    assert.equal(p.button(), null);
    assert.equal(p.calls.length, 0);
});

test('Vue 延迟生成的图片只在 load 且有真实像素后识别', async t => {
    const p = page(t, () => 'abc12', { loaded: false });
    await next();
    assert.equal(p.calls.length, 0);
    p.image.src = SOURCE;
    await next();
    assert.equal(p.calls.length, 0);
    Object.defineProperties(p.image, { complete: { value: true }, naturalWidth: { value: 100 }, naturalHeight: { value: 35 } });
    p.image.dispatchEvent(new p.window.Event('load'));
    await next();
    assert.equal(p.input.value, 'abc12');
    assert.equal(p.calls.length, 1);
});

test('Vue 原始模板和重复执行不会产生第二个识别入口', async t => {
    const p = page(t, () => 'abc12', { loaded: false, template: true });
    assert(p.button().disabled);
    initializeLoginCaptcha({ window: p.window, recognizer: p.recognizer });
    p.image.removeAttribute(':src');
    p.image.src = SOURCE;
    Object.defineProperties(p.image, {
        complete: { value: true }, naturalWidth: { value: 105 }, naturalHeight: { value: 42 },
    });
    await next();
    assert.equal(p.window.document.querySelectorAll('#zerror-login-captcha').length, 1);
    assert.equal(p.input.value, 'abc12');
    assert.equal(p.calls.length, 1);
});

test('识别期间换图，旧结果丢弃，新图单独识别', async t => {
    const first = defer();
    let jobs = 0;
    const p = page(t, () => ++jobs === 1 ? first.promise : 'NEW12');
    p.image.src = 'data:image/png;base64,BBBB';
    await next();
    first.resolve('OLD12');
    await next();
    await next();
    assert.equal(p.input.value, 'NEW12');
    assert.deepEqual(p.calls, [SOURCE, 'data:image/png;base64,BBBB']);
});

test('用户在等待期间手动输入，不会被异步识别结果覆盖', async t => {
    const pending = defer();
    const p = page(t, () => pending.promise);
    p.input.value = 'own12';
    p.input.dispatchEvent(new p.window.Event('input', { bubbles: true }));
    pending.resolve('auto1');
    await next();
    assert.equal(p.input.value, 'own12');
    assert.match(p.status(), /保留/);
});

test('已有验证码不自动覆盖，点击重新识别才主动更换', async t => {
    const p = page(t, () => 'new12', { value: 'own12' });
    await next();
    assert.equal(p.calls.length, 0);
    p.button().click();
    await next();
    assert.equal(p.input.value, 'new12');
    assert.equal(p.submissions(), 0);
});

test('不能拼凑、截断或猜测错误长度的识别结果，失败后可手动重试', async t => {
    let jobs = 0;
    const p = page(t, () => ++jobs === 1 ? 'AB?12' : 'abc12');
    await next();
    await next();
    assert.equal(p.input.value, '');
    assert.equal(p.calls.length, 1);
    assert.match(p.status(), /未识别出/);
    assert.equal(p.button().disabled, false);
    p.button().click();
    await next();
    assert.equal(p.input.value, 'abc12');
});

test('识别异常不会循环请求或影响手动登录', async t => {
    const p = page(t, async () => { throw new Error('synthetic worker failure'); });
    await next();
    await next();
    assert.equal(p.calls.length, 1);
    assert.equal(p.input.value, '');
    assert.equal(p.input.disabled, false);
    assert.equal(p.window.document.querySelector('.dologin').disabled, false);
    assert.match(p.status(), /手动输入/);
});

test('刷新图片仅清除助手填入的旧结果，保留人工输入', async t => {
    const pending = defer();
    let jobs = 0;
    const p = page(t, () => ++jobs === 1 ? 'auto1' : pending.promise);
    await next();
    p.image.src = 'data:image/png;base64,BBBB';
    await next();
    assert.equal(p.input.value, '');
    p.input.value = 'own12';
    p.input.dispatchEvent(new p.window.Event('input', { bubbles: true }));
    p.image.src = 'data:image/png;base64,CCCC';
    await next();
    assert.equal(p.input.value, 'own12');
    pending.resolve('new12');
    await next();
    assert.equal(p.input.value, 'own12');
});

test('卸载后停止观察并释放识别器；重复初始化不重复挂载', async t => {
    const pending = defer();
    const p = page(t, () => pending.promise);
    assert(initializeLoginCaptcha({ window: p.window, recognizer: p.recognizer }));
    assert.equal(p.window.document.querySelectorAll('#zerror-login-captcha').length, 1);
    p.window.dispatchEvent(new p.window.Event('pagehide'));
    pending.resolve('abc12');
    await next();
    assert.equal(p.input.value, '');
    assert.equal(p.disposed(), 1);
});

test('规范化仅移除空白，保留大小写，不接受标点或六位输出', () => {
    assert.equal(normalizeCaptcha(' aB 123\n'), 'aB123');
    for (const text of ['1234', '123456', 'a?123', '中文123', undefined]) assert.equal(normalizeCaptcha(text), '');
});

test('ddddocr 请求只发送原图，不发送 Cookie、凭据或引用页', async () => {
    const requests = [];
    const recognizer = createCaptchaRecognizer({
        fetch: async (url, options) => {
            requests.push({ url, options });
            return { ok: true, json: async () => ({ code: 0, captcha_code: ' aBc12\n' }) };
        },
    });
    const image = { complete: true, naturalWidth: 100, naturalHeight: 35, getAttribute: () => SOURCE };
    assert.equal(await recognizer.recognize(image), 'aBc12');
    assert.equal(requests[0].url, 'https://backend.zerrorai.com/ocr');
    assert.equal(requests[0].options.credentials, 'omit');
    assert.equal(requests[0].options.referrerPolicy, 'no-referrer');
    assert.deepEqual(JSON.parse(requests[0].options.body), { image_base64: 'AAAA' });
    recognizer.dispose();
    await assert.rejects(recognizer.recognize(image), /已停止/);
});

test('ddddocr 错误、限流和非五位结果不填入，退出页面取消请求', async () => {
    const image = { complete: true, naturalWidth: 100, naturalHeight: 35, getAttribute: () => SOURCE };
    for (const status of [429, 503]) {
        const recognizer = createCaptchaRecognizer({ fetch: async () => ({ ok: false, status,
            json: async () => ({ code: 4 }) }) });
        await assert.rejects(recognizer.recognize(image), status === 429 ? /频繁/ : /暂不可用/);
        recognizer.dispose();
    }
    const recognizer = createCaptchaRecognizer({ fetch: async () => ({ ok: true,
        json: async () => ({ code: 0, captcha_code: 'abcdef' }) }) });
    assert.equal(await recognizer.recognize(image), '');
    let signal;
    const pendingRecognizer = createCaptchaRecognizer({ fetch: async (_, options) => {
        signal = options.signal;
        return new Promise((_, reject) => signal.addEventListener('abort', () => reject(new Error('aborted'))));
    } });
    const pending = pendingRecognizer.recognize(image);
    pendingRecognizer.dispose();
    await assert.rejects(pending, /aborted/);
    assert(signal.aborted);
    recognizer.dispose();
});
