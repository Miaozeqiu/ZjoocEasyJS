import { createElement, Pencil } from 'lucide';

const DEFAULT_ATTRS = {
    width: 20,
    height: 20,
    'stroke-width': 2,
    'aria-hidden': 'true',
};

export function createIcon(iconNode, attrs = {}) {
    return createElement(iconNode, { ...DEFAULT_ATTRS, ...attrs });
}

export const icons = {
    home: [
        ['path', { fill: 'currentColor', stroke: 'none', d: 'M2 10 10 3Q12 1.2 14 3l8 7q2 2.4-1 2.8h-1v6.1Q20 22 17 22h-3v-6a2 2 0 0 0-4 0v6H7q-3 0-3-3v-6.2H3q-3-.4-1-2.8Z' }],
    ],
    settings: [
        ['path', { fill: 'currentColor', stroke: 'none', 'fill-rule': 'evenodd', d: 'M9.5 2Q12 1 14.5 2l.6 2.5 1.9 1.1 2.5-.6q2 1.7 2.5 4.3L20 11v2l2 1.7q-.5 2.6-2.5 4.3l-2.5-.6-1.9 1.1-.6 2.5q-2.5 1-5 0l-.6-2.5L7 18.4l-2.5.6Q2.5 17.3 2 14.7L4 13v-2L2 9.3Q2.5 6.7 4.5 5l2.5.6 1.9-1.1ZM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0' }],
    ],
    links: [
        ['path', { 'stroke-width': 3.5, d: 'M9 7.5 12.6 4a5.2 5.2 0 0 1 7.4 7.4l-2.1 2.1M15 16.5 11.4 20A5.2 5.2 0 0 1 4 12.6l2.1-2.1M8.5 15.5l7-7' }],
    ],
    pencil: Pencil,
};
