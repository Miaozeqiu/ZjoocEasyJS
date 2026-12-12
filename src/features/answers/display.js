import settings from '../../core/settings.js';
import { runtime } from '../../core/runtime.js';
import { checkRightAnswer, fetchOriginalJson } from './paper.js';
import { displayErrorNotification, displaySuccessNotification } from '../../ui/notifications.js';
import { createIcon, icons } from '../../ui/icons.js';
import { copyText } from '../../ui/copyText.js';
import { fillCardBlanks, fillCardChoices, parseBlankAnswers } from './cardFill.js';
import { runAnswerCard, runAnswerList } from './cardRunner.js';
import { createLinkIcon } from '../../assets/linkIcons.js';
import { createSubjectMatcher, questionElements, questionIdentity } from './match.js';

const answerNoteSelector = '.ze-answer-note, .ze-blank-answer-summary, .ze-tiku-credit.modified';
const examRoute = /\/exam\/do\/([^/]+)\/?$/;
// 作业编号不一定是试卷编号，仅用作业路径判断入口是否可用。
const homeworkRoute = /\/homework\/do\/[^/]+\/?$/;
const examChoiceInput = '.common_test_option input:is([type="radio"], [type="checkbox"]):enabled';
const examBlankInput = '.el-input > input.el-input__inner:is([type="text"], :not([type]))';

let matchCurrentQuestion;
let navigationTimer;
let answerRender = 0;
let autoAnswerRun;

function selectedCardNumber() {
    return document.querySelector('.index_box .show_select')?.textContent.trim();
}

function currentPaperPath() {
    return window.location.pathname;
}

function wholePaperQuestions() {
    return [...document.querySelectorAll('.questiono-item')].filter(question =>
        !question.parentElement?.closest('.questiono-item') && question.checkVisibility?.() !== false);
}

function removeAnswerNotes(scope = document) {
    scope.querySelectorAll(answerNoteSelector).forEach(note => note.remove());
}

function createTikuCredit({ standalone = false } = {}) {
    const credit = document.createElement('div');
    credit.className = 'ze-tiku-credit';
    if (standalone) {
        credit.classList.add('modified');
    }

    const brand = document.createElement('a');
    brand.className = 'ze-tiku-credit-brand';
    brand.href = 'https://tiku.zerror.cc';
    brand.target = '_blank';
    brand.rel = 'noopener noreferrer';
    const icon = createLinkIcon('tiku');
    icon.classList.add('ze-tiku-credit-icon');
    icon.alt = 'ZError题库';
    brand.append(icon, document.createTextNode('ZError题库'));

    credit.append(
        document.createTextNode('答案由 '),
        brand,
        document.createTextNode('提供')
    );
    return credit;
}

function appendTikuCredit(target, standalone = false) {
    if (!target || target.querySelector(':scope > .ze-tiku-credit, .ze-tiku-credit')) {
        return;
    }
    target.appendChild(createTikuCredit({ standalone }));
}

function matchedSubquestions(question, subject, fallbackSelector) {
    if (!Array.isArray(subject.childrenList) || !subject.childrenList.length) return [];

    const childSelector = '.questiono-main';
    const directChildren = [...question.querySelectorAll(childSelector)].filter(child => {
        const parentQuestion = child.parentElement?.closest(childSelector);
        return !parentQuestion || parentQuestion === question || !question.contains(parentQuestion);
    });
    const subquestions = directChildren.length || !fallbackSelector
        ? directChildren
        : [...question.querySelectorAll(fallbackSelector)];
    const matchChild = createSubjectMatcher(subject.childrenList);
    return subquestions.map(element => [element, matchChild(element)]).filter(([, child]) => child);
}

function* matchedQuestions(question, subject, fallbackSelector) {
    if (!subject) return;
    yield [question, subject];
    for (const [childElement, child] of matchedSubquestions(question, subject, fallbackSelector)) {
        yield* matchedQuestions(childElement, child, fallbackSelector);
    }
}

export async function displayRightAnswers() {
        const mode = runtime.answerMode;
        const page = window.location.href;
        const run = autoAnswerRun;
        const isAutoRun = () => autoAnswerRun === run && run?.page === window.location.href;
        if (!mode || (mode === 'fill' && !isAutoRun())) return;
        const card = hasAnswerCard();
        const questions = card ? [] : wholePaperQuestions();
        const examPaperId = card ? undefined : examRoute.exec(currentPaperPath())?.[1];

        const token = settings.token
        if (!token) {
            displayErrorNotification('请先登录', ['登录后可使用答案功能']);
            setAnswerMode(null);
            return;
        }
        let originalJsonCopy = null;
        try {
            originalJsonCopy = JSON.parse(localStorage.getItem('originalJsonCopy'));
        } catch (e) {
            originalJsonCopy = null;
        }
        const titleElement = document.querySelector(examPaperId ? '.common_look_title h6' : 'div.top_title p')
            ?? document.querySelector('h6');
        if (!titleElement) {
            console.error('无法获取试卷标题');
            displayErrorNotification('无法获取试卷标题', ['请进入试卷页面再进行答题']);
            setAnswerMode(null);
            return;
        }
        const title = titleElement.textContent.trim();
        const cachedPaper = originalJsonCopy?.data;
        if (typeof cachedPaper?.paperName === 'string' && cachedPaper.paperName.trim() === title
            && (!examPaperId || String(cachedPaper.id) === examPaperId)) {
            runtime.paperData = originalJsonCopy;
            runtime.cachedPaperSubjectList = cachedPaper.paperSubjectList;
        }

        const paperId = examPaperId ?? runtime.paperData?.data?.id;
        if (paperId == null) {
            console.error('Invalid originalJson structure or missing id');
            displayErrorNotification('无法获取试卷ID', ['不用担心，这可能是因为你刷新了页面，退出后重新进入答题即可']);
            if (mode === 'fill') setAnswerMode(null);
            return;
        }

        if ((examPaperId && String(runtime.paperData?.data?.id) !== examPaperId) || !checkRightAnswer(runtime.paperData)) {
            const fetchedJson = await fetchOriginalJson(paperId);
            if (runtime.answerMode !== mode || window.location.href !== page || (mode === 'fill' && !isAutoRun())) return;
            if (!checkRightAnswer(fetchedJson) || (examPaperId && String(fetchedJson.data.id) !== examPaperId)) {
                displayErrorNotification('很抱歉', ['暂时没有答案']);
                if (mode === 'fill') setAnswerMode(null);
                return;
            }
            runtime.paperData = fetchedJson;
            runtime.cachedPaperSubjectList = fetchedJson.data.paperSubjectList;
            localStorage.setItem('originalJsonCopy', JSON.stringify(runtime.paperData));
        }

        const subjects = examPaperId ? runtime.paperData.data.paperSubjectList : runtime.cachedPaperSubjectList;
        if (!Array.isArray(subjects)) {
            displayErrorNotification('无法获取题目数据', ['退出后重新进入答题即可']);
            if (mode === 'fill') setAnswerMode(null);
            return;
        }

        const matchSubject = createSubjectMatcher(subjects);
        if (mode === 'fill') {
            if (card) bindCardNavigation(document.querySelector('.index_box'));
            const childFallback = card ? 'li' : undefined;
            const fillQuestion = async (question, isCurrent) => {
                const subject = matchSubject(question);
                const applied = await fillMatchedQuestion(question, subject, isCurrent, childFallback);
                if (isCurrent()) {
                    removeAnswerNotes(question);
                    renderMatchedAnswers(question, subject, isCurrent, childFallback);
                }
                return applied;
            };
            const runOptions = {
                isActive: isAutoRun,
                interval: () => settings.autoAnswerInterval * 1000,
                signal: run.controller.signal,
                onProgress(processed, total) {
                    run.progress = { processed, total };
                    syncAnswerButtons();
                }
            };
            const { filled, skipped, blockedAt } = await (card
                ? runAnswerCard(fillQuestion, runOptions)
                : runAnswerList(questions, fillQuestion, runOptions));
            if (!isAutoRun()) return;
            if (!blockedAt) {
                await run.pencilAnimations?.[0].finished.catch(() => {});
                if (!isAutoRun()) return;
            }
            setAnswerMode(null);
            const result = `已填写 ${filled} 题，跳过 ${skipped} 题`;
            if (blockedAt) {
                displayErrorNotification('自动答题已停止', [`无法切换到第 ${blockedAt} 题`, result]);
            } else {
                displaySuccessNotification(card ? '答题卡处理完成' : '试卷处理完成', result);
            }
            return;
        }

        if (questions.length > 0) {
            const matches = questions.map(question => [question, matchSubject(question)]).filter(([, subject]) => subject);
            if (!matches.length) {
                displayErrorNotification('未匹配到题目', ['页面题目与试卷数据无法对应']);
                return;
            }
            removeAnswerNotes();
            for (const [question, subject] of matches) {
                renderMatchedAnswers(question, subject, () => question.isConnected);
            }
        } else {
            matchCurrentQuestion = matchSubject;
            // 如果没有找到 .questiono-item，查询 .index_box 并为 li 元素添加事件监听器
            const indexbox = document.querySelector('.index_box');
            if (!indexbox) {
                displayErrorNotification('未在页面上找到题目', ['请在答题页面中尝试显示答案']);
                return;
            };


            const selectedItem = Array.from(indexbox.querySelectorAll('li')).find(li => li.classList.contains('show_select'));
            if (selectedItem) {
                showAnswerForQuestion(matchCurrentQuestion(document.querySelector('.question_content')));
            }

            bindCardNavigation(indexbox);
        }
        return;
    };

function bindCardNavigation(card) {
    if (!card) return;
    const buttons = [...document.querySelectorAll('button')];
    const navElements = [
        ...card.querySelectorAll('li'),
        buttons.find(button => button.textContent.trim() === '上一题'),
        buttons.find(button => button.textContent.trim() === '下一题')
    ].filter(Boolean);
    navElements.forEach(element => {
        if (runtime.boundAnswerNavElements.has(element)) return;
        runtime.boundAnswerNavElements.add(element);
        element.addEventListener('click', scheduleAnswerForCurrentQuestion, { capture: true });
    });
}

function scheduleAnswerForCurrentQuestion() {
    clearTimeout(navigationTimer);
    const previousQuestion = document.querySelector('.question_content');
    if (runtime.answerMode !== 'show') {
        if (previousQuestion) removeAnswerNotes(previousQuestion);
        return;
    }
    const previousIdentity = JSON.stringify(questionIdentity(previousQuestion));
    const previousNumber = selectedCardNumber();
    const startedAt = Date.now();
    const tick = () => {
        if (runtime.answerMode !== 'show') return;
        const question = document.querySelector('.question_content');
        if (question === previousQuestion && JSON.stringify(questionIdentity(question)) === previousIdentity) {
            if (Date.now() - startedAt < 2000) {
                navigationTimer = setTimeout(tick, 80);
                return;
            }
            if (selectedCardNumber() !== previousNumber) return;
        }
        showAnswerForQuestion(matchCurrentQuestion?.(question));
    };
    navigationTimer = setTimeout(tick, 80);
}

function createAnswerNote(heading, detail) {
    const note = document.createElement('div');
    note.className = 'modified ze-answer-note';
    const header = document.createElement('div');
    header.className = 'ze-answer-note-header';
    const title = document.createElement('strong');
    title.textContent = heading;
    header.append(title);
    if (detail) {
        const caption = document.createElement('span');
        caption.textContent = detail;
        header.append(caption);
    }
    note.append(header);
    return note;
}

function renderAnswerNote(question, rawAnswer) {
    const note = createAnswerNote('正确答案');
    note.classList.add('answer-display');
    const content = document.createElement('div');
    const answer = rawAnswer.trim();
    if (/^(?:[a-z](?:\s*,\s*[a-z])*|yes|no|正确|错误)$/i.test(answer)) {
        content.className = 'ze-answer-note-values';
        const choices = new Set(answer.toUpperCase().split(',').map(value => value.trim()));
        for (const choice of choices) {
            const chip = document.createElement('span');
            chip.className = 'ze-answer-note-chip';
            chip.textContent = choice === 'YES' ? '正确' : choice === 'NO' ? '错误' : choice;
            content.append(chip);
        }
    } else {
        content.className = 'ze-answer-note-content';
        if (/<[^>]*>/.test(answer)) content.innerHTML = answer;
        else content.textContent = rawAnswer;
    }
    note.append(content);
    appendTikuCredit(note);
    question.append(note);
}

function renderBlankHints(question, boxes, answers) {
    const inline = boxes.length === answers.length;
    const summary = inline ? null : document.createElement('div');
    if (summary) {
        summary.className = 'answer-display modified ze-blank-answer-summary';
        const title = document.createElement('strong');
        title.textContent = '正确答案';
        summary.append(title);
    }

    answers.forEach((alternatives, index) => {
        if (!alternatives.length) return;
        const line = createAnswerNote(`第 ${index + 1} 问`, alternatives.length > 1 ? '任选一个' : '');

        const choices = document.createElement('div');
        choices.className = 'ze-answer-note-values';
        for (const answer of alternatives) {
            const suggestion = document.createElement('button');
            suggestion.type = 'button';
            suggestion.className = 'answer ze-answer-note-chip';
            suggestion.textContent = answer;
            suggestion.setAttribute('aria-label', `复制答案 ${answer}`);
            suggestion.addEventListener('click', () => copyText(suggestion));
            choices.append(suggestion);
        }
        line.append(choices);
        const box = boxes[index];
        if (summary) summary.append(line);
        else if (box.matches('.el-input')) box.after(line);
        else box.append(line);
    });

    if (summary) {
        appendTikuCredit(summary);
        question.append(summary);
    } else {
        appendTikuCredit(question, true);
    }
}

function blankAnswerBoxes(question) {
    const cardBoxes = questionElements(question, '.blanks_box');
    if (cardBoxes.length || !question.matches('.questiono-item, .questiono-main')) return cardBoxes;
    return questionElements(question, examBlankInput).map(input => input.parentElement);
}

async function fillMatchedQuestion(question, subject, isCurrent, childFallback) {
    let filled = false;
    for (const [element, record] of matchedQuestions(question, subject, childFallback)) {
        const isCurrentElement = () => element.isConnected && element.checkVisibility?.() !== false && isCurrent();
        if (!record.rightAnswer || !isCurrentElement()) continue;

        let applied;
        if (Number(record.subjectType) === 7) {
            const answers = parseBlankAnswers(record.rightAnswer);
            applied = answers && fillCardBlanks(blankAnswerBoxes(element), answers, isCurrentElement);
        } else {
            applied = await fillCardChoices(element, record.rightAnswer, isCurrentElement);
        }
        if (applied) filled = true;
    }
    return filled;
}

function renderMatchedAnswers(question, subject, isCurrent, childFallback) {
    for (const [element, record] of matchedQuestions(question, subject, childFallback)) {
        if (!element.isConnected || !record.rightAnswer || !isCurrent()) continue;
        if (Number(record.subjectType) === 7) {
            const answers = parseBlankAnswers(record.rightAnswer);
            if (answers) renderBlankHints(element, blankAnswerBoxes(element), answers);
        } else {
            const [area] = record.childrenList?.length ? [] : questionElements(element, '.questiono-main');
            renderAnswerNote(area || element, record.rightAnswer);
        }
    }
}

export function showAnswerForQuestion(subject) {
    const render = ++answerRender;
    removeAnswerNotes();
    const question = document.querySelector('.question_content');
    if (!subject || !question) return;

    const number = selectedCardNumber();
    const page = window.location.href;
    const identity = JSON.stringify(questionIdentity(question));
    const isCurrent = () => runtime.answerMode === 'show' && render === answerRender && question.isConnected
        && window.location.href === page && selectedCardNumber() === number
        && JSON.stringify(questionIdentity(question)) === identity;

    setTimeout(() => renderMatchedAnswers(question, subject, isCurrent, 'li'), 200);
}

function hideRightAnswers() {
        const modifiedElements = document.querySelectorAll(answerNoteSelector);
        modifiedElements.forEach(element => {
            element.style.display = 'none';
        });
    }

export function syncAnswerButtons() {
    const showButton = document.querySelector('.showAnswerButton');
    if (showButton) {
        const showing = runtime.answerMode === 'show';
        const label = showing ? '隐藏答案' : '显示答案';
        if (showButton.textContent !== label) showButton.textContent = label;
        showButton.setAttribute('aria-pressed', String(showing));
    }

    const autoButton = document.querySelector('.autoAnswerButton');
    if (!autoButton) return;

    const active = runtime.answerMode === 'fill';
    autoButton.setAttribute('aria-pressed', String(active));
    if (!active) {
        autoButton.textContent = '自动答题';
        autoButton.removeAttribute('aria-label');
        autoButton.removeAttribute('aria-describedby');
        autoButton.style.removeProperty('--ze-answer-progress');
        return;
    }

    let counter = autoButton.querySelector('.ze-auto-answer-count');
    if (!counter) {
        autoButton.innerHTML = `<span class="ze-auto-answer-pencil-wrap" aria-hidden="true">
                <span class="ze-auto-answer-pencil-mark"></span>
            </span>
            <span>停止自动答题</span><span class="ze-auto-answer-count" id="ze-auto-answer-count" hidden></span>`;
        autoButton.querySelector('.ze-auto-answer-pencil-wrap').prepend(createIcon(icons.pencil, {
            class: 'ze-auto-answer-pencil',
            width: 16,
            height: 16,
            'stroke-width': 1.6,
            focusable: 'false',
        }));
        autoButton.setAttribute('aria-label', '停止自动答题');
        counter = autoButton.querySelector('.ze-auto-answer-count');
    }

    const run = autoAnswerRun;
    const progress = run?.progress;
    if (progress) {
        const { processed, total } = progress;
        const label = `${processed} / ${total} 题`;
        if (counter.textContent === label) return;
        counter.hidden = false;
        counter.textContent = label;
        autoButton.setAttribute('aria-describedby', counter.id);
        autoButton.style.setProperty('--ze-answer-progress', processed / total);
        const pencil = autoButton.querySelector('.ze-auto-answer-pencil');
        if (!processed || !pencil.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

        run.pencilAnimations?.forEach(animation => animation.cancel());
        const mark = autoButton.querySelector('.ze-auto-answer-pencil-mark');
        const timing = { duration: 620, easing: 'ease-out' };
        run.pencilAnimations = [
            pencil.animate([
                { transform: 'translate(-1px, -2px) rotate(-12deg)' },
                { transform: 'translate(0, 1px) rotate(4deg)', offset: 0.28 },
                { transform: 'translate(3px, 0) rotate(-5deg)', offset: 0.72 },
                { transform: 'none' }
            ], timing),
            mark.animate([
                { transform: 'scaleX(0.08) rotate(-5deg)', opacity: 0.35 },
                { transform: 'scaleX(0.08) rotate(-5deg)', offset: 0.28 },
                { transform: 'scaleX(1) rotate(-5deg)', opacity: 1, offset: 0.72 },
                { transform: 'scaleX(0.36) rotate(-5deg)', opacity: 0.65 }
            ], timing)
        ];
    }
}

function setAnswerMode(mode) {
    clearTimeout(navigationTimer);
    answerRender++;
    autoAnswerRun?.controller.abort();
    autoAnswerRun?.pencilAnimations?.forEach(animation => animation.cancel());
    runtime.answerMode = mode;
    autoAnswerRun = mode === 'fill' ? { page: window.location.href, controller: new AbortController() } : undefined;
    syncAnswerButtons();
}

export async function toggleAnswers(mode = 'show') {
    if (mode === 'fill' && runtime.answerMode !== 'fill' && !canAutoAnswer()) return;

    const nextMode = runtime.answerMode === mode ? null : mode;
    setAnswerMode(nextMode);
    if (nextMode === 'show') {
        document.querySelectorAll(answerNoteSelector).forEach(element => {
            element.style.display = '';
        });
    } else {
        hideRightAnswers();
    }
    if (nextMode) await displayRightAnswers();
}

export function hasQuestionPage() {
    return [...document.querySelectorAll('.questiono-item, .question_content, .index_box')]
        .some(question => question.checkVisibility?.() !== false);
}

export function hasAnswerCard() {
    const question = document.querySelector('.question_content');
    return Boolean(question && question.checkVisibility?.() !== false && document.querySelector('.index_box'));
}

export function canAutoAnswer() {
    if (hasAnswerCard()) return true;
    const path = currentPaperPath();
    if (!examRoute.test(path) && !homeworkRoute.test(path)) return false;
    return wholePaperQuestions().some(question =>
        question.querySelector(`${examChoiceInput}, ${examBlankInput}:enabled:not([readonly])`));
}

export async function refreshAnswersForNewPage() {
        if (runtime.answerMode === 'fill') {
            if (autoAnswerRun?.page !== window.location.href) setAnswerMode(null);
            return;
        }
        if (!runtime.answerMode) return;
        removeAnswerNotes();
        const startedAt = Date.now();
        while (Date.now() - startedAt < 2000) {
            if (!runtime.answerMode) return;
            if (hasQuestionPage()) break;
            await new Promise(r => setTimeout(r, 100));
        }
        if (!runtime.answerMode || !hasQuestionPage()) return;
        await displayRightAnswers();
    }
