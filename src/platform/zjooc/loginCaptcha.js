import { createCaptchaRecognizer, normalizeCaptcha } from './captchaOcr.js';

export const LOGIN_CAPTCHA_ID = 'zerror-login-captcha';
const INITIALIZED = 'data-zerror-login-captcha-initialized';
const IMAGE = '.login_box .forms.code img[alt="点击刷新"]';
const INPUT = '.login_box .forms.code input[name="captchaCode"]';

export function isZjoocLoginPage(location) {
    return location.protocol === 'https:' && location.hostname === 'background.zjooc.cn'
        && /^\/gxptLogin\/?$/.test(location.pathname);
}

// Recognition only fills the code field. It never clicks the website login.
export function initializeLoginCaptcha({ window: win = window, panel, recognizer = createCaptchaRecognizer() } = {}) {
    if (!isZjoocLoginPage(win.location)) return false;
    const doc = win.document;
    if (win.top !== win || doc.documentElement.hasAttribute(INITIALIZED)) return true;
    doc.documentElement.setAttribute(INITIALIZED, '');
    let image, input;
    let source = '', generation = 0, manualRevision = 0, busy = false;
    let attempted = '', filledValue = '', applying = false, stopped = false, syncTimer;
    const root = doc.createElement('div');
    root.id = LOGIN_CAPTCHA_ID;
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'ze-action-button';
    button.textContent = '识别验证码';
    button.disabled = true;
    button.addEventListener('click', () => { void recognize(true); });
    const status = doc.createElement('span');
    status.setAttribute('role', 'status');
    status.textContent = '等待验证码图片加载';
    root.append(button, status);
    panel?.appendChild(root);
    const tell = text => { status.textContent = text; };
    const usableSource = node => {
        const value = node?.getAttribute('src') || '';
        return /^data:image\/(?:png|jpeg);base64,[a-z\d+/=]+$/i.test(value) && value.length <= 200000 ? value : '';
    };

    async function recognize(manual = false) {
        if (stopped || busy || !image || !input || !source || !image.complete || !image.naturalWidth) return;
        if (!manual && (attempted === source || input.value)) return;
        const current = { image, input, source, generation, revision: manualRevision, value: input.value };
        attempted = source;
        busy = true;
        button.disabled = true;
        button.textContent = '识别中…';
        tell('正在识别验证码…');
        try {
            const code = normalizeCaptcha(await recognizer.recognize(current.image));
            if (stopped || generation !== current.generation || image !== current.image
                || input !== current.input || !input.isConnected || !image.isConnected
                || usableSource(image) !== current.source) return;
            if (manualRevision !== current.revision || input.value !== current.value) {
                tell('已保留你输入的验证码');
                return;
            }
            if (!code) {
                tell('未识别出五位字母或数字，请重试或手动输入');
                return;
            }
            applying = true;
            try {
                Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(input, code);
                input.dispatchEvent(new win.Event('input', { bubbles: true }));
                input.dispatchEvent(new win.Event('change', { bubbles: true }));
                filledValue = code;
            } finally {
                applying = false;
            }
            tell('已填入验证码，请核对后登录');
        } catch (error) {
            if (!stopped && generation === current.generation) {
                tell(error?.message === '识别请求过于频繁，请稍后重试或手动输入'
                    ? error.message : '识别暂不可用，请重试或手动输入');
            }
        } finally {
            busy = false;
            if (!stopped) {
                button.textContent = '重新识别';
                // A new image may have arrived while an old job was running.
                schedule();
            }
        }
    }

    const onInput = () => {
        if (applying) return;
        manualRevision++;
        filledValue = '';
        tell('已保留手动输入');
    };
    const onLoad = () => schedule();
    function schedule() {
        if (stopped) return;
        win.clearTimeout(syncTimer);
        syncTimer = win.setTimeout(sync, 80);
    }
    function sync() {
        if (stopped) return;
        const nextImage = doc.querySelector(IMAGE);
        const nextInput = doc.querySelector(INPUT);
        // Let the site's Vue app finish compiling the raw :src template before
        // inserting any DOM it could copy into its own rendered tree.
        if (nextImage?.hasAttribute(':src') && !usableSource(nextImage)) return;
        if (!nextImage || !nextInput) {
            if (image || input) {
                generation++;
                image?.removeEventListener('load', onLoad);
                input?.removeEventListener('input', onInput);
                image = input = undefined;
                source = attempted = filledValue = '';
            }
            button.disabled = true;
            tell('等待验证码图片加载');
            return;
        }
        if (image !== nextImage || input !== nextInput) {
            generation++;
            image?.removeEventListener('load', onLoad);
            input?.removeEventListener('input', onInput);
            image = nextImage;
            input = nextInput;
            source = attempted = filledValue = '';
            manualRevision = 0;
            image.addEventListener('load', onLoad);
            input.addEventListener('input', onInput);
        }
        const nextSource = usableSource(image);
        if (nextSource !== source) {
            generation++;
            if (filledValue && input.value === filledValue) {
                applying = true;
                try {
                    Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set.call(input, '');
                    input.dispatchEvent(new win.Event('input', { bubbles: true }));
                    input.dispatchEvent(new win.Event('change', { bubbles: true }));
                } finally { applying = false; }
            }
            filledValue = '';
            source = nextSource;
            attempted = '';
            tell('验证码已更新，等待图片就绪');
        }
        if (!source || !image.complete || !image.naturalWidth) {
            button.disabled = true;
            tell('等待验证码图片加载');
            return;
        }
        button.disabled = busy;
        void recognize();
    }

    const observer = new win.MutationObserver(records => {
        if (records.some(record => !root.contains(record.target))) schedule();
    });
    observer.observe(doc.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
    win.addEventListener('pagehide', event => {
        // Keep the observer/worker usable when returning from the back-forward cache.
        if (event.persisted) return;
        stopped = true;
        generation++;
        observer.disconnect();
        win.clearTimeout(syncTimer);
        image?.removeEventListener('load', onLoad);
        input?.removeEventListener('input', onInput);
        recognizer.dispose();
    });
    sync();
    return true;
}
