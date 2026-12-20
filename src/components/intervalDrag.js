import settings from '../core/settings.js';

// 拖动只预览，松开才写入，避免中途经过的数值影响正在进行的答题。
export function enableIntervalDrag(input) {
    const pixelsPerStep = 12;
    let drag = null;
    input.title = '左右拖动调整间隔，单击输入秒数';

    input.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'mouse' || event.button !== 0 || drag || !input.setPointerCapture) return;
        input.setPointerCapture(event.pointerId);
        event.preventDefault(); // 拖动时不选中文字。
        drag = { id: event.pointerId, x: event.clientX, start: settings.autoAnswerInterval, moved: false };
    });

    function preview(event) {
        const dx = event.clientX - drag.x;
        const steps = Math.sign(dx) * Math.round(Math.abs(dx) / pixelsPerStep);
        if (!steps && !drag.moved) return;
        drag.moved = true;
        input.value = Math.max(0, drag.start + steps);
    }

    input.addEventListener('pointermove', event => {
        if (drag?.id === event.pointerId) preview(event);
    });
    input.addEventListener('pointerup', event => {
        if (drag?.id !== event.pointerId) return;
        preview(event);
        const { moved } = drag;
        drag = null;
        if (moved) {
            settings.autoAnswerInterval = input.valueAsNumber;
        } else {
            input.focus({ preventScroll: true });
            input.select();
        }
    });

    function cancel(event) {
        if (drag?.id !== event.pointerId) return;
        if (drag.moved) input.value = drag.start;
        drag = null;
    }
    input.addEventListener('pointercancel', cancel);
    input.addEventListener('lostpointercapture', cancel);
}
