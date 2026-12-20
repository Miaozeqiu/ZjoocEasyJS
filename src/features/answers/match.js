const questionContainers = '.questiono-item, .questiono-main, .question_content';
const titleSelector = '.question_title, .questiono-header h6, h6';
const optionSelector = '.common_test_option, .radio_content';
const materialStemSelector = ':scope > .pb15 > .processing_img';

export function questionElements(question, selector) {
    const containerSelector = question.matches('li') ? `${questionContainers}, li` : questionContainers;
    const inAnswerCard = Boolean(question.closest('.question_content'));
    return [...question.querySelectorAll(selector)].filter(element => {
        let owner = element.parentElement?.closest(containerSelector);
        // Both layouts use wrappers for answer areas. Wrappers with their own stem belong to a subquestion.
        while (owner && owner !== question && question.contains(owner)) {
            if (owner.hasAttribute('data-subject-id') || owner.hasAttribute('data-question-id')) break;
            const cardArea = inAnswerCard && owner.matches('.question_content') && !owner.querySelector(titleSelector);
            const examArea = owner.matches('.questiono-main') && !owner.querySelector(materialStemSelector)
                && !owner.querySelector(':scope > .questiono-header h6, :scope > .question_title, :scope > h6');
            if (!cardArea && !examArea) break;
            owner = owner.parentElement?.closest(containerSelector);
        }
        return !owner || owner === question || !question.contains(owner);
    });
}

function contentKey(element, stripOptionLabel = false) {
    if (element.querySelector('.modified')) {
        element = element.cloneNode(true);
        element.querySelectorAll('.modified').forEach(node => node.remove());
    }
    const text = element.textContent.replace(/[\s\u200b]+/g, '');
    const content = stripOptionLabel ? text.replace(/^[A-Z][.．、)]/, '') : text;
    const images = [...element.querySelectorAll('img')].map(image =>
        image.getAttribute('data-src') || image.getAttribute('src') || ''
    );
    return content || images.some(Boolean) ? JSON.stringify([content, images]) : '';
}

function htmlContentKey(html) {
    const template = document.createElement('template');
    template.innerHTML = String(html ?? '');
    return contentKey(template.content);
}

function pageOptions(question) {
    return questionElements(question, optionSelector).map(option => {
        const content = option.querySelector('.processing_img');
        return contentKey(content || option, !content);
    });
}

function subjectOptions(subject) {
    if (!Array.isArray(subject.subjectOptions)) return [];
    return subject.subjectOptions
        .filter(option => Number(option?.delFlag ?? 0) === 0)
        .map(option => htmlContentKey(option?.optionContent));
}

function optionKey(options) {
    return options.length && options.every(Boolean) ? JSON.stringify(options) : '';
}

export function questionIdentity(question) {
    if (!question) return null;
    const [title] = questionElements(question, titleSelector);
    // Whole-page exams put attachments next to the stem and number material subquestions separately.
    const stem = title?.querySelector(':scope > .processing_img') ?? title
        ?? (question.matches('.questiono-main') ? question.querySelector(materialStemSelector) : null);
    const id = question.getAttribute('data-subject-id') || question.getAttribute('data-question-id') || '';
    return { id, title: stem ? contentKey(stem) : '', options: optionKey(pageOptions(question)) };
}

export function createSubjectLookup(subjects) {
    const records = subjects.filter(Boolean).map(subject => {
        const options = subjectOptions(subject);
        return {
            subject,
            id: String(subject.id ?? ''),
            title: htmlContentKey(subject.subjectName),
            options: optionKey(options),
            optionCount: options.length
        };
    });

    return question => {
        const identity = questionIdentity(question);
        if (!identity) return {};
        const byId = identity.id ? records.filter(record => record.id === identity.id) : [];
        const candidates = byId.length ? byId : records.filter(record =>
            identity.title && record.title === identity.title && (!identity.id || !record.id)
        );
        if (!candidates.length) return {};
        const ambiguous = candidates.length > 1 && (!identity.options || candidates.some(record => !record.options));
        const matches = candidates.filter(record =>
            !identity.options || !record.options || identity.options === record.options
        );
        // The title may already match while only part of the choice list is mounted.
        // Never use a partial match as the answer.
        const match = !ambiguous && matches.length === 1 ? matches[0] : undefined;
        return {
            subject: match?.subject,
            optionCount: match?.optionCount ?? Math.min(...candidates.map(record => record.optionCount)),
            missingOptionText: !identity.options && candidates.every(record => record.options)
        };
    };
}

export function createSubjectMatcher(subjects) {
    const lookup = createSubjectLookup(subjects);
    return question => lookup(question).subject;
}
