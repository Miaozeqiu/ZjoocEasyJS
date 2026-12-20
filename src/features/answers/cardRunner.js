import { questionIdentity } from './match.js';

const CHECK_INTERVAL = 80;
const NAVIGATION_TIMEOUT = 5000;
const MIN_INTERVAL = 180;
const MAX_TIMEOUT = 2147483647;

function wait(ms, signal) {
    return new Promise(resolve => {
        if (signal?.aborted) return resolve();
        const timeout = setTimeout(finish, ms);
        function finish() {
            clearTimeout(timeout);
            signal?.removeEventListener('abort', finish);
            resolve();
        }
        signal?.addEventListener('abort', finish, { once: true });
    });
}

function waitBetweenQuestions(interval, signal) {
    return wait(Math.min(MAX_TIMEOUT, Math.max(MIN_INTERVAL, interval())), signal);
}

function cardItems() {
    return [...document.querySelectorAll('.index_box li')].filter(item => /^\d+$/.test(item.textContent.trim()));
}

function currentQuestion() {
    const number = document.querySelector('.index_box li.show_select')?.textContent.trim();
    const question = document.querySelector('.question_content');
    const identity = questionIdentity(question);
    if (!number || (!identity?.title && !identity?.id)) return null;

    const control = question.querySelector('input, textarea, [contenteditable]');
    return { number, question, identity: JSON.stringify(identity), control };
}

function sameContent(first, second) {
    return first.question === second?.question && first.identity === second.identity && first.control === second.control;
}

function readyToFill(current, options) {
    return options.isReady ? options.isReady(current.question) : Boolean(current.control);
}

async function waitForQuestion(number, previous, options) {
    const { isActive, signal } = options;
    const deadline = Date.now() + NAVIGATION_TIMEOUT;
    let ready;
    while (isActive() && Date.now() < deadline) {
        const current = currentQuestion();
        if (current?.number === number && (!previous || !sameContent(previous, current))
            && readyToFill(current, options)) {
            if (ready && sameContent(ready, current)) return current;
            ready = current;
        } else {
            ready = undefined;
        }
        await wait(CHECK_INTERVAL, signal);
    }
    return null;
}

async function nextControl(isActive, signal) {
    const deadline = Date.now() + NAVIGATION_TIMEOUT;
    while (isActive() && Date.now() < deadline) {
        const button = [...document.querySelectorAll('.question_btn button[type="button"]')]
            .find(element => element.textContent.trim() === '下一题');
        if (!button || (!button.matches(':disabled, [aria-disabled="true"]') && button.checkVisibility?.() !== false)) {
            return button;
        }
        await wait(CHECK_INTERVAL, signal);
    }
    return null;
}

export async function runAnswerCard(fillQuestion, options) {
    const { isActive, interval, signal, onProgress } = options;
    const numbers = cardItems().map(item => item.textContent.trim());
    let current = currentQuestion();
    let filled = 0;
    let skipped = 0;
    const initialNumber = current?.number ?? document.querySelector('.index_box li.show_select')?.textContent.trim();
    if (!numbers.includes(initialNumber) || new Set(numbers).size !== numbers.length) {
        return { filled, skipped, blockedAt: numbers[0] ?? '?' };
    }
    onProgress(0, numbers.length);

    for (const [index, number] of numbers.entries()) {
        if (!isActive()) break;
        let previous;
        if ((current?.number ?? initialNumber) !== number) {
            const next = index > 0 && current.number === numbers[index - 1] ? await nextControl(isActive, signal) : undefined;
            if (!isActive()) break;
            if (next === null || (current && currentQuestion()?.number !== current.number)) return { filled, skipped, blockedAt: number };

            const target = next ?? cardItems().find(item => item.textContent.trim() === number);
            if (!target) return { filled, skipped, blockedAt: number };
            previous = current;
            target.click();
        }
        if (previous || !current || !readyToFill(current, options)) {
            current = await waitForQuestion(number, previous, options);
            if (!isActive()) break;
            if (!current) return { filled, skipped, blockedAt: number };
        }

        const expected = current;
        const isCurrent = () => {
            const live = currentQuestion();
            return isActive() && live?.number === expected.number && sameContent(expected, live);
        };
        if (await fillQuestion(current.question, isCurrent)) filled++;
        else skipped++;

        if (isActive()) onProgress(filled + skipped, numbers.length);
        if (index < numbers.length - 1 && isActive()) {
            await waitBetweenQuestions(interval, signal);
        }
    }
    return { filled, skipped };
}

export async function runAnswerList(questions, fillQuestion, { isActive, interval, signal, onProgress }) {
    const identities = questions.map(question => JSON.stringify(questionIdentity(question)));
    let filled = 0;
    let skipped = 0;
    onProgress(0, questions.length);

    for (const [index, question] of questions.entries()) {
        if (!isActive()) break;
        const isCurrent = () => isActive() && question.isConnected && question.checkVisibility?.() !== false
            && JSON.stringify(questionIdentity(question)) === identities[index];
        let applied = false;
        if (isCurrent()) {
            const reducedMotion = question.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            question.scrollIntoView?.({
                behavior: reducedMotion ? 'instant' : 'smooth',
                block: 'start',
                inline: 'nearest'
            });
            applied = await fillQuestion(question, isCurrent);
        }
        if (applied) filled++;
        else skipped++;

        if (isActive()) onProgress(filled + skipped, questions.length);
        if (index < questions.length - 1 && isActive()) await waitBetweenQuestions(interval, signal);
    }
    return { filled, skipped };
}
