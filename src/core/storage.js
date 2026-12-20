// 隐私设置可能让 localStorage 的访问本身抛错；写入失败时只在当前页保留设置。
const pending = new Map();

export function readSetting(key) {
    if (pending.has(key)) return pending.get(key);
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

export function writeSetting(key, value) {
    const stored = value === null ? null : String(value);
    try {
        if (stored === null) localStorage.removeItem(key);
        else localStorage.setItem(key, stored);
        pending.delete(key);
    } catch {
        pending.set(key, stored);
    }
}
