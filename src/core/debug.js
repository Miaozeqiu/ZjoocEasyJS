import { readSetting } from './storage.js';

export const ZE_DEBUG = readSetting('ze_debug') === 'true';

export function debugLog(...args) {
    if (ZE_DEBUG) console.log(...args);
}
