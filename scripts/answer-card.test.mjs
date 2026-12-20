import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { JSDOM } from 'jsdom';

import { fillCardBlanks, fillCardChoices, parseBlankAnswers } from '../src/features/answers/cardFill.js';
import { canAutoAnswer, refreshAnswersForNewPage, syncAnswerButtons, toggleAnswers } from '../src/features/answers/display.js';
import { questionElements } from '../src/features/answers/match.js';
import settings from '../src/core/settings.js';
import { runtime } from '../src/core/runtime.js';

const originalPath = '/ucenter/student/course/study/course/singleQuestion/do/paper';

function makeDocument(t, html, path = originalPath) {
    const dom = new JSDOM(html, { url: `https://www.zjooc.cn${path}` });
    t.after(() => dom.window.close());
    return dom.window.document;
}

function makeCard(t, initialQuestion = 0) {
    const document = makeDocument(t, `<div class="top_title"><p>答题卡样例</p></div>
        <form><div class="question_content"></div><ul class="index_box"><li>1</li><li>2</li><li>3</li><li>4</li></ul>
        <div class="question_btn"><button type="button">下一题</button></div>
        <button type="submit">交卷</button></form>
        <button type="button" class="showAnswerButton"></button><button type="button" class="autoAnswerButton"></button>`);
    const { defaultView: window } = document;
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: window.localStorage });
    globalThis.window = window;
    globalThis.document = document;
    settings.token = 'fixture';
    settings.autoAnswerInterval = 1;
    const subjects = [
        { id: 'one', subjectName: '第一题', subjectType: 7, rightAnswer: '[["样例答案","备选答案"]]' },
        { id: 'two', subjectName: '第二题', subjectType: 1, rightAnswer: 'B' },
        { id: 'three', subjectName: '没有题库答案的题目' },
        { id: 'four', subjectName: '第四题', subjectType: 7, rightAnswer: '[["第四题答案"]]' },
    ];
    const available = subjects.filter(subject => subject.rightAnswer);
    runtime.paperData = { data: { id: 'paper', paperName: '答题卡样例', paperSubjectList: available } };
    runtime.cachedPaperSubjectList = available;
    const question = document.querySelector('.question_content');
    const items = [...document.querySelectorAll('.index_box li')];
    const visited = [];
    const saved = new Map();
    let active = initialQuestion;
    let submissions = 0;
    let nextClicks = 0;
    document.querySelector('form').addEventListener('submit', event => { event.preventDefault(); submissions++; });
    function render(index) {
        visited.push(index);
        const controls = index !== 1
            ? '<div class="blanks_box"><input type="text" class="el-input__inner"></div>'
            : ['A', 'B'].map(value => `<div class="radio_content"><label><input type="radio" name="choice" value="${value}">${value}</label></div>`).join('');
        question.innerHTML = `<div><div class="question_title">${subjects[index].subjectName}</div>
            <div class="question_content">${controls}</div></div>`;
    }
    function select(index) {
        const input = question.querySelector('input:checked') || question.querySelector('input[type="text"]');
        saved.set(active, input?.value ?? '');
        active = index;
        items.forEach((item, number) => item.classList.toggle('show_select', index === number));
        setTimeout(() => render(index), 120);
    }
    items.forEach((item, index) => item.addEventListener('click', () => select(index)));
    const next = document.querySelector('.question_btn button');
    next.addEventListener('click', () => { nextClicks++; if (active < items.length - 1) select(active + 1); });
    items[active].classList.add('show_select');
    render(active);
    syncAnswerButtons();
    return { document, window, question, visited, saved, nextClicks: () => nextClicks, submissions: () => submissions };
}

test('显示答案只展示，自动答题逐题填写、切题、跳过并停在末题', async t => {
    const { document, question, visited, saved, nextClicks, submissions } = makeCard(t);
    // Fill-in records can contain alternatives but don't render radio options.
    runtime.cachedPaperSubjectList[0].subjectOptions = [{ optionContent: '备选答案' }];
    const input = question.querySelector('input');
    const events = [];
    for (const name of ['input', 'change']) input.addEventListener(name, () => events.push(name));
    assert.equal(document.querySelector('.showAnswerButton').textContent, '显示答案');
    assert.equal(document.querySelector('.autoAnswerButton').textContent, '自动答题');

    await toggleAnswers();
    await wait(370);
    assert.deepEqual([...question.querySelectorAll('.answer')].map(answer => answer.textContent), ['样例答案', '备选答案']);
    assert.equal(input.value, '');
    assert.deepEqual(events, []);
    assert.equal(nextClicks(), 0);

    const running = toggleAnswers('fill');
    assert.equal(document.querySelector('.showAnswerButton').textContent, '显示答案');
    const autoButton = document.querySelector('.autoAnswerButton');
    assert.equal(autoButton.getAttribute('aria-label'), '停止自动答题');
    assert.ok(autoButton.querySelector('.ze-auto-answer-bolt[aria-hidden="true"]'));
    assert.ok(autoButton.querySelector('.ze-auto-answer-track[aria-hidden="true"]'));
    await wait(200);
    assert.equal(nextClicks(), 0);
    assert.equal(autoButton.querySelector('.ze-auto-answer-count').textContent, '1 / 4 题');
    assert.equal(autoButton.style.getPropertyValue('--ze-answer-progress'), '0.25');
    assert.equal(input.value, '样例答案');
    assert.deepEqual([...question.querySelectorAll('.answer')].map(answer => answer.textContent), ['样例答案', '备选答案']);
    await running;
    assert.deepEqual(events, ['input', 'change']);
    assert.deepEqual(visited, [0, 1, 2, 3]);
    assert.deepEqual([...saved.values()], ['样例答案', 'B', '']);
    assert.equal(question.querySelector('input').value, '第四题答案');
    assert.equal(autoButton.textContent, '自动答题');
    assert.equal(autoButton.querySelector('.ze-auto-answer-bolt'), null);
    assert.equal(autoButton.style.getPropertyValue('--ze-answer-progress'), '');
    assert.equal(question.querySelector('.answer')?.textContent, '第四题答案');
    assert.match(document.querySelector('#ze-notifications').textContent, /已填写 3 题，跳过 1 题/);
    assert.equal(nextClicks(), 3);
    assert.equal(submissions(), 0);
});

test('切到第六题后等待分批出现的选项，完整加载后只选择一次', async t => {
    const { document, question, saved, submissions } = makeCard(t);
    settings.autoAnswerInterval = 0;
    const items = document.querySelectorAll('.index_box li');
    items.forEach((item, index) => { item.textContent = String(index + 5); });
    const choices = ['甲', '乙', '丙', '丁'];
    const record = runtime.cachedPaperSubjectList[1];
    record.subjectOptions = choices.map(optionContent => ({ optionContent }));
    const clicks = [];
    question.addEventListener('click', event => {
        if (event.target.type === 'radio') clicks.push([event.target.value, question.querySelectorAll('input').length]);
    });
    const observer = new document.defaultView.MutationObserver(() => {
        if (question.querySelector('.question_title')?.textContent !== record.subjectName) return;
        observer.disconnect();
        const area = question.querySelector('.question_content');
        area.replaceChildren();
        const append = index => {
            const value = 'ABCD'[index];
            area.insertAdjacentHTML('beforeend', `<div class="radio_content"><label class="el-radio">
                <input type="radio" name="choice" value="${value}">${value}</label>
                <div><i>.</i><p>${choices[index]}</p></div></div>`);
        };
        setTimeout(() => { append(0); append(1); }, 320);
        setTimeout(() => { append(2); append(3); }, 560);
    });
    observer.observe(question, { childList: true });
    t.after(() => observer.disconnect());
    await toggleAnswers('fill');
    assert.deepEqual(clicks, [['B', 4]]);
    assert.equal(saved.get(1), 'B');
    assert.equal(submissions(), 0);
});

test('第一题的输入框延迟出现时可以立即停止，不会在停止后补填', async t => {
    const { document, question, nextClicks, submissions } = makeCard(t);
    const input = question.querySelector('input');
    const box = input.parentElement;
    input.remove();
    const running = toggleAnswers('fill');
    await wait(200);
    assert.equal(document.querySelector('.ze-auto-answer-count').textContent, '0 / 4 题');
    await toggleAnswers('fill');
    await running;
    box.append(input);
    assert.equal(input.value, '');
    assert.equal(nextClicks(), 0);
    assert.equal(submissions(), 0);
});

test('输入框未加载时停在原题并报告题号，不计为已处理', { timeout: 7500 }, async t => {
    const { document, question, nextClicks, submissions } = makeCard(t);
    question.querySelector('input').remove();
    await toggleAnswers('fill');
    const message = document.querySelector('[role="alert"]').textContent;
    assert.match(message, /第 1 题未加载完整/);
    assert.match(message, /已填写 0 题，跳过 0 题/);
    assert.equal(nextClicks(), 0);
    assert.equal(submissions(), 0);
    assert.equal(runtime.answerMode, null);
});

test('处理一题闪电只弹一次，停止时清理动画，减少动态效果时仅更新进度', async t => {
    const { document, window } = makeCard(t);
    let animations = 0;
    let cancellations = 0;
    window.HTMLElement.prototype.animate = function () {
        assert.ok(this.classList.contains('ze-auto-answer-bolt'));
        animations++;
        return { cancel() { cancellations++; } };
    };
    for (const reduced of [false, true]) {
        window.matchMedia = () => ({ matches: reduced });
        const running = toggleAnswers('fill');
        await wait(50);
        syncAnswerButtons();
        assert.equal(animations, 1);
        assert.equal(document.querySelector('.ze-auto-answer-count').textContent, '1 / 4 题');
        await toggleAnswers('fill');
        await running;
        assert.equal(cancellations, 1);
    }
});

test('答题卡与整页试卷使用同样的选择题答案便签', async t => {
    const { document, question } = makeCard(t, 1);
    const readChips = container => [...container.querySelectorAll('.ze-answer-note .ze-answer-note-chip')]
        .map(chip => chip.textContent);

    await toggleAnswers();
    await wait(250);
    assert.equal(question.querySelector('.ze-answer-note-header').textContent, '正确答案');
    assert.deepEqual(readChips(question), ['B']);
    assert.equal(question.querySelector('input:checked'), null);
    await toggleAnswers();
    assert.equal(question.querySelector('.ze-answer-note').style.display, 'none');

    document.querySelector('.index_box').remove();
    const records = [
        { subjectName: '多选题', rightAnswer: 'a, C, a' },
        { subjectName: '判断题', rightAnswer: 'yes' },
        { subjectName: '简答题', rightAnswer: '<p>带格式的答案</p>' },
    ];
    localStorage.setItem('originalJsonCopy', JSON.stringify({
        data: { ...runtime.paperData.data, paperSubjectList: records },
    }));
    question.outerHTML = records.map(({ subjectName }) =>
        `<div class="questiono-item"><div class="question_title">${subjectName}</div></div>`
    ).join('');

    await toggleAnswers();
    const [multiple, judgement, written] = document.querySelectorAll('.questiono-item');
    assert.deepEqual(readChips(multiple), ['A', 'C']);
    assert.deepEqual(readChips(judgement), ['正确']);
    assert.equal(written.querySelector('.ze-answer-note-content p').textContent, '带格式的答案');
    assert.equal(document.querySelectorAll('.ze-answer-note .ze-tiku-credit').length, 3);
    await toggleAnswers();
});

function makeWholePaper(t, kind = 'exam') {
    const title = text => `<div class="el-col questiono-header"><b class="fl">1.</b>
        <div class="fl"><h6><span class="processing_img">${text}</span> <a>下载附件</a></h6></div></div>`;
    const options = (name, type, values) => values.map(([value, text]) =>
        `<div class="common_test_option"><label class="el-${type}"><input type="${type}" name="${name}" value="${value}">
            <span class="processing_img">${text}</span></label></div>`).join('');
    const item = (id, stem, body) => `<div id="${id}" class="questiono-item el-col">${title(stem)}
        <div class="el-col">${body}</div></div>`;
    const area = content => `<div class="questiono-main questiono-student">${content}</div>`;
    const id = `${kind}-fixture`;
    const path = `/ucenter/student/course/study/course/${kind}/do/${id}`;
    const document = makeDocument(t, `<div class="common_look_title"><h6>本地整页试卷</h6></div>
        <form class="common-question">
            ${item('single', '单选题干', area(options('single', 'radio', [['A', '第一项'], ['B', '第二项']])))}
            ${item('multi', '多选题干', area(options('multi', 'checkbox', [['A', '甲'], ['B', '乙'], ['C', '丙']])))}
            ${item('material', '材料题干', area(`<div class="pl15 pr15 pb15"><span>1.</span>
                <span class="processing_img">判断子题</span></div>${options('judge', 'radio', [['no', '错误'], ['yes', '正确']])}`))}
            ${item('blank', '填空题干', `<div class="el-row"><div class="el-col"><p>第1问</p>
                <div class="el-input"><input class="el-input__inner" type="text"></div></div></div>
                <div class="el-row"><div class="el-col"><p>第2问</p>
                <div class="el-input"><input class="el-input__inner" type="text" value="已手填"></div></div></div>`)}
            ${item('manual', '已作答题干', area(options('manual', 'radio', [['A', '甲'], ['B', '乙']])))}
            <button type="submit">交卷</button>
        </form>
        <div class="modified" id="platform-marker">平台标记</div>
        <button class="showAnswerButton"></button><button class="autoAnswerButton"></button>`, path);
    const { defaultView: window } = document;
    globalThis.document = document;
    globalThis.window = window;
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: window.localStorage });
    settings.token = 'fixture';
    settings.autoAnswerInterval = 1;
    const paper = { data: { id, paperName: '本地整页试卷', paperSubjectList: [
        { subjectName: '单选题干', subjectType: 1, rightAnswer: 'B',
            subjectOptions: [{ optionContent: '第一项' }, { optionContent: '第二项' }] },
        { subjectName: '多选题干', subjectType: 2, rightAnswer: 'A,C' },
        { subjectName: '材料题干', childrenList: [{ subjectName: '判断子题', subjectType: 3, rightAnswer: 'yes' }] },
        { subjectName: '填空题干', subjectType: 7, rightAnswer: '[["填空答案","备选"],["第二空"]]' },
        { subjectName: '已作答题干', subjectType: 1, rightAnswer: 'A' },
    ] } };
    window.localStorage.setItem('originalJsonCopy', JSON.stringify(paper));
    document.querySelector('#manual input[value="B"]').checked = true;
    const scrolls = [];
    document.querySelectorAll('.questiono-item').forEach(question => {
        question.scrollIntoView = options => scrolls.push({ question: question.id, ...options });
    });
    let submissions = 0;
    document.querySelector('form').addEventListener('submit', event => { event.preventDefault(); submissions++; });
    const checked = id => [...document.querySelectorAll(`#${id} input:checked`)].map(input => input.value);
    return { document, window, paper, checked, scrolls, submissions: () => submissions };
}

test('整页试卷便签插在选项和填空输入框之后，显示答案不改变作答', async t => {
    const { document, checked, scrolls } = makeWholePaper(t);
    assert.equal(canAutoAnswer(), true);
    await toggleAnswers();
    const singleNote = document.querySelector('#single .questiono-main > .common_test_option + .ze-answer-note');
    assert.equal(singleNote.querySelector('.ze-answer-note-chip').textContent, 'B');
    assert.equal(document.querySelector('#material .questiono-main > .ze-answer-note .ze-answer-note-chip').textContent, '正确');
    const blankNotes = [...document.querySelectorAll('#blank .el-input + .ze-answer-note')];
    assert.equal(blankNotes.length, 2);
    assert.equal(blankNotes[0].querySelector('.ze-answer-note-chip').textContent, '填空答案');
    assert.equal(document.querySelector('.el-input .ze-answer-note, .questiono-header .ze-answer-note'), null);
    assert.deepEqual(checked('single'), []);
    assert.deepEqual(checked('material'), []);
    assert.deepEqual(checked('manual'), ['B']);
    assert.deepEqual(scrolls, []);
    await toggleAnswers();
    assert.equal(document.querySelector('#platform-marker').style.display, '');
});

test('整页自动答题按题序滚动和填写、显示进度，并保留手填答案', async t => {
    const { document, checked, scrolls, submissions } = makeWholePaper(t);
    const running = toggleAnswers('fill');
    await wait(40);
    const firstStep = {
        progress: document.querySelector('.ze-auto-answer-count')?.textContent,
        single: checked('single'),
        multi: checked('multi'),
    };
    await running;
    assert.deepEqual(firstStep, { progress: '1 / 5 题', single: ['B'], multi: [] });
    assert.deepEqual(scrolls.map(({ question }) => question), ['single', 'multi', 'material', 'blank', 'manual']);
    assert.ok(scrolls.every(({ behavior, block }) => behavior === 'smooth' && block === 'start'));
    assert.deepEqual(checked('multi'), ['A', 'C']);
    assert.deepEqual(checked('material'), ['yes']);
    assert.deepEqual([...document.querySelectorAll('#blank input')].map(input => input.value), ['填空答案', '已手填']);
    assert.deepEqual(checked('manual'), ['B']);
    assert.equal(document.querySelectorAll('#material .ze-answer-note').length, 1);
    assert.match(document.querySelector('#ze-notifications').textContent, /已填写 4 题，跳过 1 题/);
    assert.equal(submissions(), 0);
});

test('整页自动答题在等待期间可停止，试卷只读时隐藏入口', { timeout: 2000 }, async t => {
    const { document, window, checked, scrolls } = makeWholePaper(t);
    window.matchMedia = query => ({ matches: query === '(prefers-reduced-motion: reduce)' });
    settings.autoAnswerInterval = 60;
    const running = toggleAnswers('fill');
    await wait(35);
    await toggleAnswers('fill');
    await running;
    assert.deepEqual(checked('single'), ['B']);
    assert.deepEqual(checked('multi'), []);
    assert.deepEqual(scrolls, [{ question: 'single', behavior: 'instant', block: 'start', inline: 'nearest' }]);
    document.querySelectorAll('input').forEach(input => { input.disabled = true; });
    assert.equal(canAutoAnswer(), false);
});

test('整页试卷不使用同名但编号不同的缓存答案', async t => {
    const { document, window, paper } = makeWholePaper(t);
    const stale = { data: { ...paper.data, id: 'different-paper' } };
    stale.data.paperSubjectList = [{ subjectName: '单选题干', subjectType: 1, rightAnswer: 'A' }];
    window.localStorage.setItem('originalJsonCopy', JSON.stringify(stale));
    runtime.paperData = stale;
    const fetch = t.mock.method(globalThis, 'fetch', async url => {
        assert.equal(new URL(url).searchParams.get('id'), 'exam-fixture');
        return Response.json(paper);
    });
    await toggleAnswers();
    assert.equal(fetch.mock.callCount(), 1);
    assert.equal(document.querySelector('#single .ze-answer-note-chip').textContent, 'B');
    await toggleAnswers();
});

test('整页作业按当前编号匹配，保留手填内容且不提交', async t => {
    const { document, window, paper, checked, submissions } = makeWholePaper(t, 'homework');
    const stale = { data: { ...paper.data, id: 'previous-homework', paperSubjectList: [
        { subjectName: '单选题干', subjectType: 1, rightAnswer: 'A' }
    ] } };
    window.localStorage.setItem('originalJsonCopy', JSON.stringify(stale));
    runtime.paperData = stale;
    runtime.cachedPaperSubjectList = stale.data.paperSubjectList;
    const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(paper));
    assert.equal(canAutoAnswer(), true);
    await toggleAnswers('fill');
    assert.equal(fetch.mock.callCount(), 1);
    assert.equal(new URL(fetch.mock.calls[0].arguments[0]).searchParams.get('id'), paper.data.id);
    assert.deepEqual(checked('single'), ['B']);
    assert.deepEqual(checked('multi'), ['A', 'C']);
    assert.deepEqual(checked('manual'), ['B']);
    assert.deepEqual([...document.querySelectorAll('#blank input')].map(input => input.value), ['填空答案', '已手填']);
    assert.equal(submissions(), 0);
});

test('整页作业仅在作答页存在可编辑题目时显示入口', t => {
    const { document, window } = makeWholePaper(t, 'homework');
    const path = window.location.pathname;
    window.history.replaceState({}, '', path.replace('/do/', '/review/'));
    assert.equal(canAutoAnswer(), false);
    window.history.replaceState({}, '', path + '/?from=course');
    const fields = document.querySelectorAll('#blank input');
    document.querySelectorAll('.common_test_option input').forEach(input => { input.disabled = true; });
    assert.equal(canAutoAnswer(), true);
    fields.forEach(input => { input.readOnly = true; });
    assert.equal(canAutoAnswer(), false);
});

test('答题间隔默认 3 秒、旧值和新值都取整，并可在等待期间立即停止', { timeout: 2000 }, async t => {
    const { question, nextClicks } = makeCard(t);
    const key = settings.STORAGE_KEY_AUTO_ANSWER_INTERVAL;
    localStorage.removeItem(key);
    assert.equal(settings.autoAnswerInterval, 3);
    localStorage.setItem(key, '2.4');
    assert.equal(settings.autoAnswerInterval, 2);
    settings.autoAnswerInterval = 2.5;
    assert.equal(localStorage.getItem(key), '3');
    settings.autoAnswerInterval = -1;
    assert.equal(settings.autoAnswerInterval, 3);
    settings.autoAnswerInterval = 60;
    const running = toggleAnswers('fill');
    await wait(50);
    assert.equal(question.querySelector('.answer')?.textContent, '样例答案');
    await toggleAnswers('fill');
    await running;
    assert.equal(nextClicks(), 0);
});

test('从中间启动会回到第一题，点停止后不再切题', async t => {
    const { document, question, visited, nextClicks, submissions } = makeCard(t, 1);
    question.addEventListener('input', () => { void toggleAnswers('fill'); }, { once: true });
    await toggleAnswers('fill');
    assert.deepEqual(visited, [1, 0]);
    assert.equal(question.querySelector('input').value, '样例答案');
    assert.equal(document.querySelector('.autoAnswerButton').textContent, '自动答题');
    assert.equal(nextClicks(), 0);
    assert.equal(submissions(), 0);
});

test('连续答题时离开试卷会停止', async t => {
    const { window, document, question, visited, nextClicks } = makeCard(t);
    question.addEventListener('change', () => {
        window.history.pushState({}, '', `${originalPath}-different`);
        void refreshAnswersForNewPage();
    }, { once: true });
    await toggleAnswers('fill');
    assert.deepEqual(visited, [0]);
    assert.equal(nextClicks(), 0);
    assert.equal(document.querySelector('.autoAnswerButton').textContent, '自动答题');
    assert.equal(runtime.answerMode, null);
});

test('填空匹配空格数量，保留已填、只读和禁用字段', t => {
    const document = makeDocument(t, `<div class="blanks_box"><input type="text" value="用户填写"></div>
        <div class="blanks_box"><input type="text" readonly></div>
        <div class="blanks_box"><input type="text" disabled></div>
        <div class="blanks_box"><textarea></textarea></div>`);
    const boxes = [...document.querySelectorAll('.blanks_box')];
    const groups = parseBlankAnswers('[["a|b"]|["readonly"]|["disabled"]|[0,"备选"]]');
    assert.deepEqual(groups, [['a|b'], ['readonly'], ['disabled'], ['0', '备选']]);
    fillCardBlanks(boxes, [['数量不符']], () => true);
    assert.equal(document.querySelector('textarea').value, '');
    fillCardBlanks(boxes, groups, () => true);
    assert.deepEqual([...document.querySelectorAll('input,textarea')].map(el => el.value), ['用户填写', '', '', '0']);
    assert.equal(parseBlankAnswers('无效'), null);
});

test('选择题支持判断和多选，跳过已选及不完整的答案', async t => {
    const document = makeDocument(t, `<div id="judge" class="question_content">
        <div class="question_title">判断题</div><div class="question_content">
        <div class="radio_content"><label><input type="radio" name="judge" value="错误">错误</label></div>
        <div class="radio_content"><label><input type="radio" name="judge" value="正确">正确</label></div></div></div>
        <div id="multi" class="question_content">${['A', 'B', 'C'].map(value => `<div class="radio_content"><label><input type="checkbox" value="${value}">${value}</label></div>`).join('')}</div>`);
    const judge = document.querySelector('#judge');
    const multi = document.querySelector('#multi');
    const checked = element => [...element.querySelectorAll('input:checked')].map(el => el.value);
    await fillCardChoices(judge, 'no', () => true);
    await fillCardChoices(judge, 'yes', () => true);
    assert.deepEqual(checked(judge), ['错误']);
    await fillCardChoices(multi, 'A,Z', () => true);
    assert.deepEqual(checked(multi), []);
    await fillCardChoices(multi, 'c, a,A', () => true);
    assert.deepEqual(checked(multi), ['A', 'C']);
});

test('嵌套的答题区属于当前题，有题干的子题仍单独匹配', t => {
    const document = makeDocument(t, `<div class="question_content" id="outer">
        <div class="question_title">主问题</div>
        <div class="question_content"><div class="blanks_box" id="main-blank"></div></div>
        <div class="question_content" id="child"><div class="question_title">子问题</div>
            <div class="question_content"><div class="blanks_box" id="child-blank"></div></div>
        </div></div>`);
    const ids = question => questionElements(question, '.blanks_box').map(box => box.id);
    assert.deepEqual(ids(document.querySelector('#outer')), ['main-blank']);
    assert.deepEqual(ids(document.querySelector('#child')), ['child-blank']);
});
