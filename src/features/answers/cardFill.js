import { questionElements } from './match.js';

const judgementLabels = new Map([['正确', 'YES'], ['错误', 'NO']]);
const blankSelector = 'input:not([type]), input[type="text"], textarea';

export function parseBlankAnswers(rawAnswer) {
    if (typeof rawAnswer !== 'string') return null;

    try {
        // Older records separate blank groups with a pipe outside quoted answers.
        const json = rawAnswer.replace(/"(?:\\.|[^"\\])*"|\|/g, token => token === '|' ? ',' : token);
        const groups = JSON.parse(json);
        if (!Array.isArray(groups)) return null;

        return groups.map(group => (Array.isArray(group) ? group : [group])
            .filter(value => typeof value === 'string' || Number.isFinite(value))
            .map(value => String(value).trim())
            .filter(Boolean));
    } catch {
        return null;
    }
}

export function fillCardBlanks(boxes, answers, isCurrent) {
    if (boxes.length !== answers.length) return false;

    const fields = boxes.map(box => box.querySelectorAll(blankSelector));
    if (fields.some(group => group.length !== 1)) return false;

    let filled = false;
    for (const [index, [field]] of fields.entries()) {
        if (!isCurrent()) break;

        const answer = answers[index][0];
        if (!answer || field.value !== '' || field.matches(':disabled') || field.readOnly
            || (field.maxLength >= 0 && answer.length > field.maxLength)) continue;

        field.value = answer;
        filled = true;
        const Event = field.ownerDocument.defaultView.Event;
        field.dispatchEvent(new Event('input', { bubbles: true }));
        if (isCurrent()) field.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return filled;
}

function choiceInputs(question) {
    const cardOptions = questionElements(question, '.radio_content');
    const optionElements = cardOptions.length ? cardOptions : questionElements(question, '.common_test_option');
    return optionElements.map(option =>
        option.querySelectorAll('input[type="radio"], input[type="checkbox"]')
    );
}

export function cardControlsReady(question, { subject, optionCount, missingOptionText }) {
    if (subject && !subject.rightAnswer) return true;
    if (Number(subject?.subjectType) === 7) {
        const answers = parseBlankAnswers(subject.rightAnswer);
        if (!answers?.length) return true;
        const boxes = questionElements(question, '.blanks_box');
        return boxes.length >= answers.length && boxes.every(box => box.querySelector(blankSelector));
    }
    if (missingOptionText) return false;
    const answer = String(subject?.rightAnswer ?? '').trim().toUpperCase();
    const letters = /^[A-Z](?:\s*,\s*[A-Z])*$/.test(answer) ? answer.split(/\s*,\s*/) : [];
    if (!optionCount && !letters.length && !/^(?:YES|NO|正确|错误)$/.test(answer)) return true;
    const options = choiceInputs(question);
    // Without a list from the bank, at least wait for the last requested letter.
    const minimum = optionCount || Math.max(2, ...letters.map(letter => letter.charCodeAt(0) - 64));
    if (options.length < minimum || options.some(group => group.length !== 1)) return false;
    if (options.some(([control]) => control.checked)) return true;
    return options.every(([control]) => !control.matches(':disabled'));
}

export async function fillCardChoices(question, rawAnswer, isCurrent) {
    const options = choiceInputs(question);
    if (!options.length || options.some(group => group.length !== 1)) return false;

    const controls = options.map(([control]) => control);
    const type = controls[0].type;
    if (controls.some(control => control.type !== type || control.checked)) return false;

    const values = controls.map(control => {
        const value = control.getAttribute('value')?.trim().toUpperCase();
        return judgementLabels.get(value) ?? value;
    });
    const hasLetterValues = values.some(value => /^[A-Z]$/.test(value ?? ''));
    const answers = [...new Set(String(rawAnswer).split(',').map(answer => {
        const value = answer.trim().toUpperCase();
        return judgementLabels.get(value) ?? value;
    }))];
    if (type === 'radio' && answers.length !== 1) return false;

    const selected = answers.map(answer => {
        if (!/^(?:[A-Z]|YES|NO)$/.test(answer)) return undefined;
        const matches = controls.filter((_, index) => values[index] === answer);
        if (matches.length) return matches.length === 1 ? matches[0] : undefined;
        if ((answer === 'YES' || answer === 'NO') && type === 'radio' && controls.length === 2) {
            if (hasLetterValues || values.includes('YES') || values.includes('NO')) return undefined;
            return controls[answer === 'YES' ? 0 : 1];
        }
        if (answer.length === 1 && !hasLetterValues) return controls[answer.charCodeAt(0) - 65];
        return undefined;
    });
    if (selected.some(control => !control || control.matches(':disabled'))) return false;

    let filled = false;
    for (const control of selected) {
        if (!isCurrent() || !control.isConnected || controls.some(input => input.checked && !selected.includes(input))) break;
        if (control.checked || control.matches(':disabled')) continue;
        control.click();
        // Element UI updates its checkbox group before the next selection.
        await new Promise(resolve => setTimeout(resolve, 0));
        filled ||= control.checked;
    }
    return filled;
}
