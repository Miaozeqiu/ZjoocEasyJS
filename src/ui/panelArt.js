function drawing(name, viewBox, body) {
    return `<svg class="ze-${name}" aria-hidden="true" viewBox="${viewBox}" fill="none"
        stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

export const linkArrow = drawing('link-arrow', '0 0 20 20', `
    <path d="M3 16Q10 11 16 4M7 4.5 16.5 4 16 13"/>`);

export const settingsArt = {
    bolt: drawing('setting-icon', '0 0 24 24', `
        <path fill="#ffda82" d="M15 2Q9 7 4 14l7-.4-2 8Q16 16 20 9l-7 1Z"/>`),
    timer: drawing('setting-icon', '0 0 24 24', `
        <path d="M10 2h5m-3 0v4m6 2 2-3"/>
        <path fill="var(--ze-green-soft)" d="M20.5 14c0 10-16 12-17 1C2 4 20 2 20.5 14Z"/>
        <path d="M12 9v5l4 1"/>`),
    help: drawing('setting-help-icon', '0 0 20 20', `
        <path fill="var(--ze-paper)" d="M18 10q0 8-8 8C-.5 18-1 2.5 10 2q8 0 8 8Z"/>
        <path d="M7.6 7.6C8 4 15 5.8 11.6 9L10 11m0 3h.1"/>`),
    keyboard: drawing('keyboard', '0 0 26 20', `
        <path fill="var(--ze-paper)" d="M2 6Q2 3 5 3l16-.6q3 0 3 3l-.4 9q0 2-2 2L5 17q-3 0-3-2Z"/>
        <path d="m6 7h.1m4-.2h.2m4.3 0h.1m4.4-.1h.1M6 10.4h.2m4-.1h.2m4.3-.2h.1m4.4 0h.1M9 14l8-.4"/>`),
};
