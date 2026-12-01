export const CAPTCHA_ENDPOINT = 'https://app.zaizhexue.top/recognize_captcha';

export function normalizeCaptcha(text) {
    const code = String(text || '').replace(/\s/g, '');
    return /^[a-z\d]{5}$/i.test(code) ? code : '';
}

export function createCaptchaRecognizer({ endpoint = CAPTCHA_ENDPOINT, fetch: send = globalThis.fetch } = {}) {
    let disposed = false;
    const controllers = new Set();
    return {
        async recognize(image) {
            if (disposed) throw new Error('识别已停止');
            const source = image.getAttribute('src') || '';
            if (!image.complete || !image.naturalWidth || !image.naturalHeight
                || image.naturalWidth > 512 || image.naturalHeight > 256
                || source.length > 128032 || !/^data:image\/(?:png|jpeg);base64,[a-z\d+/=]+$/i.test(source)) {
                throw new Error('验证码图片尚未就绪，请稍后重试');
            }
            const controller = new AbortController();
            controllers.add(controller);
            const timer = setTimeout(() => controller.abort(), 15000);
            try {
                const response = await send(endpoint, {
                    method: 'POST',
                    credentials: 'omit',
                    referrerPolicy: 'no-referrer',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image_base64: source.slice(source.indexOf(',') + 1) }),
                    signal: controller.signal,
                });
                if (disposed) throw new Error('识别已停止');
                const result = await response.json();
                if (!response.ok || result.code !== 0) {
                    if (response.status === 429) throw new Error('识别请求过于频繁，请稍后重试或手动输入');
                    throw new Error('识别服务暂不可用，请重试或手动输入');
                }
                return normalizeCaptcha(result.captcha_code);
            } finally {
                clearTimeout(timer);
                controllers.delete(controller);
            }
        },
        dispose() {
            disposed = true;
            for (const controller of controllers) controller.abort();
            controllers.clear();
        },
    };
}
