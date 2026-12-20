// ==UserScript==
// @name         在浙学助手
// @namespace    http://tampermonkey.net/
// @homepage     https://pages.zaizhexue.top/
// @version      2.1.5
// @description  完全免费的在浙学脚本，支持答案显示，自动挂课，粘贴限制解除 官网：https://pages.zaizhexue.top/
// @author       Miaoz
// @match        *://www.zjooc.cn/*
// @match        https://background.zjooc.cn/gxptLogin*
// @match        *://*.zjlll.cn/*
// @icon         data:image/png;base64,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
// @license      MIT
// @downloadURL  https://scriptcat.org/scripts/code/2522/%E5%9C%A8%E6%B5%99%E5%AD%A6%E7%BD%91%E8%AF%BE%E5%8A%A9%E6%89%8B(%E5%8E%9F%E5%9C%A8%E6%B5%99%E5%AD%A6%E9%A2%98%E5%BA%93%E6%90%9C%E7%B4%A2).user.js
// @updateURL    https://scriptcat.org/scripts/code/2522/%E5%9C%A8%E6%B5%99%E5%AD%A6%E7%BD%91%E8%AF%BE%E5%8A%A9%E6%89%8B(%E5%8E%9F%E5%9C%A8%E6%B5%99%E5%AD%A6%E9%A2%98%E5%BA%93%E6%90%9C%E7%B4%A2).user.js
// ==/UserScript==

(() => {
  "use strict";
  const pending = new Map;
  function readSetting(key) {
    if (pending.has(key)) return pending.get(key);
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  function writeSetting(key, value) {
    const stored = null === value ? null : String(value);
    try {
      null === stored ? localStorage.removeItem(key) : localStorage.setItem(key, stored), 
      pending.delete(key);
    } catch {
      pending.set(key, stored);
    }
  }
  const settings = class {
    static STORAGE_KEY_TOKEN="floating_window_token";
    static STORAGE_KEY_POSITION="floating_window_position";
    static STORAGE_KEY_MUTE="video_mute";
    static STORAGE_KEY_SPEED="video_speed";
    static STORAGE_KEY_USERNAME="username";
    static STORAGE_KEY_USER_ID="user_id";
    static STORAGE_KEY_CREATE_TIME="create_time";
    static STORAGE_KEY_DO_VIDEO="do_video";
    static STORAGE_KEY_AUTO_ANSWER_INTERVAL="auto_answer_interval_seconds";
    static get autoAnswerInterval() {
      const stored = readSetting(this.STORAGE_KEY_AUTO_ANSWER_INTERVAL), seconds = Number(stored);
      return stored?.trim() && Number.isFinite(seconds) && seconds >= 0 ? Math.round(seconds) : 3;
    }
    static set autoAnswerInterval(seconds) {
      Number.isFinite(seconds) && seconds >= 0 && writeSetting(this.STORAGE_KEY_AUTO_ANSWER_INTERVAL, String(Math.round(seconds)));
    }
    static get createTime() {
      return readSetting(this.STORAGE_KEY_CREATE_TIME);
    }
    static set createTime(value) {
      writeSetting(this.STORAGE_KEY_CREATE_TIME, value);
    }
    static get speedRun() {
      return "true" === readSetting(this.STORAGE_KEY_DO_VIDEO);
    }
    static set speedRun(value) {
      writeSetting(this.STORAGE_KEY_DO_VIDEO, value.toString());
    }
    static get username() {
      return readSetting(this.STORAGE_KEY_USERNAME);
    }
    static set username(value) {
      writeSetting(this.STORAGE_KEY_USERNAME, value);
    }
    static get userId() {
      return readSetting(this.STORAGE_KEY_USER_ID);
    }
    static set userId(value) {
      writeSetting(this.STORAGE_KEY_USER_ID, null != value && "" !== value ? String(value) : null);
    }
    static get token() {
      return readSetting(this.STORAGE_KEY_TOKEN);
    }
    static set token(value) {
      writeSetting(this.STORAGE_KEY_TOKEN, value);
    }
    static get position() {
      const saved = readSetting(this.STORAGE_KEY_POSITION);
      if (saved) try {
        const position = JSON.parse(saved);
        if (Number.isFinite(position?.left) && Number.isFinite(position?.top)) return position;
      } catch {}
      return {
        left: 0,
        top: 0
      };
    }
    static set position(value) {
      writeSetting(this.STORAGE_KEY_POSITION, JSON.stringify(value));
    }
    static get speed() {
      return readSetting(this.STORAGE_KEY_SPEED) || "1";
    }
    static set speed(value) {
      writeSetting(this.STORAGE_KEY_SPEED, String(value));
    }
    static get mute() {
      return "true" === readSetting(this.STORAGE_KEY_MUTE);
    }
    static set mute(value) {
      writeSetting(this.STORAGE_KEY_MUTE, value.toString());
    }
  }, runtime = {
    loginState: {
      logged: !1,
      code: ""
    },
    isPlaying: !1,
    autoPlayRunId: 0,
    routeGuard: {
      listenRoute: !0
    },
    paperData: {},
    answerMode: null,
    cachedPaperSubjectList: null,
    alerted: 0,
    boundAnswerNavElements: new WeakSet
  };
  const zjooc_getCourseId = function() {
    const match = window.location.href.match(/course\/study\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
  }, ZE_DEBUG = "true" === readSetting("ze_debug");
  function debugLog(...args) {
    ZE_DEBUG && console.log(...args);
  }
  let latestCourseChapters = null;
  const imageData_weChatQr = "data:image/jpeg;base64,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DyCK+1P+CUv7Ufwx/Zr/AOFo/wDCxvE3/CO/21/Zf2D/AEC6uvO8n7X5n+oifbjzY/vYzu4zg48s/wCCov8AyfR8Tfrpn/prta+VKAP6Jfhb+3n8DPjT4703wd4O8cf2z4k1LzfstkNIv4PM8uJ5X+eWBEGERjywzjA5IFfQWK/AT/glz/yfX8M/pqf/AKbLuv38oA/AI/8ABLz9pz/omX/le0v/AOSa+fvij8L/ABN8GfHWp+DvGOmf2P4j03yhd2XnxT+X5kSSp88TMhykinhj1weQRX9P1fgF/wAFRf8Ak+j4m/XTP/TXa0Aepf8ABKb9qH4Zfs2n4oj4jeJv+EcGtf2X9g/0C5uvO8n7X5n+oifbjzY/vYznjODj6q/aj/aj+GP7Z/wI8TfBv4O+JD4v+I/iX7N/ZWi/2fdWP2j7PdRXU3765iihTbDbyv8AM4ztwMsQD+LAr6q/4Je/8n0/DX/uJ/8Apsu6AD/h11+07/0TL/yvaZ/8k1+qn/D0b9mPGf8AhZnHr/YGqf8AyNX1VX8rP8NAH9Pnwu+KPhj4z+BdM8ZeDtT/ALY8N6l5v2S9+zyweZ5crxP8kqq4w8bjlRnGRkEGvin/AIKt/su/E39pL/hV3/CufDP/AAkX9jf2p9v/ANPtbXyfO+yeX/r5U3Z8qT7ucbecZGfVv+CXX/Jinwy/7iX/AKdLuvqqgD8gP2Cv2DPjn8F/2sPA3jPxl4H/ALH8OaZ9u+1Xv9r2E/l+ZYXESfJFOznLyIOFPXJwATX6/wBJiloA+UT/AMFRP2ZP+imf+UHVP/kavyH/AG8fih4X+M37Vnjnxj4O1P8Atnw5qRsvsl79nlg8zy7G3if5JVVxh0ccgZxkZBBr5+Vc80h4NAH6Af8ABKb9qP4Zfs2f8LR/4WN4m/4R3+2v7L+wf6BdXXneT9r8z/URPtx5sf3sZ3cZwce+/t5/t5/Az40/sneOvBvg7xwNY8Sal9h+y2Q0i/h8zy7+3lf55YFQYSNzywzjAySBX5BUUwCv6qK/lXr+qihgfgF/wVG/5Pr+Jf8A3DP/AE12lfK5JNfVH/BUb/k+v4mf9wz/ANNdpXytTA9//YM+J/hn4M/tYeBvGPjHUv7I8Oab9v8AtV79nln8vzLC4iT5IlZzl5EHCnGcnABNfr3/AMPRv2Yv+il/+UHU/wD5Gr8BabQB/VRRRRUgFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAH//2bhK9z8AAAAA+NalPSB03rj7PoYA79ek/w==";
  function checkRightAnswer(obj) {
    if (!obj || !obj.data || !Array.isArray(obj.data.paperSubjectList)) return !1;
    for (const subject of obj.data.paperSubjectList) {
      if ("rightAnswer" in subject) return !0;
      if (subject.childrenList) for (const child of subject.childrenList) if ("rightAnswer" in child) return !0;
    }
    return !1;
  }
  async function fetchOriginalJson(id, needData = !0) {
    try {
      console.log("正在发请求");
      const token = settings.token, response = await fetch(`https://backend.zerrorai.com/originalJson?id=${id}&need_data=${needData}&token=${token}`);
      if (!response.ok) throw new Error(`Error: ${response.statusText}`);
      return await response.json();
    } catch (error) {
      return console.error("Failed to fetch original JSON:", error), null;
    }
  }
  function displayNotification(heading, messages, error) {
    let stack = document.getElementById("ze-notifications");
    stack || (stack = document.createElement("div"), stack.id = "ze-notifications", 
    document.body.append(stack));
    const notification = document.createElement("section");
    notification.className = error ? "ze-notification ze-notification-error" : "ze-notification", 
    notification.setAttribute("role", error ? "alert" : "status");
    const mark = document.createElement("span");
    mark.className = "ze-notification-mark", mark.setAttribute("aria-hidden", "true");
    const content = document.createElement("div"), title = document.createElement("strong");
    title.textContent = heading, content.append(title);
    for (const message of messages) {
      if (!message) continue;
      const line = document.createElement("p");
      line.textContent = message, content.append(line);
    }
    notification.append(mark, content), stack.append(notification), setTimeout((() => {
      notification.remove(), stack.childElementCount || stack.remove();
    }), 3e3);
  }
  function displaySuccessNotification(heading, prompt) {
    displayNotification(heading, [ prompt ], !1);
  }
  function displayErrorNotification(heading, details) {
    displayNotification(heading, details, !0);
  }
  function copyText(element) {
    const range = document.createRange();
    range.selectNodeContents(element), window.getSelection().removeAllRanges(), window.getSelection().addRange(range);
    try {
      document.execCommand("copy"), displaySuccessNotification("复制成功");
    } catch (err) {
      displayErrorNotification("复制失败", []);
    }
    window.getSelection().removeAllRanges();
  }
  const titleSelector = ".question_title, .questiono-header h6, h6";
  function questionElements(question, selector) {
    const containerSelector = question.matches("li") ? ".questiono-item, .questiono-main, .question_content, li" : ".questiono-item, .questiono-main, .question_content", inAnswerCard = Boolean(question.closest(".question_content"));
    return [ ...question.querySelectorAll(selector) ].filter((element => {
      let owner = element.parentElement?.closest(containerSelector);
      for (;owner && owner !== question && question.contains(owner) && !owner.hasAttribute("data-subject-id") && !owner.hasAttribute("data-question-id"); ) {
        const cardArea = inAnswerCard && owner.matches(".question_content") && !owner.querySelector(titleSelector), examArea = owner.matches(".questiono-main") && !owner.querySelector(":scope > .pb15 > .processing_img") && !owner.querySelector(":scope > .questiono-header h6, :scope > .question_title, :scope > h6");
        if (!cardArea && !examArea) break;
        owner = owner.parentElement?.closest(containerSelector);
      }
      return !owner || owner === question || !question.contains(owner);
    }));
  }
  function contentKey(element, stripOptionLabel = !1) {
    element.querySelector(".modified") && (element = element.cloneNode(!0)).querySelectorAll(".modified").forEach((node => node.remove()));
    const text = element.textContent.replace(/[\s\u200b]+/g, ""), content = stripOptionLabel ? text.replace(/^[A-Z][.．、)]/, "") : text, images = [ ...element.querySelectorAll("img") ].map((image => image.getAttribute("data-src") || image.getAttribute("src") || ""));
    return content || images.some(Boolean) ? JSON.stringify([ content, images ]) : "";
  }
  function htmlContentKey(html) {
    const template = document.createElement("template");
    return template.innerHTML = String(html ?? ""), contentKey(template.content);
  }
  function pageOptions(question) {
    return questionElements(question, ".common_test_option, .radio_content").map((option => {
      const content = option.querySelector(".processing_img");
      return contentKey(content || option, !content);
    }));
  }
  function optionKey(options) {
    return options.length && options.every(Boolean) ? JSON.stringify(options) : "";
  }
  function questionIdentity(question) {
    if (!question) return null;
    const [title] = questionElements(question, titleSelector), stem = title?.querySelector(":scope > .processing_img") ?? title ?? (question.matches(".questiono-main") ? question.querySelector(":scope > .pb15 > .processing_img") : null);
    return {
      id: question.getAttribute("data-subject-id") || question.getAttribute("data-question-id") || "",
      title: stem ? contentKey(stem) : "",
      options: optionKey(pageOptions(question))
    };
  }
  function createSubjectLookup(subjects) {
    const records = subjects.filter(Boolean).map((subject => {
      const options = function(subject) {
        return Array.isArray(subject.subjectOptions) ? subject.subjectOptions.filter((option => 0 === Number(option?.delFlag ?? 0))).map((option => htmlContentKey(option?.optionContent))) : [];
      }(subject);
      return {
        subject: subject,
        id: String(subject.id ?? ""),
        title: htmlContentKey(subject.subjectName),
        options: optionKey(options),
        optionCount: options.length
      };
    }));
    return question => {
      const identity = questionIdentity(question);
      if (!identity) return {};
      const byId = identity.id ? records.filter((record => record.id === identity.id)) : [], candidates = byId.length ? byId : records.filter((record => identity.title && record.title === identity.title && (!identity.id || !record.id)));
      if (!candidates.length) return {};
      const ambiguous = candidates.length > 1 && (!identity.options || candidates.some((record => !record.options))), matches = candidates.filter((record => !identity.options || !record.options || identity.options === record.options)), match = ambiguous || 1 !== matches.length ? void 0 : matches[0];
      return {
        subject: match?.subject,
        optionCount: match?.optionCount ?? Math.min(...candidates.map((record => record.optionCount))),
        missingOptionText: !identity.options && candidates.every((record => record.options))
      };
    };
  }
  const judgementLabels = new Map([ [ "正确", "YES" ], [ "错误", "NO" ] ]), blankSelector = 'input:not([type]), input[type="text"], textarea';
  function parseBlankAnswers(rawAnswer) {
    if ("string" != typeof rawAnswer) return null;
    try {
      const json = rawAnswer.replace(/"(?:\\.|[^"\\])*"|\|/g, (token => "|" === token ? "," : token)), groups = JSON.parse(json);
      return Array.isArray(groups) ? groups.map((group => (Array.isArray(group) ? group : [ group ]).filter((value => "string" == typeof value || Number.isFinite(value))).map((value => String(value).trim())).filter(Boolean))) : null;
    } catch {
      return null;
    }
  }
  function fillCardBlanks(boxes, answers, isCurrent) {
    if (boxes.length !== answers.length) return !1;
    const fields = boxes.map((box => box.querySelectorAll(blankSelector)));
    if (fields.some((group => 1 !== group.length))) return !1;
    let filled = !1;
    for (const [index, [field]] of fields.entries()) {
      if (!isCurrent()) break;
      const answer = answers[index][0];
      if (!answer || "" !== field.value || field.matches(":disabled") || field.readOnly || field.maxLength >= 0 && answer.length > field.maxLength) continue;
      field.value = answer, filled = !0;
      const Event = field.ownerDocument.defaultView.Event;
      field.dispatchEvent(new Event("input", {
        bubbles: !0
      })), isCurrent() && field.dispatchEvent(new Event("change", {
        bubbles: !0
      }));
    }
    return filled;
  }
  function choiceInputs(question) {
    const cardOptions = questionElements(question, ".radio_content");
    return (cardOptions.length ? cardOptions : questionElements(question, ".common_test_option")).map((option => option.querySelectorAll('input[type="radio"], input[type="checkbox"]')));
  }
  async function fillCardChoices(question, rawAnswer, isCurrent) {
    const options = choiceInputs(question);
    if (!options.length || options.some((group => 1 !== group.length))) return !1;
    const controls = options.map((([control]) => control)), type = controls[0].type;
    if (controls.some((control => control.type !== type || control.checked))) return !1;
    const values = controls.map((control => {
      const value = control.getAttribute("value")?.trim().toUpperCase();
      return judgementLabels.get(value) ?? value;
    })), hasLetterValues = values.some((value => /^[A-Z]$/.test(value ?? ""))), answers = [ ...new Set(String(rawAnswer).split(",").map((answer => {
      const value = answer.trim().toUpperCase();
      return judgementLabels.get(value) ?? value;
    }))) ];
    if ("radio" === type && 1 !== answers.length) return !1;
    const selected = answers.map((answer => {
      if (!/^(?:[A-Z]|YES|NO)$/.test(answer)) return;
      const matches = controls.filter(((_, index) => values[index] === answer));
      if (matches.length) return 1 === matches.length ? matches[0] : void 0;
      if (("YES" === answer || "NO" === answer) && "radio" === type && 2 === controls.length) {
        if (hasLetterValues || values.includes("YES") || values.includes("NO")) return;
        return controls["YES" === answer ? 0 : 1];
      }
      return 1 !== answer.length || hasLetterValues ? void 0 : controls[answer.charCodeAt(0) - 65];
    }));
    if (selected.some((control => !control || control.matches(":disabled")))) return !1;
    let filled = !1;
    for (const control of selected) {
      if (!isCurrent() || !control.isConnected || controls.some((input => input.checked && !selected.includes(input)))) break;
      control.checked || control.matches(":disabled") || (control.click(), await new Promise((resolve => setTimeout(resolve, 0))), 
      filled ||= control.checked);
    }
    return filled;
  }
  function wait(ms, signal) {
    return new Promise((resolve => {
      if (signal?.aborted) return resolve();
      const timeout = setTimeout(finish, ms);
      function finish() {
        clearTimeout(timeout), signal?.removeEventListener("abort", finish), resolve();
      }
      signal?.addEventListener("abort", finish, {
        once: !0
      });
    }));
  }
  function waitBetweenQuestions(interval, signal) {
    return wait(Math.min(2147483647, Math.max(180, interval())), signal);
  }
  function cardItems() {
    return [ ...document.querySelectorAll(".index_box li") ].filter((item => /^\d+$/.test(item.textContent.trim())));
  }
  function currentQuestion() {
    const number = document.querySelector(".index_box li.show_select")?.textContent.trim(), question = document.querySelector(".question_content"), identity = questionIdentity(question);
    if (!number || !identity?.title && !identity?.id) return null;
    const control = question.querySelector("input, textarea, [contenteditable]");
    return {
      number: number,
      question: question,
      identity: JSON.stringify(identity),
      control: control
    };
  }
  function sameContent(first, second) {
    return first.question === second?.question && first.identity === second.identity && first.control === second.control;
  }
  function readyToFill(current, options) {
    return options.isReady ? options.isReady(current.question) : Boolean(current.control);
  }
  async function waitForQuestion(number, previous, options) {
    const {isActive: isActive, signal: signal} = options, deadline = Date.now() + 5e3;
    let ready;
    for (;isActive() && Date.now() < deadline; ) {
      const current = currentQuestion();
      if (current?.number !== number || previous && sameContent(previous, current) || !readyToFill(current, options)) ready = void 0; else {
        if (ready && sameContent(ready, current)) return current;
        ready = current;
      }
      await wait(80, signal);
    }
    return null;
  }
  async function nextControl(isActive, signal) {
    const deadline = Date.now() + 5e3;
    for (;isActive() && Date.now() < deadline; ) {
      const button = [ ...document.querySelectorAll('.question_btn button[type="button"]') ].find((element => "下一题" === element.textContent.trim()));
      if (!button || !button.matches(':disabled, [aria-disabled="true"]') && !1 !== button.checkVisibility?.()) return button;
      await wait(80, signal);
    }
    return null;
  }
  const pluginAvatar = "data:image/jpeg;base64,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", pluginIcon = `<img class="ze-plugin-icon" src="${pluginAvatar}" alt="" draggable="false">`, linkIcons = {
    site: {
      type: "img",
      src: pluginAvatar
    },
    github: {
      type: "svg",
      html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
    },
    ocs: {
      type: "img",
      src: "data:image/png;base64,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"
    },
    tiku: {
      type: "img",
      src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAARGVYSWZNTQAqAAAACAABh2kABAAAAAEAAAAaAAAAAAADoAEAAwAAAAEAAQAAoAIABAAAAAEAAAAgoAMABAAAAAEAAAAgAAAAAKyGYvMAAAF/SURBVFgJY2RAAreON52Xe7/SAEmI6sxbItlz9cyyUmAGM8IYP7Zp/4ex6UFzeF0F2w0m6G05zIMgRzCBgh0mQG/64JU9OYwD5XuYZ5lgjIGiRx3Agi3o/zmewSaMVYxpvwlcnJA+ZLUwTVSLAkKWwyxEp6niAHItBzkGaxRgCyp0l1OLj9UB6Iaj+5CaDiToAHTLQY4DicEc8d9wHrp7wXyYPFZJJEGK0wDjh0tIxiGYYIeLuDH8Z2IHYwZGZoQkEotgCIB8gi0UkMzAyfyn2waXA1W12EKFoANAJmDTCDP5v4AejEkWjdcB2HyOzzHkuACnA7BZTqoFjEecEVr+/UGwkVg4HYCkBi8TlAixRQOxIYW3PfDPagcDA7sI3AG4DCU2tLDpxxsCTMc84JbTioHVAcT6COQobL4ixbEUF0SUOoIqDqDEEXgTISlBSa5aqoXA0HUAqK9Grusp1XdSbprzgHfNBrxzCk+EoI7iSbmJuZQGKyH9oGCH9YxBagGXf20Z0/+CjgAAAABJRU5ErkJggg=="
    }
  };
  function createLinkIcon(key) {
    const icon = linkIcons[key];
    if (!icon) return document.createElement("span");
    if ("img" === icon.type) {
      const img = document.createElement("img");
      return img.className = "ze-link-icon", img.src = icon.src, img.alt = "", img;
    }
    const wrap = document.createElement("span");
    wrap.innerHTML = icon.html;
    const svg = wrap.firstElementChild;
    return svg.classList.add("ze-link-icon"), svg;
  }
  const answerNoteSelector = ".ze-answer-note, .ze-blank-answer-summary, .ze-tiku-credit.modified", wholePaperRoute = /\/(?:exam|homework)\/do\/([^/]+)\/?$/, paperBlankInput = '.el-input > input.el-input__inner:is([type="text"], :not([type]))';
  let matchCurrentQuestion, navigationTimer, autoAnswerRun, answerRender = 0;
  function selectedCardNumber() {
    return document.querySelector(".index_box .show_select")?.textContent.trim();
  }
  function currentWholePaperId() {
    return wholePaperRoute.exec(window.location.pathname)?.[1];
  }
  function wholePaperQuestions() {
    return [ ...document.querySelectorAll(".questiono-item") ].filter((question => !question.parentElement?.closest(".questiono-item") && !1 !== question.checkVisibility?.()));
  }
  function removeAnswerNotes(scope = document) {
    scope.querySelectorAll(answerNoteSelector).forEach((note => note.remove()));
  }
  function appendTikuCredit(target, standalone = !1) {
    target && !target.querySelector(":scope > .ze-tiku-credit, .ze-tiku-credit") && target.appendChild(function({standalone: standalone = !1} = {}) {
      const credit = document.createElement("div");
      credit.className = "ze-tiku-credit", standalone && credit.classList.add("modified");
      const brand = document.createElement("a");
      brand.className = "ze-tiku-credit-brand", brand.href = "https://tiku.zerror.cc", 
      brand.target = "_blank", brand.rel = "noopener noreferrer";
      const icon = createLinkIcon("tiku");
      return icon.classList.add("ze-tiku-credit-icon"), icon.alt = "ZError题库", brand.append(icon, document.createTextNode("ZError题库")), 
      credit.append(document.createTextNode("答案由 "), brand, document.createTextNode("提供")), 
      credit;
    }({
      standalone: standalone
    }));
  }
  function matchedSubquestions(question, subject, fallbackSelector) {
    if (!Array.isArray(subject.childrenList) || !subject.childrenList.length) return [];
    const directChildren = [ ...question.querySelectorAll(".questiono-main") ].filter((child => {
      const parentQuestion = child.parentElement?.closest(".questiono-main");
      return !parentQuestion || parentQuestion === question || !question.contains(parentQuestion);
    })), subquestions = directChildren.length || !fallbackSelector ? directChildren : [ ...question.querySelectorAll(fallbackSelector) ], matchChild = function(subjects) {
      const lookup = createSubjectLookup(subjects);
      return question => lookup(question).subject;
    }(subject.childrenList);
    return subquestions.map((element => [ element, matchChild(element) ])).filter((([, child]) => child));
  }
  function* matchedQuestions(question, subject, fallbackSelector) {
    if (subject) {
      yield [ question, subject ];
      for (const [childElement, child] of matchedSubquestions(question, subject, fallbackSelector)) yield* matchedQuestions(childElement, child, fallbackSelector);
    }
  }
  async function displayRightAnswers() {
    const mode = runtime.answerMode, page = window.location.href, run = autoAnswerRun, isAutoRun = () => autoAnswerRun === run && run?.page === window.location.href;
    if (!mode || "fill" === mode && !isAutoRun()) return;
    const card = hasAnswerCard(), questions = card ? [] : wholePaperQuestions(), routePaperId = card ? void 0 : currentWholePaperId();
    if (!settings.token) return displayErrorNotification("请先登录", [ "登录后可使用答案功能" ]), 
    void setAnswerMode(null);
    let originalJsonCopy = null;
    try {
      originalJsonCopy = JSON.parse(localStorage.getItem("originalJsonCopy"));
    } catch (e) {
      originalJsonCopy = null;
    }
    const titleElement = document.querySelector(routePaperId ? ".common_look_title h6" : "div.top_title p") ?? document.querySelector("h6");
    if (!titleElement) return console.error("无法获取试卷标题"), displayErrorNotification("无法获取试卷标题", [ "请进入试卷页面再进行答题" ]), 
    void setAnswerMode(null);
    const title = titleElement.textContent.trim(), cachedPaper = originalJsonCopy?.data;
    "string" != typeof cachedPaper?.paperName || cachedPaper.paperName.trim() !== title || routePaperId && String(cachedPaper.id) !== routePaperId || (runtime.paperData = originalJsonCopy, 
    runtime.cachedPaperSubjectList = cachedPaper.paperSubjectList);
    const paperId = routePaperId ?? runtime.paperData?.data?.id;
    if (null == paperId) return console.error("Invalid originalJson structure or missing id"), 
    displayErrorNotification("无法获取试卷ID", [ "不用担心，这可能是因为你刷新了页面，退出后重新进入答题即可" ]), void ("fill" === mode && setAnswerMode(null));
    if (routePaperId && String(runtime.paperData?.data?.id) !== routePaperId || !checkRightAnswer(runtime.paperData)) {
      const fetchedJson = await fetchOriginalJson(paperId);
      if (runtime.answerMode !== mode || window.location.href !== page || "fill" === mode && !isAutoRun()) return;
      if (!checkRightAnswer(fetchedJson) || routePaperId && String(fetchedJson.data.id) !== routePaperId) return displayErrorNotification("很抱歉", [ "暂时没有答案" ]), 
      void ("fill" === mode && setAnswerMode(null));
      runtime.paperData = fetchedJson, runtime.cachedPaperSubjectList = fetchedJson.data.paperSubjectList, 
      localStorage.setItem("originalJsonCopy", JSON.stringify(runtime.paperData));
    }
    const subjects = routePaperId ? runtime.paperData.data.paperSubjectList : runtime.cachedPaperSubjectList;
    if (!Array.isArray(subjects)) return displayErrorNotification("无法获取题目数据", [ "退出后重新进入答题即可" ]), 
    void ("fill" === mode && setAnswerMode(null));
    const lookup = createSubjectLookup(subjects), matchSubject = question => lookup(question).subject;
    if ("fill" !== mode) if (questions.length > 0) {
      const matches = questions.map((question => [ question, matchSubject(question) ])).filter((([, subject]) => subject));
      if (!matches.length) return void displayErrorNotification("未匹配到题目", [ "页面题目与试卷数据无法对应" ]);
      removeAnswerNotes();
      for (const [question, subject] of matches) renderMatchedAnswers(question, subject, (() => question.isConnected));
    } else {
      matchCurrentQuestion = matchSubject;
      const indexbox = document.querySelector(".index_box");
      if (!indexbox) return void displayErrorNotification("未在页面上找到题目", [ "请在答题页面中尝试显示答案" ]);
      Array.from(indexbox.querySelectorAll("li")).find((li => li.classList.contains("show_select"))) && showAnswerForQuestion(matchCurrentQuestion(document.querySelector(".question_content"))), 
      bindCardNavigation(indexbox);
    } else {
      card && bindCardNavigation(document.querySelector(".index_box"));
      const childFallback = card ? "li" : void 0, fillQuestion = async (question, isCurrent) => {
        const subject = matchSubject(question), applied = await async function(question, subject, isCurrent, childFallback) {
          let filled = !1;
          for (const [element, record] of matchedQuestions(question, subject, childFallback)) {
            const isCurrentElement = () => element.isConnected && !1 !== element.checkVisibility?.() && isCurrent();
            if (!record.rightAnswer || !isCurrentElement()) continue;
            let applied;
            if (7 === Number(record.subjectType)) {
              const answers = parseBlankAnswers(record.rightAnswer);
              applied = answers && fillCardBlanks(blankAnswerBoxes(element), answers, isCurrentElement);
            } else applied = await fillCardChoices(element, record.rightAnswer, isCurrentElement);
            applied && (filled = !0);
          }
          return filled;
        }(question, subject, isCurrent, childFallback);
        return isCurrent() && (removeAnswerNotes(question), renderMatchedAnswers(question, subject, isCurrent, childFallback)), 
        applied;
      }, runOptions = {
        isActive: isAutoRun,
        isReady: question => function(question, {subject: subject, optionCount: optionCount, missingOptionText: missingOptionText}) {
          if (subject && !subject.rightAnswer) return !0;
          if (7 === Number(subject?.subjectType)) {
            const answers = parseBlankAnswers(subject.rightAnswer);
            if (!answers?.length) return !0;
            const boxes = questionElements(question, ".blanks_box");
            return boxes.length >= answers.length && boxes.every((box => box.querySelector(blankSelector)));
          }
          if (missingOptionText) return !1;
          const answer = String(subject?.rightAnswer ?? "").trim().toUpperCase(), letters = /^[A-Z](?:\s*,\s*[A-Z])*$/.test(answer) ? answer.split(/\s*,\s*/) : [];
          if (!optionCount && !letters.length && !/^(?:YES|NO|正确|错误)$/.test(answer)) return !0;
          const options = choiceInputs(question), minimum = optionCount || Math.max(2, ...letters.map((letter => letter.charCodeAt(0) - 64)));
          return !(options.length < minimum || options.some((group => 1 !== group.length))) && (!!options.some((([control]) => control.checked)) || options.every((([control]) => !control.matches(":disabled"))));
        }(question, lookup(question)),
        interval: () => 1e3 * settings.autoAnswerInterval,
        signal: run.controller.signal,
        onProgress(processed, total) {
          run.progress = {
            processed: processed,
            total: total
          }, syncAnswerButtons();
        }
      }, {filled: filled, skipped: skipped, blockedAt: blockedAt} = await (card ? async function(fillQuestion, options) {
        const {isActive: isActive, interval: interval, signal: signal, onProgress: onProgress} = options, numbers = cardItems().map((item => item.textContent.trim()));
        let current = currentQuestion(), filled = 0, skipped = 0;
        const initialNumber = current?.number ?? document.querySelector(".index_box li.show_select")?.textContent.trim();
        if (!numbers.includes(initialNumber) || new Set(numbers).size !== numbers.length) return {
          filled: filled,
          skipped: skipped,
          blockedAt: numbers[0] ?? "?"
        };
        onProgress(0, numbers.length);
        for (const [index, number] of numbers.entries()) {
          if (!isActive()) break;
          let previous;
          if ((current?.number ?? initialNumber) !== number) {
            const next = index > 0 && current.number === numbers[index - 1] ? await nextControl(isActive, signal) : void 0;
            if (!isActive()) break;
            if (null === next || current && currentQuestion()?.number !== current.number) return {
              filled: filled,
              skipped: skipped,
              blockedAt: number
            };
            const target = next ?? cardItems().find((item => item.textContent.trim() === number));
            if (!target) return {
              filled: filled,
              skipped: skipped,
              blockedAt: number
            };
            previous = current, target.click();
          }
          if (previous || !current || !readyToFill(current, options)) {
            if (current = await waitForQuestion(number, previous, options), !isActive()) break;
            if (!current) return {
              filled: filled,
              skipped: skipped,
              blockedAt: number
            };
          }
          const expected = current, isCurrent = () => {
            const live = currentQuestion();
            return isActive() && live?.number === expected.number && sameContent(expected, live);
          };
          await fillQuestion(current.question, isCurrent) ? filled++ : skipped++, isActive() && onProgress(filled + skipped, numbers.length), 
          index < numbers.length - 1 && isActive() && await waitBetweenQuestions(interval, signal);
        }
        return {
          filled: filled,
          skipped: skipped
        };
      }(fillQuestion, runOptions) : async function(questions, fillQuestion, {isActive: isActive, interval: interval, signal: signal, onProgress: onProgress}) {
        const identities = questions.map((question => JSON.stringify(questionIdentity(question))));
        let filled = 0, skipped = 0;
        onProgress(0, questions.length);
        for (const [index, question] of questions.entries()) {
          if (!isActive()) break;
          const isCurrent = () => isActive() && question.isConnected && !1 !== question.checkVisibility?.() && JSON.stringify(questionIdentity(question)) === identities[index];
          let applied = !1;
          if (isCurrent()) {
            const reducedMotion = question.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
            question.scrollIntoView?.({
              behavior: reducedMotion ? "instant" : "smooth",
              block: "start",
              inline: "nearest"
            }), applied = await fillQuestion(question, isCurrent);
          }
          applied ? filled++ : skipped++, isActive() && onProgress(filled + skipped, questions.length), 
          index < questions.length - 1 && isActive() && await waitBetweenQuestions(interval, signal);
        }
        return {
          filled: filled,
          skipped: skipped
        };
      }(questions, fillQuestion, runOptions));
      if (!isAutoRun()) return;
      setAnswerMode(null);
      const result = `已填写 ${filled} 题，跳过 ${skipped} 题`;
      blockedAt ? displayErrorNotification("自动答题已停止", [ `第 ${blockedAt} 题未加载完整，请检查后重试`, result ]) : displaySuccessNotification(card ? "答题卡处理完成" : "试卷处理完成", result);
    }
  }
  function bindCardNavigation(card) {
    if (!card) return;
    const buttons = [ ...document.querySelectorAll("button") ];
    [ ...card.querySelectorAll("li"), buttons.find((button => "上一题" === button.textContent.trim())), buttons.find((button => "下一题" === button.textContent.trim())) ].filter(Boolean).forEach((element => {
      runtime.boundAnswerNavElements.has(element) || (runtime.boundAnswerNavElements.add(element), 
      element.addEventListener("click", scheduleAnswerForCurrentQuestion, {
        capture: !0
      }));
    }));
  }
  function scheduleAnswerForCurrentQuestion() {
    clearTimeout(navigationTimer);
    const previousQuestion = document.querySelector(".question_content");
    if ("show" !== runtime.answerMode) return void (previousQuestion && removeAnswerNotes(previousQuestion));
    const previousIdentity = JSON.stringify(questionIdentity(previousQuestion)), previousNumber = selectedCardNumber(), startedAt = Date.now(), tick = () => {
      if ("show" !== runtime.answerMode) return;
      const question = document.querySelector(".question_content");
      if (question === previousQuestion && JSON.stringify(questionIdentity(question)) === previousIdentity) {
        if (Date.now() - startedAt < 2e3) return void (navigationTimer = setTimeout(tick, 80));
        if (selectedCardNumber() !== previousNumber) return;
      }
      showAnswerForQuestion(matchCurrentQuestion?.(question));
    };
    navigationTimer = setTimeout(tick, 80);
  }
  function createAnswerNote(heading, detail) {
    const note = document.createElement("div");
    note.className = "modified ze-answer-note";
    const header = document.createElement("div");
    header.className = "ze-answer-note-header";
    const title = document.createElement("strong");
    if (title.textContent = heading, header.append(title), detail) {
      const caption = document.createElement("span");
      caption.textContent = detail, header.append(caption);
    }
    return note.append(header), note;
  }
  function renderAnswerNote(question, rawAnswer) {
    const note = createAnswerNote("正确答案");
    note.classList.add("answer-display");
    const content = document.createElement("div"), answer = rawAnswer.trim();
    if (/^(?:[a-z](?:\s*,\s*[a-z])*|yes|no|正确|错误)$/i.test(answer)) {
      content.className = "ze-answer-note-values";
      const choices = new Set(answer.toUpperCase().split(",").map((value => value.trim())));
      for (const choice of choices) {
        const chip = document.createElement("span");
        chip.className = "ze-answer-note-chip", chip.textContent = "YES" === choice ? "正确" : "NO" === choice ? "错误" : choice, 
        content.append(chip);
      }
    } else content.className = "ze-answer-note-content", /<[^>]*>/.test(answer) ? content.innerHTML = answer : content.textContent = rawAnswer;
    note.append(content), appendTikuCredit(note), question.append(note);
  }
  function renderBlankHints(question, boxes, answers) {
    const summary = boxes.length === answers.length ? null : document.createElement("div");
    if (summary) {
      summary.className = "answer-display modified ze-blank-answer-summary";
      const title = document.createElement("strong");
      title.textContent = "正确答案", summary.append(title);
    }
    answers.forEach(((alternatives, index) => {
      if (!alternatives.length) return;
      const line = createAnswerNote(`第 ${index + 1} 问`, alternatives.length > 1 ? "任选一个" : ""), choices = document.createElement("div");
      choices.className = "ze-answer-note-values";
      for (const answer of alternatives) {
        const suggestion = document.createElement("button");
        suggestion.type = "button", suggestion.className = "answer ze-answer-note-chip", 
        suggestion.textContent = answer, suggestion.setAttribute("aria-label", `复制答案 ${answer}`), 
        suggestion.addEventListener("click", (() => copyText(suggestion))), choices.append(suggestion);
      }
      line.append(choices);
      const box = boxes[index];
      summary ? summary.append(line) : box.matches(".el-input") ? box.after(line) : box.append(line);
    })), summary ? (appendTikuCredit(summary), question.append(summary)) : appendTikuCredit(question, !0);
  }
  function blankAnswerBoxes(question) {
    const cardBoxes = questionElements(question, ".blanks_box");
    return cardBoxes.length || !question.matches(".questiono-item, .questiono-main") ? cardBoxes : questionElements(question, paperBlankInput).map((input => input.parentElement));
  }
  function renderMatchedAnswers(question, subject, isCurrent, childFallback) {
    for (const [element, record] of matchedQuestions(question, subject, childFallback)) if (element.isConnected && record.rightAnswer && isCurrent()) if (7 === Number(record.subjectType)) {
      const answers = parseBlankAnswers(record.rightAnswer);
      answers && renderBlankHints(element, blankAnswerBoxes(element), answers);
    } else {
      const [area] = record.childrenList?.length ? [] : questionElements(element, ".questiono-main");
      renderAnswerNote(area || element, record.rightAnswer);
    }
  }
  function showAnswerForQuestion(subject) {
    const render = ++answerRender;
    removeAnswerNotes();
    const question = document.querySelector(".question_content");
    if (!subject || !question) return;
    const number = selectedCardNumber(), page = window.location.href, identity = JSON.stringify(questionIdentity(question)), isCurrent = () => "show" === runtime.answerMode && render === answerRender && question.isConnected && window.location.href === page && selectedCardNumber() === number && JSON.stringify(questionIdentity(question)) === identity;
    setTimeout((() => renderMatchedAnswers(question, subject, isCurrent, "li")), 200);
  }
  function syncAnswerButtons() {
    const showButton = document.querySelector(".showAnswerButton");
    if (showButton) {
      const showing = "show" === runtime.answerMode, label = showing ? "隐藏答案" : "显示答案";
      showButton.textContent !== label && (showButton.textContent = label), showButton.setAttribute("aria-pressed", String(showing));
    }
    const autoButton = document.querySelector(".autoAnswerButton");
    if (!autoButton) return;
    const active = "fill" === runtime.answerMode;
    if (autoButton.setAttribute("aria-pressed", String(active)), !active) return autoButton.textContent = "自动答题", 
    autoButton.removeAttribute("aria-label"), autoButton.removeAttribute("aria-describedby"), 
    void autoButton.style.removeProperty("--ze-answer-progress");
    let counter = autoButton.querySelector(".ze-auto-answer-count");
    counter || (autoButton.innerHTML = '<span class="ze-auto-answer-bolt" aria-hidden="true"></span>\n            <span>停止自动答题</span><span class="ze-auto-answer-count" id="ze-auto-answer-count" hidden></span>\n            <span class="ze-auto-answer-track" aria-hidden="true"></span>',
    autoButton.setAttribute("aria-label", "停止自动答题"), counter = autoButton.querySelector(".ze-auto-answer-count"));
    const run = autoAnswerRun, progress = run?.progress;
    if (progress) {
      const {processed: processed, total: total} = progress, label = `${processed} / ${total} 题`;
      if (counter.textContent === label) return;
      counter.hidden = !1, counter.textContent = label, autoButton.setAttribute("aria-describedby", counter.id), 
      autoButton.style.setProperty("--ze-answer-progress", processed / total);
      const bolt = autoButton.querySelector(".ze-auto-answer-bolt");
      if (!processed || !bolt.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      run.boltAnimation?.cancel(), run.boltAnimation = bolt.animate([ {
        transform: "none"
      }, {
        transform: "translateY(-2px) scale(1.12) rotate(-9deg)",
        offset: .36
      }, {
        transform: "scale(.96) rotate(3deg)",
        offset: .75
      }, {
        transform: "none"
      } ], {
        duration: 310,
        easing: "ease-out"
      });
    }
  }
  function setAnswerMode(mode) {
    clearTimeout(navigationTimer), answerRender++, autoAnswerRun?.controller.abort(), 
    autoAnswerRun?.boltAnimation?.cancel(), runtime.answerMode = mode, autoAnswerRun = "fill" === mode ? {
      page: window.location.href,
      controller: new AbortController
    } : void 0, syncAnswerButtons();
  }
  async function toggleAnswers(mode = "show") {
    if ("fill" === mode && "fill" !== runtime.answerMode && !canAutoAnswer()) return;
    const nextMode = runtime.answerMode === mode ? null : mode;
    setAnswerMode(nextMode), "show" === nextMode ? document.querySelectorAll(answerNoteSelector).forEach((element => {
      element.style.display = "";
    })) : document.querySelectorAll(answerNoteSelector).forEach((element => {
      element.style.display = "none";
    })), nextMode && await displayRightAnswers();
  }
  function hasQuestionPage() {
    return [ ...document.querySelectorAll(".questiono-item, .question_content, .index_box") ].some((question => !1 !== question.checkVisibility?.()));
  }
  function hasAnswerCard() {
    const question = document.querySelector(".question_content");
    return Boolean(question && !1 !== question.checkVisibility?.() && document.querySelector(".index_box"));
  }
  function canAutoAnswer() {
    return hasAnswerCard() || Boolean(currentWholePaperId()) && wholePaperQuestions().some((question => question.querySelector(`.common_test_option input:is([type="radio"], [type="checkbox"]):enabled, ${paperBlankInput}:enabled:not([readonly])`)));
  }
  async function refreshAnswersForNewPage() {
    if ("fill" === runtime.answerMode) return void (autoAnswerRun?.page !== window.location.href && setAnswerMode(null));
    if (!runtime.answerMode) return;
    removeAnswerNotes();
    const startedAt = Date.now();
    for (;Date.now() - startedAt < 2e3; ) {
      if (!runtime.answerMode) return;
      if (hasQuestionPage()) break;
      await new Promise((r => setTimeout(r, 100)));
    }
    runtime.answerMode && hasQuestionPage() && await displayRightAnswers();
  }
  const INSTALLED = Symbol.for("ze.zjooc.hlsBuffer");
  function bufferedAhead(video) {
    const ranges = video.buffered;
    for (let i = 0; i < ranges.length; i++) if (ranges.start(i) <= video.currentTime && video.currentTime < ranges.end(i)) return ranges.end(i) - video.currentTime;
    return 0;
  }
  let nextDialogId = 0;
  function createDialog(title) {
    const dialog = document.createElement("dialog");
    dialog.className = "ze-dialog";
    const heading = document.createElement("h3");
    heading.className = "ze-dialog-heading", heading.id = "ze-dialog-title-" + ++nextDialogId, 
    heading.textContent = title, dialog.setAttribute("aria-labelledby", heading.id);
    const body = document.createElement("div");
    body.className = "ze-dialog-body";
    const actions = document.createElement("div");
    actions.className = "ze-dialog-actions";
    const header = document.createElement("div");
    return header.className = "ze-dialog-header", header.append(heading), header.insertAdjacentHTML("afterbegin", pluginIcon), 
    dialog.append(header, body, actions), dialog.addEventListener("close", (() => dialog.remove()), {
      once: !0
    }), {
      dialog: dialog,
      heading: heading,
      body: body,
      actions: actions
    };
  }
  function createDialogButton(label, onClick, {primary: primary = !1} = {}) {
    const button = document.createElement("button");
    return button.type = "button", button.className = primary ? "ze-dialog-button ze-dialog-button-primary" : "ze-dialog-button", 
    button.textContent = label, button.addEventListener("click", onClick), button;
  }
  function md5(e) {
    function t(e, t) {
      return e << t | e >>> 32 - t;
    }
    function n(e, t) {
      var n, i, r, o, a;
      return r = 2147483648 & e, o = 2147483648 & t, a = (1073741823 & e) + (1073741823 & t), 
      (n = 1073741824 & e) & (i = 1073741824 & t) ? 2147483648 ^ a ^ r ^ o : n | i ? 1073741824 & a ? 3221225472 ^ a ^ r ^ o : 1073741824 ^ a ^ r ^ o : a ^ r ^ o;
    }
    function i(e, i, r, o, a, s, l) {
      return e = n(e, n(n(function(e, t, n) {
        return e & t | ~e & n;
      }(i, r, o), a), l)), n(t(e, s), i);
    }
    function r(e, i, r, o, a, s, l) {
      return e = n(e, n(n(function(e, t, n) {
        return e & n | t & ~n;
      }(i, r, o), a), l)), n(t(e, s), i);
    }
    function o(e, i, r, o, a, s, l) {
      return e = n(e, n(n(function(e, t, n) {
        return e ^ t ^ n;
      }(i, r, o), a), l)), n(t(e, s), i);
    }
    function a(e, i, r, o, a, s, l) {
      return e = n(e, n(n(function(e, t, n) {
        return t ^ (e | ~n);
      }(i, r, o), a), l)), n(t(e, s), i);
    }
    function s(e) {
      var t, n = "", i = "";
      for (t = 0; t <= 3; t++) n += (i = "0" + (e >>> 8 * t & 255).toString(16)).substr(i.length - 2, 2);
      return n;
    }
    var l, c, u, d, h, f, p, g, m, A = Array();
    for (A = function(e) {
      for (var t, n = e.length, i = n + 8, r = 16 * ((i - i % 64) / 64 + 1), o = Array(r - 1), a = 0, s = 0; s < n; ) a = s % 4 * 8, 
      o[t = (s - s % 4) / 4] = o[t] | e.charCodeAt(s) << a, s++;
      return a = s % 4 * 8, o[t = (s - s % 4) / 4] = o[t] | 128 << a, o[r - 2] = n << 3, 
      o[r - 1] = n >>> 29, o;
    }(e = function(e) {
      e = e.replace(/\r\n/g, "\n");
      for (var t = "", n = 0; n < e.length; n++) {
        var i = e.charCodeAt(n);
        i < 128 ? t += String.fromCharCode(i) : i > 127 && i < 2048 ? (t += String.fromCharCode(i >> 6 | 192), 
        t += String.fromCharCode(63 & i | 128)) : (t += String.fromCharCode(i >> 12 | 224), 
        t += String.fromCharCode(i >> 6 & 63 | 128), t += String.fromCharCode(63 & i | 128));
      }
      return t;
    }(e)), f = 1732584193, p = 4023233417, g = 2562383102, m = 271733878, l = 0; l < A.length; l += 16) c = f, 
    u = p, d = g, h = m, f = i(f, p, g, m, A[l + 0], 7, 3614090360), m = i(m, f, p, g, A[l + 1], 12, 3905402710), 
    g = i(g, m, f, p, A[l + 2], 17, 606105819), p = i(p, g, m, f, A[l + 3], 22, 3250441966), 
    f = i(f, p, g, m, A[l + 4], 7, 4118548399), m = i(m, f, p, g, A[l + 5], 12, 1200080426), 
    g = i(g, m, f, p, A[l + 6], 17, 2821735955), p = i(p, g, m, f, A[l + 7], 22, 4249261313), 
    f = i(f, p, g, m, A[l + 8], 7, 1770035416), m = i(m, f, p, g, A[l + 9], 12, 2336552879), 
    g = i(g, m, f, p, A[l + 10], 17, 4294925233), p = i(p, g, m, f, A[l + 11], 22, 2304563134), 
    f = i(f, p, g, m, A[l + 12], 7, 1804603682), m = i(m, f, p, g, A[l + 13], 12, 4254626195), 
    g = i(g, m, f, p, A[l + 14], 17, 2792965006), f = r(f, p = i(p, g, m, f, A[l + 15], 22, 1236535329), g, m, A[l + 1], 5, 4129170786), 
    m = r(m, f, p, g, A[l + 6], 9, 3225465664), g = r(g, m, f, p, A[l + 11], 14, 643717713), 
    p = r(p, g, m, f, A[l + 0], 20, 3921069994), f = r(f, p, g, m, A[l + 5], 5, 3593408605), 
    m = r(m, f, p, g, A[l + 10], 9, 38016083), g = r(g, m, f, p, A[l + 15], 14, 3634488961), 
    p = r(p, g, m, f, A[l + 4], 20, 3889429448), f = r(f, p, g, m, A[l + 9], 5, 568446438), 
    m = r(m, f, p, g, A[l + 14], 9, 3275163606), g = r(g, m, f, p, A[l + 3], 14, 4107603335), 
    p = r(p, g, m, f, A[l + 8], 20, 1163531501), f = r(f, p, g, m, A[l + 13], 5, 2850285829), 
    m = r(m, f, p, g, A[l + 2], 9, 4243563512), g = r(g, m, f, p, A[l + 7], 14, 1735328473), 
    f = o(f, p = r(p, g, m, f, A[l + 12], 20, 2368359562), g, m, A[l + 5], 4, 4294588738), 
    m = o(m, f, p, g, A[l + 8], 11, 2272392833), g = o(g, m, f, p, A[l + 11], 16, 1839030562), 
    p = o(p, g, m, f, A[l + 14], 23, 4259657740), f = o(f, p, g, m, A[l + 1], 4, 2763975236), 
    m = o(m, f, p, g, A[l + 4], 11, 1272893353), g = o(g, m, f, p, A[l + 7], 16, 4139469664), 
    p = o(p, g, m, f, A[l + 10], 23, 3200236656), f = o(f, p, g, m, A[l + 13], 4, 681279174), 
    m = o(m, f, p, g, A[l + 0], 11, 3936430074), g = o(g, m, f, p, A[l + 3], 16, 3572445317), 
    p = o(p, g, m, f, A[l + 6], 23, 76029189), f = o(f, p, g, m, A[l + 9], 4, 3654602809), 
    m = o(m, f, p, g, A[l + 12], 11, 3873151461), g = o(g, m, f, p, A[l + 15], 16, 530742520), 
    f = a(f, p = o(p, g, m, f, A[l + 2], 23, 3299628645), g, m, A[l + 0], 6, 4096336452), 
    m = a(m, f, p, g, A[l + 7], 10, 1126891415), g = a(g, m, f, p, A[l + 14], 15, 2878612391), 
    p = a(p, g, m, f, A[l + 5], 21, 4237533241), f = a(f, p, g, m, A[l + 12], 6, 1700485571), 
    m = a(m, f, p, g, A[l + 3], 10, 2399980690), g = a(g, m, f, p, A[l + 10], 15, 4293915773), 
    p = a(p, g, m, f, A[l + 1], 21, 2240044497), f = a(f, p, g, m, A[l + 8], 6, 1873313359), 
    m = a(m, f, p, g, A[l + 15], 10, 4264355552), g = a(g, m, f, p, A[l + 6], 15, 2734768916), 
    p = a(p, g, m, f, A[l + 13], 21, 1309151649), f = a(f, p, g, m, A[l + 4], 6, 4149444226), 
    m = a(m, f, p, g, A[l + 11], 10, 3174756917), g = a(g, m, f, p, A[l + 2], 15, 718787259), 
    p = a(p, g, m, f, A[l + 9], 21, 3951481745), f = n(f, c), p = n(p, u), g = n(g, d), 
    m = n(m, h);
    return (s(f) + s(p) + s(g) + s(m)).toLowerCase();
  }
  let isDoVideoRunning = !1, doVideoModal = null;
  function createAjaxTimestamp() {
    return function(length = 32) {
      const chars = "ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678";
      let result = "";
      for (let i = 0; i < length; i++) result += chars.charAt(Math.floor(48 * Math.random()));
      return result;
    }(32) + Date.parse(new Date);
  }
  function signedHeaders() {
    const timedate = Date.parse(new Date);
    return {
      signcheck: md5(timedate + "gxpt_lanao"),
      timedate: String(timedate)
    };
  }
  function updateDoVideoProgress(current, total, currentName) {
    if (!doVideoModal) return;
    const {body: body} = doVideoModal, progress = body.querySelector("progress");
    progress.max = total || 1, progress.value = current, body.querySelector("#do-video-progress").textContent = `进度 ${current} / ${total}`, 
    body.querySelector("#do-video-current").textContent = currentName;
  }
  function closeDoVideoModal() {
    doVideoModal && (doVideoModal.dialog.close(), doVideoModal = null);
  }
  function showDoVideoResult(title, ...messages) {
    const {heading: heading, body: body, actions: actions} = doVideoModal;
    heading.textContent = title, body.replaceChildren(...messages.map((message => {
      const line = document.createElement("p");
      return line.textContent = message, line;
    }))), actions.append(createDialogButton("关闭", closeDoVideoModal, {
      primary: !0
    }));
  }
  async function doVideo() {
    if (isDoVideoRunning) return;
    isDoVideoRunning = !0, function() {
      closeDoVideoModal(), doVideoModal = createDialog("正在完成课程");
      const {dialog: dialog, body: body} = doVideoModal;
      body.innerHTML = '\n        <p id="do-video-progress">准备中…</p>\n        <progress class="ze-dialog-progress" aria-label="课件完成进度"></progress>\n        <p id="do-video-current"></p>\n    ', 
      document.body.append(dialog), dialog.show();
    }();
    const courseId = zjooc_getCourseId();
    if (!courseId) throw isDoVideoRunning = !1, closeDoVideoModal(), new Error("无法获取课程ID，请进入章节内容后再试");
    try {
      const videoList = await async function(courseId) {
        const time = createAjaxTimestamp(), url = `https://www.zjooc.cn/ajax?service=/jxxt/api/course/courseStudent/getStudentCourseChapters&params[pageNo]=1&params[courseId]=${courseId}&params[urlNeed]=0&time=${time}&checkTimeout=true`, response = await fetch(url, {
          headers: signedHeaders()
        }), data = JSON.parse(await response.text()), videoMsg = [];
        return data.data && Array.isArray(data.data) && data.data.forEach((chapter => {
          Array.isArray(chapter.children) && chapter.children.forEach((section => {
            Array.isArray(section.children) && section.children.forEach((resource => {
              videoMsg.push({
                Name: `${chapter.name}-${section.name}-${resource.name}`,
                courseId: courseId,
                chapterId: resource.id,
                learnStatus: resource.learnStatus || 0,
                time: resource.vedioTimeLength || 0
              });
            }));
          }));
        })), videoMsg;
      }(courseId), videoCount = videoList.length;
      if (0 === videoCount) return updateDoVideoProgress(0, 0, "没有未完成的视频！"), await new Promise((resolve => setTimeout(resolve, 2e3))), 
      closeDoVideoModal(), isDoVideoRunning = !1, !0;
      for (let idx = 0; idx < videoCount; idx++) {
        if (!isDoVideoRunning) return;
        const video = videoList[idx];
        updateDoVideoProgress(idx + 1, videoCount, video.Name);
        const time = createAjaxTimestamp(), url = video.time > 0 ? `https://www.zjooc.cn/ajax?service=/learningmonitor/api/learning/monitor/videoPlaying&params[chapterId]=${video.chapterId}&params[courseId]=${video.courseId}&params[playTime]=${video.time}&params[percent]=100&time=${time}&checkTimeout=true` : `https://www.zjooc.cn/ajax?service=/learningmonitor/api/learning/monitor/finishTextChapter&params[courseId]=${video.courseId}&params[chapterId]=${video.chapterId}&time=${time}&checkTimeout=true`;
        await fetch(url, {
          headers: signedHeaders()
        }), await new Promise((resolve => setTimeout(resolve, 100)));
      }
      return doVideoModal && isDoVideoRunning && showDoVideoResult("课程已完成", `共完成 ${videoCount} 个课件`), 
      isDoVideoRunning = !1, !0;
    } catch (error) {
      throw doVideoModal && isDoVideoRunning && showDoVideoResult("执行失败", error.message), 
      isDoVideoRunning = !1, error;
    }
  }
  let isRunning = !1, runId = 0, cancelCurrentVideo = null, closeTaskModal = null;
  const sleep = ms => new Promise((r => setTimeout(r, ms)));
  function findCompleteButton() {
    return Array.from(document.querySelectorAll("button")).find((btn => btn.textContent.includes("完成学习")));
  }
  function currentVideo() {
    return Array.from(document.querySelectorAll("video")).find((video => !1 !== video.checkVisibility?.()));
  }
  function currentVideoKey(video) {
    return video && (video.currentSrc || video.src || video.getAttribute("src")) || "";
  }
  function qualityLabel(video) {
    return video?.closest('#video-show > [class^="ckplayer"]')?.querySelector('[data-title="点击选择清晰度"]')?.textContent.trim();
  }
  function escapeHtml(text) {
    return String(text ?? "").replace(/[&<>"']/g, (ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch])));
  }
  function normalizeText(text) {
    return String(text ?? "").replace(/\s+/g, "");
  }
  function findSections() {
    return Array.from(document.querySelectorAll("li span.of_eno")).filter((span => "LI" === span.parentElement.tagName));
  }
  function isOnChapterPage() {
    return findSections().length > 0;
  }
  function findLessons() {
    const allITags = document.getElementsByTagName("i");
    return Array.from(allITags).filter((tag => tag.classList.contains("iconfont") && "SPAN" === tag.parentElement.tagName && !tag.classList.contains("icon-bianji")));
  }
  function pickByName(elements, name, fallbackIndex, getText) {
    const target = normalizeText(name);
    if (target) {
      const exact = elements.filter((el => normalizeText(getText(el)) === target));
      if (1 === exact.length) return {
        element: exact[0],
        matchedBy: "name"
      };
      const partial = elements.filter((el => normalizeText(getText(el)).includes(target)));
      if (1 === partial.length) return {
        element: partial[0],
        matchedBy: "name"
      };
    }
    return {
      element: elements[fallbackIndex],
      matchedBy: "index"
    };
  }
  async function playLesson(active, routeGuard, icon, name) {
    const recovery = {
      triedSD: !1
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      if (!active()) return "cancelled";
      const label = normalizeText(icon.parentElement.textContent), previous = currentVideo(), key = currentVideoKey(previous), alreadySelected = icon.closest(".el-tabs__item")?.classList.contains("is-active"), changed = () => {
        const next = currentVideo();
        if (!next) return !1;
        const nextKey = currentVideoKey(next);
        return next !== previous || nextKey && nextKey !== key;
      };
      if (await clickAndSettle(icon, routeGuard, changed, active), !active()) return "cancelled";
      try {
        return await playVideo(active, alreadySelected && !attempt ? () => !0 : changed, recovery);
      } catch (error) {
        if (attempt || "NotAllowedError" === error.name) throw error;
        const candidates = findLessons().filter((el => normalizeText(el.parentElement.textContent) === label && el.className === icon.className));
        if (1 === candidates.length) icon = candidates[0]; else if (!candidates.includes(icon)) throw error;
        console.warn("[ZE自动播放] 重新打开课件", name, error.message);
      }
    }
  }
  function playVideo(active, ready, recovery) {
    return new Promise(((resolve, reject) => {
      let video = null, settled = !1, attempt = 0, lastTime = 0, lastProgress = Date.now(), waitingSince = lastProgress, progressed = !1, retried = !1, attachments = 0, switching = null;
      function detach() {
        attempt++, video?.removeEventListener("ended", onEnded), video?.removeEventListener("error", onError), 
        video?.removeEventListener("ze-course-buffer-stalled", onError), video = null;
      }
      function finish(result, error) {
        if (settled) return;
        settled = !0, clearInterval(timer);
        const player = switching?.container.querySelector("video") || video;
        detach(), cancelCurrentVideo === cancel && (cancelCurrentVideo = null), "done" !== result && player?.pause(), 
        error ? reject(error) : resolve(result);
      }
      function cancel() {
        finish("cancelled");
      }
      function onEnded() {
        if (!active()) return cancel();
        !switching && currentVideo() === video && video.ended && finish("done");
      }
      function onError() {
        if (!active()) return cancel();
        switching || currentVideo() !== video || recoverOrFail("视频加载出错");
      }
      function recoverOrFail(reason) {
        const option = !recovery.triedSD && function(video) {
          if (![ "高清", "超清" ].includes(qualityLabel(video))) return null;
          const menu = video.parentElement.querySelector(':scope > [class^="definitionp"]');
          return menu ? Array.from(menu.children).find((item => "P" === item.tagName && "标清" === item.textContent.trim())) : null;
        }(video);
        if (!option) return finish(null, new Error(reason));
        recovery.triedSD = !0, switching = {
          container: video.closest("#video-show"),
          key: currentVideoKey(video),
          deadline: Date.now() + 15e3
        }, attempt++, console.warn("[ZE自动播放]", reason, "尝试切换标清", video.currentTime), option.click();
      }
      function applySettings() {
        video.muted = settings.mute;
        const rate = parseFloat(settings.speed) || 1;
        video.playbackRate !== rate && (video.playbackRate = rate);
      }
      function startPlayback() {
        const id = ++attempt;
        lastTime = video.currentTime, lastProgress = Date.now(), applySettings(), video.play().catch((error => {
          if (id === attempt && !settled && currentVideo() === video) return active() ? "NotAllowedError" === error.name ? finish(null, error) : void ("AbortError" !== error.name && recoverOrFail("视频无法开始播放")) : cancel();
        }));
      }
      function attach(found) {
        if (detach(), ++attachments > 3) return finish(null, new Error("播放器反复重建"));
        video = found, progressed = !1, video.addEventListener("ended", onEnded), video.addEventListener("error", onError), 
        video.addEventListener("ze-course-buffer-stalled", onError), startPlayback();
      }
      function checkProgress() {
        if (!active()) return cancel();
        const found = currentVideo();
        if (switching) return function(found) {
          const key = currentVideoKey(found);
          key && (found !== video || key !== switching.key) && switching.container.contains(found) && "标清" === qualityLabel(found) && !found.error && found.readyState >= 1 ? (switching = null, 
          retried = !1, attach(found)) : Date.now() >= switching.deadline && finish(null, new Error("切换标清超时"));
        }(found);
        if (!found || !video && !ready()) return video && (detach(), waitingSince = Date.now()), 
        void (Date.now() - waitingSince >= 1e4 && finish(null, new Error("等待课件播放器超时")));
        if (found !== video) return attach(found);
        if (video.ended) return onEnded();
        if (video.error) return onError();
        applySettings();
        const now = Date.now();
        if (Math.abs(video.currentTime - lastTime) >= .1) return lastProgress = now, lastTime = video.currentTime, 
        void (progressed = !0);
        const buffering = video.readyState < 3 || video.seeking;
        if (now - lastProgress < (progressed ? buffering ? 3e4 : 1e4 : 15e3)) return;
        const reason = progressed ? buffering ? "视频缓冲超时" : "播放进度停滞" : "视频未能开始播放";
        if (console.warn("[ZE自动播放]", reason, {
          time: video.currentTime,
          paused: video.paused,
          readyState: video.readyState,
          seeking: video.seeking,
          rate: video.playbackRate
        }), retried) return recoverOrFail(reason);
        retried = !0, video.pause(), startPlayback();
      }
      cancelCurrentVideo = cancel;
      const timer = setInterval((() => {
        try {
          checkProgress();
        } catch (error) {
          finish(null, error);
        }
      }), 500);
    }));
  }
  async function completeLesson(active) {
    for (let retry = 0; retry < 3; retry++) {
      if (!active()) return !1;
      const button = findCompleteButton();
      if (button) return button.disabled = !1, button.click(), await sleep(500), !0;
      await sleep(1e3);
    }
    return !1;
  }
  async function clickAndSettle(element, routeGuard, ready, active) {
    routeGuard.listenRoute = !1;
    try {
      element?.click(), await sleep(200), ready ? await async function(predicate, {timeout: timeout = 2e3, interval: interval = 100, active: active} = {}) {
        const start = Date.now();
        for (;Date.now() - start < timeout; ) {
          if (active && !active()) return !1;
          if (predicate()) return !0;
          await sleep(interval);
        }
        return predicate();
      }(ready, {
        timeout: 2e3,
        active: active
      }) : await sleep(2e3);
    } finally {
      routeGuard.listenRoute = !0;
    }
  }
  function stopAutoPlay() {
    console.log("正在停止自动播放..."), isRunning = !1;
    try {
      isDoVideoRunning = !1, closeDoVideoModal();
    } catch (error) {
      console.error("停止课件速刷时出错:", error);
    }
    if (cancelCurrentVideo) try {
      cancelCurrentVideo();
    } catch (error) {
      console.error("停止视频播放时出错:", error);
    }
    closeTaskModal && (console.log("正在关闭任务选择窗口"), closeTaskModal()), console.log("自动播放已停止");
  }
  async function autoPlay(parsedData, routeGuard) {
    const myRun = ++runId;
    isRunning = !0;
    const active = () => isRunning && runId === myRun;
    if (console.log("视频速刷：", settings.speedRun), settings.speedRun) try {
      const ok = await doVideo();
      return active() && ok ? [ "success", "所有任务已完成" ] : [ "info", "用户已停止任务" ];
    } catch (error) {
      return [ "error", "课件速刷失败：" + error.message ];
    }
    const sections = findSections();
    if (!sections.length) return console.log("未找到节元素"), [ "error", "请进入 章节内容>任意课件 再尝试自动播放" ];
    if (!parsedData || !Array.isArray(parsedData.data) || 0 === parsedData.data.length) return console.log("未找到数据"), 
    [ "error", "没有拿到当前课程的章节数据，请刷新页面后重新进入章节内容" ];
    const sectionsData = function(parsedData) {
      return (parsedData.data || []).flatMap((chapter => chapter.children || []));
    }(parsedData);
    sectionsData.length !== sections.length && console.log(`[ZE自动播放] 页面节数(${sections.length})与章节数据节数(${sectionsData.length})不一致，将优先按名称定位`);
    const defaultTasks = function(parsedData) {
      let globalSectionIndex = 0;
      return (parsedData.data || []).flatMap((chapter => (chapter.children || []).map((section => {
        const currentSectionIndex = globalSectionIndex++, lessons = (section.children || []).map(((lesson, lessonIndex) => 2 !== lesson.learnStatus ? {
          index: lessonIndex,
          resourceType: lesson.resourceType,
          chapterName: "",
          sectionName: section.name,
          lessonName: lesson.name
        } : null)).filter(Boolean);
        return lessons.length ? [ currentSectionIndex, lessons ] : null;
      })).filter(Boolean)));
    }(parsedData), taskTree = function(parsedData, defaultTasks) {
      const taskMap = new Map;
      defaultTasks.forEach((([sectionIndex, lessons]) => {
        lessons.forEach((lesson => {
          taskMap.set(`${sectionIndex}-${lesson.index}`, !0);
        }));
      }));
      let globalSectionIndex = 0;
      return (parsedData.data || []).map(((chapter, chapterIndex) => {
        const chapterChildren = (chapter.children || []).map((section => {
          const currentSectionIndex = globalSectionIndex++;
          return {
            name: section.name,
            sectionIndex: currentSectionIndex,
            children: (section.children || []).map(((lesson, lessonIndex) => {
              const isNotCompleted = 2 !== lesson.learnStatus;
              return {
                name: lesson.name,
                chapterIndex: chapterIndex,
                sectionIndex: currentSectionIndex,
                lessonIndex: lessonIndex,
                resourceType: lesson.resourceType,
                defaultSelected: isNotCompleted,
                selected: taskMap.has(`${currentSectionIndex}-${lessonIndex}`) || isNotCompleted
              };
            }))
          };
        }));
        return {
          name: chapter.name,
          children: chapterChildren
        };
      }));
    }(parsedData, defaultTasks), selectedTasks = await function(taskTree) {
      return new Promise((resolve => {
        const {dialog: dialog, body: body, actions: actions} = createDialog("请选择要完成的课件");
        dialog.classList.add("ze-task-dialog");
        const renderTree = items => items.map((item => item.children ? `\n      <div class="ze-task-group">\n        <strong>${escapeHtml(item.name)}</strong>\n        <div class="ze-task-children">${renderTree(item.children)}</div>\n      </div>\n    ` : `\n      <label class="ze-task-choice">\n        <input type="checkbox" class="task-checkbox" ${item.selected ? "checked" : ""}\n          data-unfinished="${item.defaultSelected}"\n          data-section="${item.sectionIndex}" data-lesson="${item.lessonIndex}"\n          data-resource-type="${item.resourceType}">\n        <span>${escapeHtml(item.name)}（${1 === item.resourceType ? "视频" : "文档"}）</span>\n      </label>\n    `)).join("");
        body.innerHTML = renderTree(taskTree);
        const choices = Array.from(body.querySelectorAll("input.task-checkbox")), close = result => {
          closeTaskModal = null, dialog.close(), resolve(result);
        }, cancel = createDialogButton("取消", (() => close(null)));
        cancel.autofocus = !0;
        const start = createDialogButton("开始任务", (() => {
          const selectedTasks = [], checkboxes = choices.filter((input => input.checked));
          console.log("选中的复选框数量:", checkboxes.length), checkboxes.forEach((checkbox => {
            const sectionIndex = parseInt(checkbox.dataset.section, 10), lessonIndex = parseInt(checkbox.dataset.lesson, 10), resourceType = parseInt(checkbox.dataset.resourceType, 10);
            isNaN(sectionIndex) || isNaN(lessonIndex) || isNaN(resourceType) ? console.error("无效的任务数据:", checkbox.dataset) : selectedTasks.push({
              sectionIndex: sectionIndex,
              lessonIndex: lessonIndex,
              resourceType: resourceType
            });
          })), console.log("最终选择的任务:", selectedTasks), close(selectedTasks);
        }), {
          primary: !0
        }), selection = document.createElement("div");
        selection.className = "ze-task-selection";
        const count = document.createElement("span");
        count.setAttribute("role", "status");
        const toggleAll = createDialogButton("全选", (() => {
          const checked = !choices.every((input => input.checked));
          choices.forEach((input => {
            input.checked = checked;
          })), syncSelection();
        })), unfinished = createDialogButton("仅选未完成", (() => {
          choices.forEach((input => {
            input.checked = "true" === input.dataset.unfinished;
          })), syncSelection();
        }));
        function syncSelection() {
          const selected = choices.filter((input => input.checked)).length;
          toggleAll.textContent = selected && selected === choices.length ? "取消全选" : "全选", 
          count.textContent = `已选 ${selected} / ${choices.length}`, start.disabled = 0 === selected;
        }
        toggleAll.disabled = unfinished.disabled = 0 === choices.length, body.addEventListener("change", syncSelection), 
        syncSelection(), selection.append(toggleAll, unfinished, count), actions.append(selection, cancel, start), 
        dialog.addEventListener("cancel", (event => {
          event.preventDefault(), close(null);
        })), closeTaskModal = () => close(null), document.body.append(dialog), dialog.showModal();
      }));
    }(taskTree);
    if (console.log(selectedTasks), !selectedTasks) return runId === myRun && (isRunning = !1), 
    [ "info", "用户取消任务" ];
    if (!active()) return [ "info", "已停止自动播放" ];
    const taskMap = new Map;
    selectedTasks.forEach((({sectionIndex: sectionIndex, lessonIndex: lessonIndex, resourceType: resourceType}) => {
      taskMap.has(sectionIndex) || taskMap.set(sectionIndex, []), taskMap.get(sectionIndex).push({
        index: lessonIndex,
        resourceType: resourceType
      });
    }));
    let tasks = Array.from(taskMap.entries());
    if (!tasks.length) return console.log("所有任务已完成"), runId === myRun && (isRunning = !1), 
    [ "success", "所有任务已完成" ];
    const lessonName = (sectionIndex, index) => sectionsData[sectionIndex]?.children?.[index]?.name || `第${sectionIndex + 1}节第${index + 1}课`, videoFailures = [];
    let failedTasks = new Map;
    try {
      for (let retry = 0; retry < 3; retry++) {
        failedTasks = new Map;
        const markFailed = (sectionIndex, lesson) => {
          failedTasks.has(sectionIndex) || failedTasks.set(sectionIndex, []), failedTasks.get(sectionIndex).push(lesson);
        };
        for (const [sectionIndex, lessons] of tasks) {
          if (!active()) break;
          const section = pickByName(findSections(), sectionsData[sectionIndex]?.name, sectionIndex, (el => el.textContent));
          if (!section.element) {
            console.log("[ZE自动播放] 找不到节，跳过:", sectionsData[sectionIndex]?.name), lessons.forEach((lesson => markFailed(sectionIndex, lesson)));
            continue;
          }
          const firstLessonName = sectionsData[sectionIndex]?.children?.[lessons[0].index]?.name;
          if (await clickAndSettle(section.element, routeGuard, (() => {
            const lessonElements = findLessons();
            return !!lessonElements.length && (!firstLessonName || lessonElements.some((el => normalizeText(el.parentElement?.textContent).includes(normalizeText(firstLessonName)))));
          }), active), !active()) break;
          for (const lesson of lessons) {
            if (!active()) break;
            const {index: index, resourceType: resourceType} = lesson, name = lessonName(sectionIndex, index), lessonElements = findLessons(), picked = pickByName(lessonElements, name, index, (el => el.parentElement?.textContent));
            if (console.log(`[ZE自动播放] 正在完成「${name}」（${"name" === picked.matchedBy ? "按名称" : "按序号"}定位，共${lessonElements.length}个课件）`), 
            picked.element) {
              if (1 === resourceType) try {
                if ("cancelled" === await playLesson(active, routeGuard, picked.element, name)) break;
              } catch (error) {
                if ("NotAllowedError" === error.name) throw new Error("浏览器阻止了自动播放，请手动播放一次视频后重试");
                videoFailures.push(name + "（" + error.message + "）");
                continue;
              } else {
                if (await clickAndSettle(picked.element, routeGuard, findCompleteButton, active), 
                !active()) break;
                console.log("处理文档类型资源"), routeGuard.listenRoute = !1;
                try {
                  if (!await completeLesson(active) && active()) {
                    console.log(`[ZE自动播放] 文档「${name}」没有找到完成学习按钮`), markFailed(sectionIndex, lesson);
                    continue;
                  }
                } finally {
                  routeGuard.listenRoute = !0;
                }
              }
              await sleep(500);
            } else console.log("[ZE自动播放] 找不到课件，跳过:", name), markFailed(sectionIndex, lesson);
          }
        }
        if (!active() || 0 === failedTasks.size || 2 === retry) break;
        tasks = Array.from(failedTasks.entries()), console.log("开始重试失败的任务:", tasks);
      }
    } catch (error) {
      return console.error("执行异常:", error), runId === myRun && (isRunning = !1), [ "error", `自动播放出错：${error.message}` ];
    }
    if (!active()) return [ "info", "已停止自动播放" ];
    if (isRunning = !1, failedTasks.size > 0 || videoFailures.length) {
      const names = Array.from(failedTasks.entries()).flatMap((([sectionIndex, lessons]) => lessons.map((({index: index}) => lessonName(sectionIndex, index)))));
      return names.push(...videoFailures), [ "error", `有${names.length}个课件未完成：${names.join("、")}` ];
    }
    return [ "success", "所有任务已完成" ];
  }
  function I({l: t, c: e, h: n}) {
    let a = n * Math.PI / 180, o = e * Math.cos(a), r = e * Math.sin(a), s = t + .3963377774 * o + .2158037573 * r, c = t - .1055613458 * o - .0638541728 * r, i = t - .0894841775 * o - 1.291485548 * r, l = s * s * s, m = c * c * c, u = i * i * i;
    return [ 4.0767416621 * l - 3.3077115913 * m + .2309699292 * u, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * u, -.0041960863 * l - .7034186147 * m + 1.707614701 * u ];
  }
  var N = t => t.every((e => e >= -1e-4 && e <= 1.0001));
  function Q(t) {
    let e = I(t);
    if (!N(e)) {
      let n = 0, a = t.c;
      for (let o = 0; o < 12; o++) {
        let r = (n + a) / 2;
        N(I({
          ...t,
          c: r
        })) ? n = r : a = r;
      }
      e = I({
        ...t,
        c: n
      });
    }
    return e.map((n => Math.min(1, Math.max(0, n))));
  }
  function V(t) {
    let [e, n, a] = Q(t);
    return .2126 * e + .7152 * n + .0722 * a;
  }
  function O(t, e) {
    let n = V(t), a = V(e);
    return (Math.max(n, a) + .05) / (Math.min(n, a) + .05);
  }
  function E(t, e, n) {
    if (O(t, e) >= n) return t;
    let a = t.l >= e.l ? 1 : -1;
    for (let s of [ a, -a ]) {
      let c = {
        ...t
      };
      for (let i = 0; i < 60; i++) {
        if (c.l = Math.min(1, Math.max(0, c.l + .02 * s)), O(c, e) >= n) return c;
        if (0 === c.l || 1 === c.l) break;
      }
    }
    let o = {
      ...t,
      l: 0,
      c: 0
    }, r = {
      ...t,
      l: 1,
      c: 0
    };
    return O(o, e) >= O(r, e) ? o : r;
  }
  function B(t) {
    return "#" + Q(t).map((e => {
      let n = e <= .0031308 ? 12.92 * e : 1.055 * Math.pow(e, .4166666666666667) - .055;
      return Math.round(255 * n).toString(16).padStart(2, "0");
    })).join("");
  }
  var U = [ [ .2, {
    l: .86,
    c: .085
  } ], [ .36, {
    l: .9,
    c: .028
  } ], [ .62, {
    l: .73,
    c: .135
  } ], [ .8, {
    l: .62,
    c: .165
  } ], [ .93, {
    l: .87,
    c: .16
  } ], [ 1, {
    l: .34,
    c: .035
  } ] ], G = {
    l: .145,
    c: 0,
    h: 0
  }, J = 1.5, vt = (t, e) => {
    let n = (t => U.find((([e]) => t < e))?.[1] ?? U[0][1])(e), a = E({
      l: n.l,
      c: n.c,
      h: t
    }, G, J);
    return {
      bg: {
        l: .965,
        c: .01,
        h: t
      },
      head: a,
      eye: a.l >= .5 ? {
        l: .17,
        c: .02,
        h: t
      } : {
        l: .97,
        c: .012,
        h: t
      }
    };
  }, W = [ [ "head", "bg", 1.25 ], [ "eye", "head", 4.5 ] ];
  function v(t, e = !0, n = 0) {
    let a = function(t, e = !0, n = 0) {
      let a = vt(t, n);
      if (e) for (let [o, r, s] of W) a[o] = E(a[o], a[r], s);
      return a;
    }(t, e, n), o = {};
    for (let r in a) o[r] = B(a[r]);
    return o;
  }
  var y = t => {
    let e = Math.round(100 * t) / 100;
    return Object.is(e, -0) ? "0" : String(e);
  };
  function P({cx: t, cy: e, rx: n, ry: a, n: o = 4, rot: r = 0}) {
    let s = Math.min(1, (8 * Math.pow(2, -1 / o) - 4) / 3), l = n * s, m = a * s, u = [ [ n, 0 ], [ n, m ], [ l, a ], [ 0, a ], [ -l, a ], [ -n, m ], [ -n, 0 ], [ -n, -m ], [ -l, -a ], [ 0, -a ], [ l, -a ], [ n, -m ], [ n, 0 ] ], b = r * Math.PI / 180, p = Math.cos(b), d = Math.sin(b), h = x => {
      let [g, k] = u[x];
      return `${y(t + g * p - k * d)} ${y(e + g * d + k * p)}`;
    }, f = `M${h(0)}`;
    for (let x = 1; x < 13; x += 3) f += `C${h(x)} ${h(x + 1)} ${h(x + 2)}`;
    return f + "Z";
  }
  function R(t, e) {
    for (let n = 0; n < e.length; n++) t = (t = Math.imul(t ^ e[n], 3432918353)) << 13 | t >>> 19;
    return t;
  }
  var at = new TextEncoder;
  function A(t, e) {
    return function(t) {
      return t = Math.imul(t ^ t >>> 16, 2246822507), ((t = Math.imul(t ^ t >>> 13, 3266489909)) ^ t >>> 16) >>> 0;
    }(R(R(t, Uint8Array.of(255)), at.encode(e))) / 4294967296;
  }
  function F(t, e = !0, n) {
    let a = function(t, e = !0) {
      let n = e ? function(t) {
        return t.normalize("NFC").trim().toLowerCase();
      }(t) : t;
      return R(1779033703 ^ n.length, at.encode(n));
    }(t, e), o = r => {
      let s = n?.[r], c = Array.isArray(s) ? s[Math.floor(A(a, r) * s.length)] : s;
      return void 0 === c ? A(a, r) : c > 0 ? c < 1 ? c : .999999 : 0;
    };
    return o.num = (r, s, c) => s + o(r) * (c - s), o.int = (r, s, c) => s + Math.floor(o(r) * (c - s + 1)), 
    o.pick = (r, s) => s[Math.floor(o(r) * s.length)], o.bool = (r, s = .5) => o(r) < s, 
    o.jitter = (r, s) => (2 * o(r) - 1) * s, o;
  }
  function w(t, e, n) {
    let a = e.expression;
    return n || !a ? {
      l: t,
      wrap: ""
    } : a.bake(t, a.p);
  }
  var j = (t, e) => e?.tint ? e.tint(t, e.p) : t, it = (t, e) => e ? `<g transform="${e}">${t}</g>` : t;
  function T(t, e) {
    let n = F(t, e.normalize ?? !0, e.traits);
    return {
      t: n,
      palette: {
        ...v(e.hue ?? n.num("hue", 0, 360), e.contrast ?? !0, e.tone ?? n("tone")),
        ...e.palette
      }
    };
  }
  function L(t, e, n) {
    let a = e.background ?? t.background;
    if (!1 !== a) return {
      d: "square" === a ? "M0 0H100V100H0Z" : P({
        cx: 50,
        cy: 50,
        rx: 50,
        ry: 50,
        n: "circle" === a ? 2 : 6
      }),
      fill: n.bg
    };
  }
  var t, e, yt = t => function({cx: t, cy: e, rx: n, ry: a, sides: o, round: r = .3, rot: s = 0}) {
    let c = r > 0 ? r < 1 ? r / 2 : .5 : 0, i = s * Math.PI / 180 - Math.PI / 2, l = Array.from({
      length: o
    }, ((p, d) => {
      let h = i + 2 * Math.PI * d / o;
      return [ t + n * Math.cos(h), e + a * Math.sin(h) ];
    })), m = p => l[(p % o + o) % o], u = (p, d) => {
      let [h, f] = m(p), [x, g] = m(d);
      return `${y(h + (x - h) * c)} ${y(f + (g - f) * c)}`;
    }, b = `M${u(0, -1)}`;
    for (let p = 0; p < o; p++) {
      let [d, h] = m(p);
      b += `Q${y(d)} ${y(h)} ${u(p, p + 1)}`, c < .5 && (b += `L${u(p + 1, p)}`);
    }
    return b + "Z";
  }(t), bt = t => function(t, e, n, a, o, r = 0) {
    let s = o.length, c = r * Math.PI / 180, i = o.map(((u, b) => {
      let p = c + 2 * Math.PI * b / s;
      return [ t + n * u * Math.cos(p), e + a * u * Math.sin(p) ];
    })), l = u => i[(u % s + s) % s], m = `M${y(l(0)[0])} ${y(l(0)[1])}`;
    for (let u = 0; u < s; u++) {
      let [b, p] = l(u - 1), [d, h] = l(u), [f, x] = l(u + 1), [g, k] = l(u + 2);
      m += `C${y(d + (f - b) / 6)} ${y(h + (x - p) / 6)} ${y(f - (g - d) / 6)} ${y(x - (k - h) / 6)} ${y(f)} ${y(x)}`;
    }
    return m + "Z";
  }(t.cx, t.cy, t.rx, t.ry, t.radii, t.rot), z = t => e => ({
    cx: e.cx,
    cy: e.cy,
    rx: e.rx * t,
    ry: e.ry * t
  }), xt = t => z(.95 * Math.min(...t.radii))(t), dt = {
    name: "organic",
    core: .98,
    path: bt,
    face: xt
  }, gt = {
    name: "capsule",
    core: 1.02,
    body: (t, e) => {
      e.ry *= t.num("capsule.squat", .55, .68);
    },
    face: z(.94),
    decorate: (t, e, n) => {
      for (let a of [ -1, 1 ]) n.petals.push({
        cx: e.cx + a * (e.rx - e.ry),
        cy: e.cy,
        r: e.ry
      });
    },
    path: t => function(t, e, n, a) {
      let o = y(t - n), r = y(t + n);
      return `M${o} ${y(e - a)}H${r}V${y(e + a)}H${o}Z`;
    }(t.cx, t.cy, t.rx - t.ry, t.ry)
  }, Mt = {
    name: "nub",
    core: .88,
    decorate: (t, e, n) => {
      let a = t.int("nub.n", 1, 2);
      for (let o = 0; o < a; o++) {
        let r = t.num(`nub.a${o}`, 0, 2 * Math.PI);
        n.petals.push({
          cx: e.cx + Math.cos(r) * e.rx * .88,
          cy: e.cy + Math.sin(r) * e.rx * .88,
          r: e.rx * t.num(`nub.r${o}`, .24, .4)
        });
      }
    }
  }, kt = {
    name: "cloud",
    core: .78,
    face: xt,
    path: bt,
    decorate: (t, e, n) => {
      let a = t.int("cloud.n", 4, 6);
      for (let o = 0; o < a; o++) {
        let r = Math.PI + Math.PI * (o + .5) / a;
        n.petals.push({
          cx: e.cx + Math.cos(r) * e.rx * .8,
          cy: e.cy + Math.sin(r) * e.rx * .5,
          r: e.rx * t.num(`cloud.r${o}`, .44, .62)
        });
      }
    }
  }, $t = {
    name: "droplet",
    core: .78,
    body: (t, e) => {
      e.cy += .22 * e.ry, e.n = 2;
    },
    face: t => ({
      cx: t.cx,
      cy: t.cy + .05 * t.ry,
      rx: .88 * t.rx,
      ry: .88 * t.ry
    }),
    decorate: (t, e, n) => {
      n.extra.push(function(t, e, n, a, o) {
        let r = Math.max(1.05, o), s = n * Math.sqrt(1 - 1 / (r * r)), c = e - a / r, i = e - r * a, l = .14 * s, m = c + .86 * (i - c);
        return `M${y(t - s)} ${y(c)}L${y(t - l)} ${y(m)}Q${y(t)} ${y(i)} ${y(t + l)} ${y(m)}L${y(t + s)} ${y(c)}Z`;
      }(e.cx, e.cy, e.rx, e.ry, t.num("droplet.tip", 1.4, 1.65)));
    }
  }, Pt = {
    name: "hexagon",
    core: 1.05,
    path: yt,
    face: t => z(.84)(t),
    body: (t, e) => {
      e.sides = 6, e.rot = t.num("body.rot", -12, 12), e.round = t.num("poly.round", .24, .5);
    }
  }, Ot = {
    name: "sun",
    core: .7,
    decorate: (t, e, n) => {
      let a = t.int("sun.n", 6, 9), o = e.rx * t.num("sun.dist", 1, 1.08), r = e.rx * t.num("sun.r", .2, .26), s = t.num("sun.rot", 0, 2 * Math.PI);
      for (let c = 0; c < a; c++) {
        let i = s + 2 * Math.PI * c / a;
        n.petals.push({
          cx: e.cx + Math.cos(i) * o,
          cy: e.cy + Math.sin(i) * o,
          r: r
        });
      }
    }
  }, St = {
    name: "triangle",
    core: 1.15,
    path: yt,
    body: (t, e) => {
      e.sides = 3, e.rot = t.num("body.rot", -5, 5), e.round = t.num("poly.round", .24, .5);
    },
    face: t => ({
      cx: t.cx,
      cy: t.cy + .1 * t.ry,
      rx: .54 * t.rx,
      ry: .36 * t.ry
    })
  }, zt = [ [ {
    name: "round",
    core: 1
  }, .22 ], [ dt, .48 ], [ {
    name: "boxy",
    core: .86,
    body: (t, e) => {
      e.n = t.num("body.n", 3.4, 6), e.rot = t.num("body.rot", -20, 20);
    }
  }, .6 ], [ gt, .7 ], [ Mt, .79 ], [ kt, .86 ], [ $t, .915 ], [ Pt, .95 ], [ Ot, .98 ], [ St, 1 ] ], M = (t = zt, 
  e = (t, e, n) => {
    let a = e.rx, o = t.num("eye.rx", .075, .105) * a, r = t.num("eye.ratio", 1.9, 3.2), s = t.num("eye.scale", .78, 1.24), c = t.num("eye.stretch", .85, 1.18), i = t.num("eye.gap", .1, .24) * a, l = o * Math.max(1, s), m = o * r * Math.max(1, s * c), u = l + .03 * a + i, b = t.jitter("gaze.x", .09) * n.rx, p = t.num("gaze.y", -.2, .08) * n.ry, d = t.jitter("eye.dy", .04) * n.ry, h = Math.hypot(l, m), f = Math.hypot((Math.abs(b) + u + h) / n.rx, (Math.abs(p) + Math.abs(d) + h) / n.ry), x = f > .9 ? .9 / f : 1, g = o * x, k = g * r, C = u * x, Tt = Math.max(0, Math.min(1, i / m)), Bt = Math.min(12, 180 * Math.asin(Tt) / Math.PI), H = t.num("eye.lean", -1, 1) * Bt, Lt = Math.max(-12, Math.min(12, H + t.jitter("eye.lean2", 3.5))), X = n.cx + b * x, Y = n.cy + p * x;
    return [ {
      cx: X - C,
      cy: Y,
      rx: g,
      ry: k,
      n: t.num("eye.n", 3.5, 6),
      rot: H
    }, {
      cx: X + C,
      cy: Y + d * x,
      rx: g * s,
      ry: k * s * c,
      n: t.num("eye.n", 3.5, 6),
      rot: Lt
    } ];
  }, {
    layout: function(r) {
      let s = (r => (t.find((([, s]) => r < s)) ?? t[t.length - 1])[0])(r("shape")), c = r.num("body.r", 31, 38) * s.core, i = {
        cx: 50 + r.jitter("body.x", 1.5),
        cy: 50 + r.jitter("body.y", 1.5),
        rx: c,
        ry: c * r.num("body.ratio", .92, 1.08),
        n: r.num("body.n", 1.9, 2.5),
        rot: 0,
        radii: Array.from({
          length: r.int("body.pts", 6, 8)
        }, ((u, b) => 1 + r.jitter(`body.r${b}`, .16)))
      };
      s.body?.(r, i);
      let l = s.face?.(i) ?? i, m = {
        petals: [],
        extra: []
      };
      return s.decorate?.(r, i, m), {
        shape: s.name,
        draw: s.path,
        body: i,
        face: l,
        petals: m.petals,
        extra: m.extra,
        eyes: e(r, i, l)
      };
    },
    render: function(r, s, c) {
      let i = u => Math.round(100 * u) / 100, m = `<g fill="${s.head}">` + r.petals.map((u => `<circle cx="${i(u.cx)}" cy="${i(u.cy)}" r="${i(u.r)}"/>`)).join("") + r.extra.map((u => `<path d="${u}"/>`)).join("") + `<path d="${r.draw ? r.draw(r.body) : P(r.body)}"/></g><g fill="${s.eye}"${c ? ' class="mo-eyes"' : ""}>` + r.eyes.map(((u, b) => {
        let p = `<path d="${P(u)}"/>`;
        return c ? `<g class="mo-eye" style="--mo-wrap:${b ? 1 : -1};--mo-lean:${i(u.rot)};transform-origin:${i(u.cx)}px ${i(u.cy)}px">${p}</g>` : p;
      })).join("") + "</g>";
      return c ? `<g class="mo-breathe"><g class="mo-bob">${m}</g></g>` : m;
    },
    background: !1
  }), Ct = function(t) {
    return (e, n = {}) => {
      let {t: a, palette: o} = T(e, n), r = j(o, n.expression), s = n.size ? ` width="${n.size}" height="${n.size}"` : "", c = w(t.layout(a), n), i = (t => t.title ? `<title>${(t => t.replace(/[&<>]/g, (e => "&" === e ? "&amp;" : "<" === e ? "&lt;" : "&gt;")))(t.title)}</title>` : "")(n) + (t => t ? `<path d="${t.d}" fill="${t.fill}"/>` : "")(L(t, n, r)) + it(t.render(c.l, r), c.wrap);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"${s}>${i}</svg>`;
    };
  }(M);
  function pickUserId(user) {
    if (!user) return "";
    const id = user.id ?? user.ID ?? user.user_id ?? user.userId ?? user.Id;
    return null == id || "" === id || "未知" === String(id) ? "" : String(id);
  }
  function createUserAvatar({userId: userId, name: name, size: size = 40} = {}) {
    const wrap = document.createElement("div");
    return wrap.id = "avatar", wrap.className = "ze-user-avatar", wrap.style.width = `${size}px`, 
    wrap.style.height = `${size}px`, wrap.innerHTML = Ct(function({userId: userId, name: name} = {}) {
      if (null != userId && "" !== String(userId).trim() && "未知" !== String(userId)) return `ze-user-${userId}`;
      const trimmed = String(name || "").trim();
      return trimmed ? `ze-user-${trimmed}` : "ze-user-guest";
    }({
      userId: userId,
      name: name
    }), {
      size: size,
      background: "circle",
      palette: {
        bg: "var(--ze-paper)",
        head: "var(--ze-green-bold)",
        eye: "var(--ze-ink)"
      },
      title: name || ""
    }), wrap;
  }
  async function syncUserAvatar(userHint = {}) {
    const hintId = pickUserId(userHint);
    hintId && (settings.userId = hintId), userHint.nickname && (settings.username = userHint.nickname);
    try {
      const info = await async function(token) {
        if (!token) return null;
        const response = await fetch("https://backend.zerrorai.com/api/user/info", {
          headers: {
            Authorization: `Bearer ${String(token).split("|")[0]}`
          }
        });
        if (!response.ok) return null;
        const payload = await response.json();
        return payload && !1 !== payload.success && payload.data || null;
      }(settings.token);
      if (info) {
        const id = pickUserId(info);
        id && (settings.userId = id), info.nickname && (settings.username = info.nickname);
      }
    } catch (error) {
      console.warn("同步用户头像失败", error);
    }
    const usernameElement = document.getElementById("username");
    usernameElement && settings.username && (usernameElement.textContent = settings.username), 
    function({userId: userId, name: name, size: size = 40} = {}) {
      const current = document.getElementById("avatar");
      current && current.replaceWith(createUserAvatar({
        userId: userId,
        name: name,
        size: size
      }));
    }({
      userId: settings.userId,
      name: settings.username
    });
  }
  function createButton(text = "Get started", onClick = () => {}) {
    if (!createButton.styleAdded) {
      const style = document.createElement("style");
      style.textContent = "\n        .VerificationCode{\n        font-size:14px;\n        font-weight:600;\n        }\n        .cssbuttons-io-button {\n          font-family: inherit;\n          padding: 0.35em;\n          padding-left: 1.2em;\n          font-size: 12px;\n          font-weight: 500;\n          border-radius: 0.9em;\n          border: none;\n          letter-spacing: 0.05em;\n          display: flex;\n          align-items: center;\n          overflow: hidden;\n          position: relative;\n          height: 2.8em;\n          padding-right: 3.3em;\n          cursor: pointer;\n        }\n  \n        .cssbuttons-io-button .icon {\n          margin-left: 1em;\n          position: absolute;\n          display: flex;\n          align-items: center;\n          justify-content: center;\n          height: 2.2em;\n          width: 2.2em;\n          border-radius: 0.7em;\n          right: 0.3em;\n          transition: all 0.3s;\n        }\n  \n        .cssbuttons-io-button:hover .icon {\n          width: calc(100% - 0.6em);\n        }\n  \n        .cssbuttons-io-button .icon svg {\n          width: 1.1em;\n          transition: transform 0.3s;\n        }\n  \n        .cssbuttons-io-button:hover .icon svg {\n          transform: translateX(0.1em);\n        }\n  \n        .cssbuttons-io-button:active .icon {\n          transform: scale(0.95);\n        }\n\n        /* 加载动画样式 */\n        .cssbuttons-io-button .wrapper {\n            position: relative;\n            width: 4.2em;\n            height: 2em;\n            margin-left: 0em;\n        }\n\n        .cssbuttons-io-button .circle {\n            width: 6px;\n            height: 6px;\n            position: absolute;\n            border-radius: 50%;\n            animation: circleBounce 0.5s alternate infinite ease;\n        }\n\n        @keyframes circleBounce {\n            0% { top: 15px; height: 5px; }\n            100% { top: 5px; }\n        }\n\n        .cssbuttons-io-button .shadow {\n            width: 6px;\n            height: 2px;\n            position: absolute;\n            top: 18px;\n            animation: shadowScale 0.5s alternate infinite ease;\n        }\n\n        @keyframes shadowScale {\n            0% { transform: scaleX(1.5); }\n            100% { transform: scaleX(0.5); }\n        }\n\n        /* 悬停状态调整 */\n        .cssbuttons-io-button.loading:hover .icon {\n            width: 2.2em !important;\n        }\n\n        /* 定位调整 */\n        .cssbuttons-io-button .circle:nth-child(1) { left: 15%; }\n        .cssbuttons-io-button .circle:nth-child(2) { left: 45%; animation-delay: 0.2s; }\n        .cssbuttons-io-button .circle:nth-child(3) { right: 15%; animation-delay: 0.3s; }\n        .cssbuttons-io-button .shadow:nth-child(4) { left: 15%; }\n        .cssbuttons-io-button .shadow:nth-child(5) { left: 45%; animation-delay: 0.2s; }\n        .cssbuttons-io-button .shadow:nth-child(6) { right: 15%; animation-delay: 0.3s; }\n      \n        /* 加载状态下的特殊处理 */\n        .cssbuttons-io-button.loading .icon {\n        width: calc(100% - 0.6em) !important;\n        right: 0.3em !important;\n        }\n        /* 保持悬停效果 */\n        .cssbuttons-io-button.loading:hover .icon {\n        width: calc(100% - 0.6em) !important;\n        }       \n        ", 
      document.head.appendChild(style), createButton.styleAdded = !0;
    }
    const button = document.createElement("button");
    button.className = "cssbuttons-io-button";
    const textNode = document.createTextNode(text);
    button.appendChild(textNode);
    const iconDiv = document.createElement("div");
    iconDiv.className = "icon";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("height", "24"), svg.setAttribute("width", "24"), svg.setAttribute("viewBox", "0 0 24 24");
    const path1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path1.setAttribute("d", "M0 0h24v24H0z"), path1.setAttribute("fill", "none");
    const path2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    return path2.setAttribute("d", "M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z"), 
    path2.setAttribute("fill", "currentColor"), svg.appendChild(path1), svg.appendChild(path2), 
    iconDiv.appendChild(svg), button.appendChild(iconDiv), button.addEventListener("click", onClick), 
    button;
  }
  function pollLogin(verificationCode, loginState) {
    let attempts = 0;
    const interval = setInterval((async () => {
      const user = await (async () => {
        try {
          const response = await fetch("https://backend.zerrorai.com/polling", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              verification_code: verificationCode
            })
          });
          if (!response.ok) throw new Error("请求失败");
          const data = await response.json();
          if (data.logged_in) return loginState.logged = !0, data.user;
        } catch (error) {
          console.error("请求失败:", error);
        }
        if (attempts++, attempts >= 60) return console.log("已发送60次请求，停止请求"), null;
      })();
      if (user) {
        clearInterval(interval), console.log("登录成功！"), settings.token = user.token.split("|")[0];
        const imgContainer = document.getElementById("imgContainer");
        imgContainer && (imgContainer.style.display = "none");
        const username = document.getElementById("username");
        username && (username.innerHTML = user.nickname), settings.username = user.nickname, 
        await syncUserAvatar(user);
        const createTime = document.getElementById("createTime"), userCreatedTime = new Date(user.createdTime), formattedDate = `${userCreatedTime.getMonth() + 1}/${userCreatedTime.getDate()}/${userCreatedTime.getFullYear()}`;
        createTime && (createTime.textContent = formattedDate), settings.createTime = formattedDate;
        const userInfoContainer = document.getElementById("userInfoContainer");
        return userInfoContainer && (userInfoContainer.style.display = "flex"), user;
      }
    }), 3e3);
  }
  async function toggleButtonState(button, isLoading = !0, loginState) {
    const iconContainer = button.querySelector(".icon");
    if (!iconContainer) return;
    isLoading ? (iconContainer.innerHTML = '\n            <div class="wrapper">\n                <div class="circle"></div>\n                <div class="circle"></div>\n                <div class="circle"></div>\n            </div>\n        ', 
    button.classList.add("loading")) : (iconContainer.innerHTML = '\n            <svg viewBox="0 0 24 24">\n                <path fill="none" d="M0 0h24v24H0z"/>\n                <path fill="currentColor" d="M16.172 11l-5.364-5.364 1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z"/>\n            </svg>\n        ', 
    button.classList.remove("loading")), console.log("切换状态");
    const code = await async function() {
      try {
        const requestBody = {}, response = await fetch("https://backend.zerrorai.com/trigger_login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(requestBody)
        });
        if (!response.ok) throw new Error("网络请求失败");
        return (await response.json()).verification_code;
      } catch (error) {
        return console.error("请求失败:", error), null;
      }
    }();
    iconContainer.innerHTML = `<div class="VerificationCode">${code}<div>`, loginState.code = code, 
    button.disabled = !0, pollLogin(code, loginState);
  }
  createButton.styleAdded = !1;
  /**
 * @license lucide v1.49.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
  const defaultAttributes = {
    xmlns: "http://www.w3.org/2000/svg",
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  }, createSVGElement = ([tag, attrs, children]) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    return Object.keys(attrs).forEach((name => {
      element.setAttribute(name, String(attrs[name]));
    })), children?.length && children.forEach((child => {
      const childElement = createSVGElement(child);
      element.appendChild(childElement);
    })), element;
  }, DEFAULT_ATTRS = {
    width: 20,
    height: 20,
    "stroke-width": 2,
    "aria-hidden": "true"
  };
  function createIcon(iconNode, attrs = {}) {
    return ((iconNode, customAttrs = {}) => {
      const attrs = {
        ...defaultAttributes,
        ...customAttrs
      };
      return createSVGElement([ "svg", attrs, iconNode ]);
    })(iconNode, {
      ...DEFAULT_ATTRS,
      ...attrs
    });
  }
  const icons = {
    home: [ [ "path", {
      fill: "currentColor",
      stroke: "none",
      d: "M2 10 10 3Q12 1.2 14 3l8 7q2 2.4-1 2.8h-1v6.1Q20 22 17 22h-3v-6a2 2 0 0 0-4 0v6H7q-3 0-3-3v-6.2H3q-3-.4-1-2.8Z"
    } ] ],
    settings: [ [ "path", {
      fill: "currentColor",
      stroke: "none",
      "fill-rule": "evenodd",
      d: "M9.5 2Q12 1 14.5 2l.6 2.5 1.9 1.1 2.5-.6q2 1.7 2.5 4.3L20 11v2l2 1.7q-.5 2.6-2.5 4.3l-2.5-.6-1.9 1.1-.6 2.5q-2.5 1-5 0l-.6-2.5L7 18.4l-2.5.6Q2.5 17.3 2 14.7L4 13v-2L2 9.3Q2.5 6.7 4.5 5l2.5.6 1.9-1.1ZM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0"
    } ] ],
    links: [ [ "path", {
      "stroke-width": 3.5,
      d: "M9 7.5 12.6 4a5.2 5.2 0 0 1 7.4 7.4l-2.1 2.1M15 16.5 11.4 20A5.2 5.2 0 0 1 4 12.6l2.1-2.1M8.5 15.5l7-7"
    } ] ]
  };
  function drawing(name, viewBox, body) {
    return `<svg class="ze-${name}" aria-hidden="true" viewBox="${viewBox}" fill="none"\n        stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  }
  const linkArrow = drawing("link-arrow", "0 0 20 20", '\n    <path d="M3 16Q10 11 16 4M7 4.5 16.5 4 16 13"/>'), settingsArt = {
    bolt: drawing("setting-icon", "0 0 24 24", '\n        <path fill="#ffda82" d="M15 2Q9 7 4 14l7-.4-2 8Q16 16 20 9l-7 1Z"/>'),
    timer: drawing("setting-icon", "0 0 24 24", '\n        <path d="M10 2h5m-3 0v4m6 2 2-3"/>\n        <path fill="var(--ze-green-soft)" d="M20.5 14c0 10-16 12-17 1C2 4 20 2 20.5 14Z"/>\n        <path d="M12 9v5l4 1"/>'),
    help: drawing("setting-help-icon", "0 0 20 20", '\n        <path fill="var(--ze-paper)" d="M18 10q0 8-8 8C-.5 18-1 2.5 10 2q8 0 8 8Z"/>\n        <path d="M7.6 7.6C8 4 15 5.8 11.6 9L10 11m0 3h.1"/>'),
    keyboard: drawing("keyboard", "0 0 26 20", '\n        <path fill="var(--ze-paper)" d="M2 6Q2 3 5 3l16-.6q3 0 3 3l-.4 9q0 2-2 2L5 17q-3 0-3-2Z"/>\n        <path d="m6 7h.1m4-.2h.2m4.3 0h.1m4.4-.1h.1M6 10.4h.2m4-.1h.2m4.3-.2h.1m4.4 0h.1M9 14l8-.4"/>')
  };
  let autoPlay_isRunning = !1, autoPlay_runId = 0, cancelWait = null;
  function findEditors() {
    return [ ...document.querySelectorAll('[class*="cke_browser_webkit"]') ].filter((editor => editor.querySelector("iframe") && !1 !== editor.checkVisibility?.()));
  }
  function initializeEditorSync() {
    if (document.querySelector(".ckeditor-container")) return void displayErrorNotification("请勿重复点击", [ "检测到页面中已存在替换后的输入框，已跳过执行解除限制操作" ]);
    const elements = findEditors();
    0 != elements.length ? (elements.forEach((function(element, index) {
      if (!document.getElementById("editor-new-" + index)) {
        var editorContainer = document.createElement("div");
        editorContainer.classList.add("ckeditor-container"), editorContainer.id = "editor-new-" + index, 
        editorContainer.style.marginTop = "10px";
        var hintContainer = document.createElement("div");
        hintContainer.classList.add("editor-hint"), hintContainer.style.marginBottom = "10px", 
        hintContainer.textContent = "在下面输入的内容将同步至上方的输入框，下方的输入框已解除粘贴限制";
        var iframe = element.querySelector("iframe");
        if (iframe) {
          var iframeBody = iframe.contentWindow.document.body;
          element.parentNode.insertBefore(editorContainer, element.nextSibling), element.parentNode.insertBefore(hintContainer, editorContainer), 
          CKEDITOR.replace("editor-new-" + index, {
            on: {
              instanceReady: function() {
                var newEditor = CKEDITOR.instances["editor-new-" + index];
                newEditor.on("change", (function() {
                  iframeBody.innerHTML = newEditor.getData();
                })), iframeBody.addEventListener("input", (function() {
                  newEditor.setData(iframeBody.innerHTML);
                })), newEditor.setData(iframeBody.innerHTML);
              }
            }
          });
        }
      }
    })), displaySuccessNotification("解除粘贴限制成功", "现在可以直接将复制的内容粘贴到输入框中了")) : displayErrorNotification("未检测到输入框", [ "请在有粘贴限制的输入框的页面点击按钮" ]);
  }
  const CHAPTER_SERVICES = [ "/jxxt/api/course/courseStudent/getStudentCourseChapters", "/jxxt/api/course/courseStudent/v2/getStudentCourseChapters" ];
  async function handleXhrLoad() {
    const fullUrl = this._zeUrl;
    if (!fullUrl) return;
    if (this.responseType && "text" !== this.responseType) return;
    const raw = this.responseText || "";
    if (!/^\s*[\[{]/.test(raw)) return;
    let response;
    try {
      response = JSON.parse(raw);
    } catch (e) {
      return void debugLog("[ZE请求] 响应不是有效的 JSON", fullUrl.href, e);
    }
    const urlParams = new URLSearchParams(fullUrl.search), service = urlParams.get("service");
    try {
      if (response && response.data && response.data.paperSubjectList && (runtime.cachedPaperSubjectList = response.data.paperSubjectList, 
      runtime.paperData = response, runtime.paperData.data && runtime.paperData.data.hasOwnProperty("stuName") && delete runtime.paperData.data.stuName, 
      checkRightAnswer(runtime.paperData))) {
        localStorage.setItem("originalJsonCopy", JSON.stringify(runtime.paperData));
        try {
          const paperId = runtime.paperData.data.id, remote = await fetchOriginalJson(paperId, !1);
          remote && remote.has_original_json ? console.log("Paper exists with original JSON") : (console.log("No paper found, uploading..."), 
          async function() {
            console.log(runtime.paperData);
            try {
              const response = await fetch("https://backend.zerrorai.com/upload", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify(runtime.paperData)
              }), data = await response.json();
              console.log("Success:", data);
            } catch (error) {
              console.error("Error:", error);
            }
          }());
        } catch (error) {
          console.error("Error checking originalJson:", error);
        }
      }
      if (CHAPTER_SERVICES.includes(service)) if (Array.isArray(response.data)) {
        const courseId = urlParams.get("params[courseId]") || response.data[0]?.courseId || null;
        !function(courseId, chapters) {
          if (latestCourseChapters = {
            courseId: courseId,
            data: chapters
          }, !courseId) return;
          const key = "CourseChapters:" + courseId, value = JSON.stringify(chapters), cachedKeys = () => Object.keys(localStorage).filter((k => k.startsWith("CourseChapters:") && k !== key));
          localStorage.removeItem("CourseChapters"), cachedKeys().slice(4).forEach((k => localStorage.removeItem(k)));
          try {
            localStorage.setItem(key, value);
          } catch (e) {
            cachedKeys().forEach((k => localStorage.removeItem(k)));
            try {
              localStorage.setItem(key, value);
            } catch (err) {
              console.log("[ZE章节] 章节数据过大，只保存在当前页面内存中", err);
            }
          }
        }(courseId, response), console.log("[ZE章节] 已更新章节数据，课程号:", courseId);
      } else console.log("[ZE章节] 章节接口返回的不是章节列表:", response.message); else Array.isArray(response.data) && response.data.some((item => item && Array.isArray(item.children))) && debugLog("[ZE章节] 响应像章节目录，但接口地址不在列表里，未保存", service, fullUrl.href);
      fullUrl.href.includes("https://course-center-detail.zjlll.cn/api/s-course/stu/chapter/tree/") && (localStorage.setItem("CourseChaptersZJLLL", raw), 
      debugLog("[ZE章节] 已写入 CourseChaptersZJLLL", fullUrl.href));
    } catch (e) {
      console.log("Error processing response:", fullUrl.href, e);
    }
  }
  function normalizeCaptcha(text) {
    const code = String(text || "").replace(/\s/g, "");
    return /^[a-z\d]{5}$/i.test(code) ? code : "";
  }
  function createCaptchaRecognizer({endpoint: endpoint = "https://backend.zerrorai.com/ocr", fetch: send = globalThis.fetch} = {}) {
    let disposed = !1;
    const controllers = new Set;
    return {
      async recognize(image) {
        if (disposed) throw new Error("识别已停止");
        const source = image.getAttribute("src") || "";
        if (!image.complete || !image.naturalWidth || !image.naturalHeight || image.naturalWidth > 512 || image.naturalHeight > 256 || source.length > 128032 || !/^data:image\/(?:png|jpeg);base64,[a-z\d+/=]+$/i.test(source)) throw new Error("验证码图片尚未就绪，请稍后重试");
        const controller = new AbortController;
        controllers.add(controller);
        const timer = setTimeout((() => controller.abort()), 15e3);
        try {
          const response = await send(endpoint, {
            method: "POST",
            credentials: "omit",
            referrerPolicy: "no-referrer",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              image_base64: source.slice(source.indexOf(",") + 1)
            }),
            signal: controller.signal
          });
          if (disposed) throw new Error("识别已停止");
          const result = await response.json();
          if (!response.ok || 0 !== result.code) {
            if (429 === response.status) throw new Error("识别请求过于频繁，请稍后重试或手动输入");
            throw new Error("识别服务暂不可用，请重试或手动输入");
          }
          return normalizeCaptcha(result.captcha_code);
        } finally {
          clearTimeout(timer), controllers.delete(controller);
        }
      },
      dispose() {
        disposed = !0;
        for (const controller of controllers) controller.abort();
        controllers.clear();
      }
    };
  }
  const INITIALIZED = "data-zerror-login-captcha-initialized";
  function isZjoocLoginPage(location) {
    return "https:" === location.protocol && "background.zjooc.cn" === location.hostname && /^\/gxptLogin\/?$/.test(location.pathname);
  }
  window.top === window && "www.zjooc.cn" === window.location.hostname && function(win) {
    function patch() {
      const Hls = win.Hls;
      if ("0.7.5" !== Hls?.version || !Hls.Events || !Hls.ErrorDetails || !Hls.ErrorTypes) return;
      const original = Hls.prototype?.attachMedia;
      function attach(media) {
        if (media?.matches?.('#video-show > [class^="ckplayer"] > video')) try {
          !function(Hls, hls, video) {
            const controller = hls.coreComponents?.find((c => "function" == typeof c.doAppending && "function" == typeof c.onSBUpdateEnd));
            if (!controller || controller[INSTALLED] || !(hls.config?.maxMaxBufferLength > 0) || ![ "on", "off", "trigger" ].every((key => "function" == typeof hls[key]))) return;
            const original = controller.doAppending, config = hls.config, previousLimit = config.maxMaxBufferLength, limit = Math.min(previousLimit, 45);
            config.maxMaxBufferLength = limit;
            let blockedAt = null;
            const retried = new WeakSet, trimmed = new WeakSet;
            function reclaim(buffer, segment, urgent) {
              if (video.seeking || video.ended || video.paused && !urgent) return !1;
              const duration = hls.streamController?.fragCurrent?.duration || 0, keep = Math.max(urgent ? 25 : 60, 2 * duration), end = video.currentTime - keep;
              if (!(end > 0)) return !1;
              try {
                const ranges = buffer.buffered;
                return !(!ranges.length || end - ranges.start(0) < (urgent ? 1 : 30) || (buffer.remove(0, end), 
                controller.parent = segment.parent, controller.appending = !0, 0));
              } catch {
                return !1;
              }
            }
            function append() {
              const segment = this.segments?.[0], buffer = this.sourceBuffer?.[segment?.type];
              if (!(this.appending || this._needsFlush || buffer?.updating)) {
                if (!buffer || this.media !== video || video.error || "main" !== segment.parent || "open" !== this.mediaSource?.readyState) return original.call(this);
                if (trimmed.has(segment) || !reclaim(buffer, segment, !1)) {
                  try {
                    buffer.ended = !1, buffer.appendBuffer(segment.data);
                  } catch (error) {
                    const quota = "QuotaExceededError" === error.name || 22 === error.code;
                    return quota && !retried.has(segment) && reclaim(buffer, segment, !0) ? void retried.add(segment) : (this.segments = [], 
                    void hls.trigger(Hls.Events.ERROR, {
                      type: Hls.ErrorTypes.MEDIA_ERROR,
                      details: quota ? Hls.ErrorDetails.BUFFER_FULL_ERROR : Hls.ErrorDetails.BUFFER_APPEND_ERROR,
                      parent: segment.parent,
                      fatal: !quota,
                      err: error
                    }));
                  }
                  this.segments.shift(), this.parent = segment.parent, this.appendError = 0, this.appended++, 
                  this.appending = !0;
                } else trimmed.add(segment);
              }
            }
            function onError(_, data) {
              if (!data || hls.media !== video || data.frag && "main" !== data.frag.type || data.parent && "main" !== data.parent) return;
              const codes = Hls.ErrorDetails;
              if (data.details !== codes.FRAG_LOOP_LOADING_ERROR && data.details !== codes.BUFFER_FULL_ERROR && data.details !== codes.BUFFER_APPEND_ERROR) return;
              const ahead = bufferedAhead(video);
              if (!data.fatal && ahead > 3) return blockedAt = video.currentTime + ahead, void (config.maxMaxBufferLength = Math.min(config.maxMaxBufferLength, 3));
              queueMicrotask((() => {
                controller.doAppending !== append || hls.media !== video || video.ended || video.seeking || video.dispatchEvent(new Event("ze-course-buffer-stalled"));
              }));
            }
            function onBuffered() {
              if (null === blockedAt || hls.media !== video) return;
              const ahead = bufferedAhead(video);
              ahead > 0 && video.currentTime + ahead > blockedAt + 1 && (config.maxMaxBufferLength = limit, 
              blockedAt = null);
            }
            controller.doAppending = append, controller[INSTALLED] = !0, hls.on(Hls.Events.ERROR, onError), 
            hls.on(Hls.Events.FRAG_BUFFERED, onBuffered), hls.on(Hls.Events.MEDIA_DETACHING, (function detach() {
              hls.off(Hls.Events.ERROR, onError), hls.off(Hls.Events.FRAG_BUFFERED, onBuffered), 
              hls.off(Hls.Events.MEDIA_DETACHING, detach), controller.doAppending === append && (controller.doAppending = original), 
              config.maxMaxBufferLength = previousLimit, delete controller[INSTALLED];
            }));
          }(Hls, this, media);
        } catch (error) {
          console.warn("[ZE视频] 使用原播放器缓冲策略", error);
        }
        return original.apply(this, arguments);
      }
      "function" != typeof original || original[INSTALLED] || (attach[INSTALLED] = !0, 
      Object.getOwnPropertyDescriptor(Hls.prototype, "attachMedia")?.writable && (Hls.prototype.attachMedia = attach));
    }
    "www.zjooc.cn" !== win.location.hostname || win[INSTALLED] || (win.document.addEventListener("load", (event => {
      "SCRIPT" === event.target.tagName && /\/hls(?:\.min)?\.js(?:[?#]|$)/i.test(event.target.src) && patch();
    }), !0), win[INSTALLED] = !0, patch());
  }("undefined" == typeof unsafeWindow ? window : unsafeWindow), function(start) {
    if (window.top !== window) return;
    if (document.head && document.body) return void start();
    const observer = new MutationObserver((() => {
      document.head && document.body && (observer.disconnect(), start());
    }));
    observer.observe(document, {
      childList: !0,
      subtree: !0
    });
  }((() => {
    const isLoginPage = isZjoocLoginPage(window.location), existing = document.getElementById("scriptWindow-root");
    if (existing?.querySelector("#scriptWindow #window-header")) return;
    existing?.remove();
    const style = document.createElement("style");
    if (style.type = "text/css", style.textContent = "/* 圆角材质按九宫格拉伸。键帽 76×76，含 16px 投影。 */\n#scriptWindow, dialog.ze-dialog {\n    --ze-lime-image: url(\"data:image/png;base64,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\");\n    --ze-apply-image: url(\"data:image/png;base64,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\");\n    --ze-ivory-image: url(\"data:image/png;base64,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\");\n    --ze-cream-image: url(\"data:image/png;base64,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\");\n}\n\n/* docs/assets/zaizhexue-assistant-idle.png 的透明缩略图 */\n#scriptWindow .ze-home-empty {\n    --ze-idle-image: url(\"data:image/webp;base64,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\");\n}\n.ze-tiku-credit {\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: 4px;\n    margin-top: 6px;\n    font-size: 12px;\n    font-weight: 400;\n    line-height: 1.4;\n    color: var(--ze-pencil);\n}\n\n.answer-display .ze-tiku-credit,\n.answer-display .ze-tiku-credit-brand {\n    font-weight: 400;\n}\n\na.ze-tiku-credit-brand,\na.ze-tiku-credit-brand:link,\na.ze-tiku-credit-brand:visited,\na.ze-tiku-credit-brand:hover,\na.ze-tiku-credit-brand:active,\na.ze-tiku-credit-brand:focus,\na.ze-tiku-credit-brand:focus-visible {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    padding: 1px 7px 1px 4px;\n    border: 0;\n    border-bottom: 0;\n    border-radius: 6px;\n    background: var(--ze-green-soft);\n    color: var(--ze-moss);\n    -webkit-text-fill-color: var(--ze-moss);\n    font-weight: 400;\n    text-decoration: none !important;\n    text-decoration-line: none !important;\n    box-shadow: none;\n    outline: none;\n    cursor: pointer;\n}\n\na.ze-tiku-credit-brand:focus-visible { outline: 2px dashed var(--ze-moss); outline-offset: 2px; }\n\na.ze-tiku-credit-brand:hover {\n    background: var(--ze-green);\n    color: var(--ze-moss);\n    -webkit-text-fill-color: var(--ze-moss);\n}\n\n.ze-tiku-credit .ze-link-icon,\n.ze-tiku-credit .ze-tiku-credit-icon {\n    width: 14px;\n    height: 14px;\n    border-radius: 3px;\n    object-fit: contain;\n    flex-shrink: 0;\n}\n\n/* 固定窗口样式 */\n#scriptWindow-root {\n    --ze-shadow-gap: 9px;\n    position: fixed;\n    inset: 0 var(--ze-shadow-gap) var(--ze-shadow-gap) 0;\n    display: flex;\n    flex-direction: column;\n    align-items: flex-start;\n    z-index: 10000;\n    pointer-events: none;\n}\n\n/* 优先保留拖动位置，空间不够时只压缩顶部留白，收起后自动复位。 */\n#scriptWindow-root::before {\n    content: '';\n    flex: 0 1 var(--ze-top, 10px);\n    min-height: 0;\n}\n\n#scriptWindow, dialog.ze-dialog {\n    --ze-header-height: 54px;\n    --ze-panel-radius: 26px;\n    --ze-icon-inset: 10px;\n    border-radius: var(--ze-panel-radius);\n}\n\n#scriptWindow {\n    container-type: inline-size;\n    --ze-width: 312px;\n    position: relative;\n    left: clamp(0px, var(--ze-left, 10px), 100% - var(--ze-width));\n    flex: none;\n    display: flex;\n    flex-direction: column;\n    width: min(var(--ze-width), 100%);\n    max-height: 100%;\n    box-sizing: border-box;\n    pointer-events: auto;\n    overflow: hidden;\n    isolation: isolate;\n}\n\n#window-header {\n    flex: none;\n    box-sizing: border-box;\n    height: var(--ze-header-height);\n    padding: 0 13px;\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    cursor: move;\n    user-select: none;\n    -webkit-user-select: none;\n}\n\n#window-header button {\n    background: transparent;\n    border: none;\n    padding: 0;\n    cursor: pointer;\n    display: flex;\n    align-items: center;\n}\n\n#window-header button svg path:last-child {\n    fill: currentColor;\n}\n\n#window-navBar {\n    box-sizing: border-box;\n    flex-shrink: 0;\n    margin: 0;\n    overflow-y: auto;\n    scrollbar-width: none;\n}\n\n.window-pageLink {\n    padding: 0;\n    border: 0;\n    background: transparent;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    cursor: pointer;\n    position: relative;\n    z-index: 1;\n    font-weight: 600;\n}\n\n#window-content {\n    --ze-max-height: max(0px, calc(100dvh - var(--ze-shadow-gap) - var(--ze-header-height)));\n    display: flex;\n    min-height: 0;\n    max-height: var(--ze-max-height);\n    height: max(var(--ze-nav-height), var(--ze-page-height));\n    overflow: clip;\n    transition: height 220ms cubic-bezier(.32, .08, .2, 1);\n}\n\n#window-content[inert] { height: 0; }\n\n#window-content[hidden],\n.ze-home-actions > [hidden] {\n    display: none !important;\n}\n\n.ze-home-actions {\n    display: flex;\n    flex-direction: column;\n    gap: 18px;\n    padding: 6px 0;\n}\n\n.ze-home-empty {\n    margin: 8px 10px;\n    font-size: 13px;\n}\n\n#window-display {\n    flex: 1;\n    align-self: flex-start;\n    box-sizing: border-box;\n    max-height: var(--ze-max-height);\n    min-width: 0;\n    min-height: 0;\n    padding: 10px 6px 10px 10px;\n    overflow-x: hidden;\n    overflow-y: auto;\n    scrollbar-width: thin;\n}\n\n#window-display::-webkit-scrollbar {\n    width: 6px;\n}\n\n#window-display::-webkit-scrollbar-track {\n    background: transparent;\n}\n\n#window-display::-webkit-scrollbar-thumb {\n    border-radius: 999px;\n}\n\n#userInfoContainer {\n    display: flex;\n    align-items: center;\n    gap: 10px;\n    margin: 2px 0 12px;\n}\n\n#userTextContainer {\n    display: flex;\n    flex-direction: column;\n    justify-content: center;\n    min-width: 0;\n}\n\n#username {\n    font-size: 15px;\n    font-weight: 600;\n    line-height: 1.25;\n    letter-spacing: 0.01em;\n}\n\n#createTime {\n    margin-top: 2px;\n    font-size: 11px;\n    font-weight: 500;\n    line-height: 1.3;\n    letter-spacing: 0.01em;\n}\n\n.ze-user-avatar {\n    flex-shrink: 0;\n    overflow: hidden;\n    border-radius: 50%;\n    line-height: 0;\n}\n\n.ze-user-avatar svg {\n    display: block;\n    width: 100%;\n    height: 100%;\n}\n\n#scriptWindow #checklist {\n    --background: var(--ze-paper);\n    --text: var(--ze-ink);\n    --check: var(--ze-moss);\n    --disabled: var(--ze-pencil);\n    --width: 280px;\n    --height: 180px;\n    --border-radius: 10px;\n    overflow-y: auto;\n    /* 内容超出时显示滚动条 */\n    overflow-x: hidden;\n    /* 内容超出时显示滚动条 */\n    background: var(--background);\n    width: var(--width);\n    max-height: 180px;\n    border-radius: var(--border-radius);\n    position: relative;\n    box-shadow: 1px 2px 0 var(--ze-shadow);\n    display: grid;\n    grid-template-columns: 30px auto;\n    align-items: center;\n    justify-content: left;\n}\n\n#scriptWindow #checklist label {\n    color: var(--text);\n    position: relative;\n    cursor: pointer;\n    display: grid;\n    align-items: center;\n    width: fit-content;\n    margin-right: 0px;\n}\n\n#scriptWindow #checklist label::before,\n#scriptWindow #checklist label::after {\n    content: \"\";\n    position: absolute;\n}\n\n#scriptWindow #checklist label::before {\n    height: 2px;\n    width: 8px;\n    left: -27px;\n    background: var(--check);\n    border-radius: 2px;\n    transition: background 0.3s ease;\n}\n\n#scriptWindow #checklist label:after {\n    height: 4px;\n    width: 4px;\n    top: 8px;\n    left: -25px;\n    border-radius: 50%;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"] {\n    position: relative;\n    height: 15px;\n    width: 15px;\n    outline: none;\n    border: 0;\n    margin: 0 15px 0 0;\n    cursor: pointer;\n    background: var(--background);\n    display: grid;\n    align-items: center;\n    margin-right: 20px;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"]::before,\n#scriptWindow #checklist input[type=\"checkbox\"]::after {\n    content: \"\";\n    position: absolute;\n    height: 2px;\n    top: auto;\n    background: var(--check);\n    border-radius: 2px;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"]::before {\n    width: 0px;\n    right: 60%;\n    transform-origin: right bottom;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"]::after {\n    width: 0px;\n    left: 40%;\n    transform-origin: left bottom;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"]:checked::before {\n    animation: check-01 0.4s ease forwards;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"]:checked::after {\n    animation: check-02 0.4s ease forwards;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"]:checked+label {\n    color: var(--disabled);\n    animation: move 0.3s ease 0.1s forwards;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"]:checked+label::before {\n    background: var(--disabled);\n    animation: slice 0.4s ease forwards;\n}\n\n#scriptWindow #checklist input[type=\"checkbox\"]:checked+label::after {\n    animation: firework 0.5s ease forwards 0.1s;\n}\n\n@keyframes move {\n    50% {\n        padding-left: 8px;\n        padding-right: 0px;\n    }\n\n    100% {\n        padding-right: 4px;\n    }\n}\n\n@keyframes slice {\n    60% {\n        width: 100%;\n        left: 4px;\n    }\n\n    100% {\n        width: 100%;\n        left: -2px;\n        padding-left: 0;\n    }\n}\n\n@keyframes check-01 {\n    0% {\n        width: 4px;\n        top: auto;\n        transform: rotate(0);\n    }\n\n    50% {\n        width: 0px;\n        top: auto;\n        transform: rotate(0);\n    }\n\n    51% {\n        width: 0px;\n        top: 8px;\n        transform: rotate(45deg);\n    }\n\n    100% {\n        width: 5px;\n        top: 8px;\n        transform: rotate(45deg);\n    }\n}\n\n@keyframes check-02 {\n    0% {\n        width: 4px;\n        top: auto;\n        transform: rotate(0);\n    }\n\n    50% {\n        width: 0px;\n        top: auto;\n        transform: rotate(0);\n    }\n\n    51% {\n        width: 0px;\n        top: 8px;\n        transform: rotate(-45deg);\n    }\n\n    100% {\n        width: 10px;\n        top: 8px;\n        transform: rotate(-45deg);\n    }\n}\n\n@keyframes firework {\n    0% {\n        opacity: 1;\n        box-shadow: 0 0 0 -2px var(--check), 0 0 0 -2px var(--check), 0 0 0 -2px var(--check), 0 0 0 -2px var(--check), 0 0 0 -2px var(--check), 0 0 0 -2px var(--check);\n    }\n\n    30% {\n        opacity: 1;\n    }\n\n    100% {\n        opacity: 0;\n        box-shadow: 0 -15px 0 0px var(--check), 14px -8px 0 0px var(--check), 14px 8px 0 0px var(--check), 0 15px 0 0px var(--check), -14px 8px 0 0px var(--check), -14px -8px 0 0px var(--check);\n    }\n}\n\n@media (prefers-reduced-motion: reduce) {\n    #scriptWindow {\n        animation: none;\n    }\n\n    #window-navBar .window-pageLink,\n    #window-content {\n        transition: none;\n    }\n}\n\n/* 色板限定在助手自己的界面内，包括挂在题目旁的独立元素。 */\n#scriptWindow,\ndialog.ze-dialog,\n#ze-notifications,\n.ze-tiku-credit,\n.ze-answer-note,\n.ze-blank-answer-summary {\n\n    --ze-font: 'Arial Rounded MT Bold', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;\n    --ze-tick: polygon(2% 46%, 12% 35%, 38% 62%, 87% 4%, 99% 12%, 40% 95%);\n    --ze-ink: #735035;\n    --ze-pencil: #80644b;\n    --ze-rule: #d6b16d;\n    --ze-shadow: #bc843749;\n    --ze-apricot: #ffc27a;\n    --ze-paper: #fff2d3;\n    --ze-surface: #fae2a1;\n    --ze-track: #e4d9bd;\n    --ze-header: #ffd467;\n    --ze-green: #b7ef59;\n    --ze-green-soft: #dff5a5;\n    --ze-green-bold: #b0e449;\n    --ze-leaf: #8db834;\n    --ze-moss: #46691b;\n    --ze-blue: #4a6795;\n    --ze-warning: #fff0bb;\n    --ze-warning-ink: #834c1e;\n    --ze-error: #ffbf96;\n    --ze-error-ink: #943819;\n    --ze-panel-shadow: 0 2px 3px #69360e4d, 0 6px 10px #70421d3d, 0 12px 22px #653e202b;\n    --ze-raised: inset 0 2px 2px #fffce480, inset 0 -2px 2px #b8813140, 0 2px 4px #7238134d;\n    --ze-relief: 0 1.4px 1px #fffde394;\n    font-family: var(--ze-font);\n}\n\n.ze-blank-answer-summary {\n    display: grid;\n    justify-items: start;\n    gap: 8px;\n    margin-block-start: 10px;\n    color: var(--ze-ink);\n    font-size: 14px;\n}\n\n.ze-answer-note {\n    box-sizing: border-box;\n    width: fit-content;\n    max-width: 100%;\n    margin-block-start: 8px;\n    padding: 8px 10px 10px;\n    color: var(--ze-ink);\n    background: var(--ze-paper);\n    border: 1px solid #ecd097;\n    border-radius: 10px;\n    box-shadow: 1px 2px 0 var(--ze-shadow);\n    text-align: start;\n    font-size: 13px;\n    line-height: 1.4;\n}\n\n.ze-blank-answer-summary .ze-answer-note { margin-block-start: 0; }\n\n.common_look .questiono-item { scroll-margin-block-start: 64px; }\n\n.questiono-item > :is(.ze-answer-note, .ze-blank-answer-summary, .ze-tiku-credit.modified),\n.questiono-main > :is(.ze-answer-note, .ze-blank-answer-summary, .ze-tiku-credit.modified) {\n    clear: both;\n    margin-inline: 15px;\n    max-width: calc(100% - 30px);\n}\n\n.ze-answer-note-header {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: baseline;\n    gap: 3px 8px;\n    padding-bottom: 5px;\n    border-bottom: 1px solid var(--ze-rule);\n}\n\n.ze-answer-note-header span {\n    color: var(--ze-pencil);\n    font-size: 12px;\n    font-weight: 400;\n}\n\n.ze-answer-note-values {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 7px;\n    padding-top: 7px;\n}\n\n.ze-answer-note-content {\n    padding-top: 7px;\n    overflow-wrap: anywhere;\n}\n\n.ze-answer-note-content img {\n    max-width: 100%;\n    height: auto;\n}\n\n.ze-answer-note .ze-answer-note-chip {\n    box-sizing: border-box;\n    min-width: 0;\n    max-width: 100%;\n    margin: 0;\n    padding: 3px 8px;\n    color: var(--ze-moss);\n    background: var(--ze-green);\n    border: 1px solid var(--ze-leaf);\n    border-radius: 7px;\n    box-shadow: var(--ze-raised);\n    text-align: start;\n    white-space: normal;\n    overflow-wrap: anywhere;\n    font: 500 13px/1.4 system-ui, sans-serif;\n}\n\n.ze-answer-note button.ze-answer-note-chip { cursor: pointer; transition: background-color 150ms ease; }\n.ze-answer-note button.ze-answer-note-chip:hover { background: var(--ze-green-bold); }\n.ze-answer-note button.ze-answer-note-chip:active { box-shadow: none; }\n.ze-answer-note button.ze-answer-note-chip:focus-visible {\n    outline: 2px dashed var(--ze-moss);\n    outline-offset: 2px;\n}\n\n/* 标题和内容共用一圈高光，收起时仍保留完整的下沿。 */\n#scriptWindow {\n    color-scheme: light;\n    color: var(--ze-ink);\n    font: 700 14px/1.4 var(--ze-font);\n    background: var(--ze-surface);\n    box-shadow: var(--ze-panel-shadow);\n    animation: ze-pop-in 180ms ease-out;\n}\n\n#scriptWindow::after, dialog.ze-dialog::after {\n    content: '';\n    position: absolute;\n    inset: 0;\n    z-index: 2;\n    pointer-events: none;\n    border-radius: inherit;\n    background: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='144' height='144'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.77' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23fff' opacity='.085' filter='url(%23n)' d='M0 0H144V144H0Z'/%3E%3C/svg%3E\");\n    box-shadow: inset 0 1.5px 1px #fff6b780, inset 0 -2px 2px #b8813247;\n}\n\n@keyframes ze-pop-in {\n    from { opacity: 0; transform: translateY(4px); }\n    to { opacity: 1; transform: translateY(0); }\n}\n\n#scriptWindow #window-header, .ze-dialog .ze-dialog-header {\n    position: relative;\n    justify-content: center;\n    background: linear-gradient(105deg, #ffdb64, #fbd052);\n    color: #9d5420;\n    text-shadow: 0 1.5px 1px #fff3ae;\n}\n\n#scriptWindow .ze-window-title {\n    display: flex;\n    align-items: baseline;\n    justify-content: center;\n    gap: 7px;\n    flex: 1;\n    min-width: 0;\n    padding-inline: 38px;\n    font: 900 19px/1.25 var(--ze-font);\n    letter-spacing: .025em;\n    -webkit-text-stroke: .45px;\n    white-space: nowrap;\n}\n\n#scriptWindow .ze-window-title > .ze-plugin-icon, .ze-dialog .ze-dialog-header > .ze-plugin-icon {\n    position: absolute;\n    top: 50%;\n    left: var(--ze-icon-inset);\n    transform: translateY(-50%);\n    width: calc(var(--ze-header-height) - 2 * var(--ze-icon-inset));\n    height: calc(var(--ze-header-height) - 2 * var(--ze-icon-inset));\n    border-radius: 10px;\n    object-fit: cover;\n    pointer-events: none;\n    filter: drop-shadow(0 2px 1px #ae591e66);\n}\n\n#scriptWindow .ze-window-title small {\n    font: 800 11px/1 var(--ze-font);\n    color: #a16124;\n    letter-spacing: 0;\n    -webkit-text-stroke: 0;\n}\n\n@container (max-width: 250px) {\n    #scriptWindow .ze-window-title small { display: none; }\n}\n\n/* 视觉上是小圆凹点，实际保留 36px 的点击范围。 */\n#scriptWindow #window-header button {\n    position: absolute;\n    right: 13px;\n    top: 50%;\n    margin: -18px 0 0;\n    justify-content: center;\n    width: 36px;\n    height: 36px;\n    color: #ffe78b;\n    border-radius: 50%;\n    isolation: isolate;\n}\n#scriptWindow #window-header button::before {\n    content: '';\n    position: absolute;\n    inset: 5px;\n    border-radius: 50%;\n    z-index: -1;\n    background: #e8ae35;\n    box-shadow: inset 0 1.5px 2px #b6751f61, 0 1px 1px #fff3b2b3;\n}\n#scriptWindow #window-header button:hover::before { background: #cc8725; }\n#scriptWindow #window-header button svg { width: 19px; height: 19px; }\n#scriptWindow #window-header button svg path:last-child {\n    stroke: currentColor;\n    stroke-width: 2.4;\n    stroke-linejoin: round;\n}\n#scriptWindow #window-content {\n    background: linear-gradient(112deg, #ffe8a1, #f9d987);\n}\n\n/* 整条凹槽跟随三个入口的自然高度，左右两列各自可以滚动。 */\n#scriptWindow #window-navBar {\n    width: 57px;\n    padding-left: 11px;\n    overscroll-behavior: contain;\n    --ze-tab-size: 38px;\n}\n\n#scriptWindow .ze-nav-items {\n    position: relative;\n    box-sizing: border-box;\n    --ze-tab-inset: 3px;\n    --ze-tab-top: calc(14px + var(--ze-tab-inset));\n    padding: var(--ze-tab-top) var(--ze-tab-inset) calc(16px + var(--ze-tab-inset));\n    isolation: isolate;\n    display: flex;\n    flex-direction: column;\n    align-items: stretch;\n}\n\n#scriptWindow .ze-nav-items::before {\n    content: '';\n    position: absolute;\n    inset: 14px 0 16px;\n    border-radius: 17px;\n    background: linear-gradient(105deg, #efae37, #e9a738 85%);\n    box-shadow: inset 1px 2px 3px #a6632166, 0 1.5px 1px #fff5bb;\n    z-index: -1;\n}\n\n#scriptWindow .window-pageLink {\n    width: 100%;\n    height: var(--ze-tab-size);\n    border-radius: 14px;\n    color: #fff0cd;\n}\n\n#scriptWindow .ze-nav-icon {\n    width: 22px;\n    height: 22px;\n    filter: drop-shadow(0 1.5px 1px #9d532994);\n}\n#scriptWindow .window-pageLink:not(.is-active):hover { background: #ffec9942; }\n#scriptWindow .window-pageLink.is-active { color: #b75d1e; }\n#scriptWindow .ze-nav-items::after {\n    content: '';\n    position: absolute;\n    pointer-events: none;\n    top: var(--ze-tab-top);\n    inset-inline: var(--ze-tab-inset);\n    height: var(--ze-tab-size);\n    transform: translateY(calc(100% * var(--ze-active-tab, 0)));\n    border-radius: 14px;\n    background: linear-gradient(#ffed94, #ffe572 20%, #fbe070 90%, #f7ce62);\n    box-shadow: inset 0 1.5px 2px #fff7b6, inset 0 -1px 2px #d3863347,\n        0 1px 2px #99421157, 0 3px 6px #a34e1a7a;\n}\n@media (prefers-reduced-motion: no-preference) {\n    #scriptWindow .ze-nav-items::after { transition: transform 160ms cubic-bezier(.2, .75, .25, 1); }\n}\n#scriptWindow .window-pageLink.is-active .ze-nav-icon {\n    filter: drop-shadow(0 1.5px 1px #fff5a8);\n}\n\n#scriptWindow #window-display {\n    padding: 14px 14px 16px 12px;\n    scrollbar-color: #fff1c7 #eec866;\n    overscroll-behavior: contain;\n}\n#scriptWindow #window-display::-webkit-scrollbar-thumb { background: #fff1c7; }\n#scriptWindow .ze-home-actions { padding: 0; gap: 12px; }\n#scriptWindow .ze-home-actions .ze-action-button { min-height: 54px; }\n#scriptWindow .ze-home-empty {\n    display: grid;\n    justify-items: center;\n    gap: 10px;\n    margin: 0;\n    color: var(--ze-ink);\n    text-shadow: var(--ze-relief);\n}\n#scriptWindow .ze-home-empty::before {\n    content: '';\n    width: min(126px, 100%);\n    aspect-ratio: 7 / 4;\n    background: center / contain no-repeat var(--ze-idle-image);\n    filter: drop-shadow(0 3px 2px #9a531b45);\n}\n\n/* 将阴影留在按钮命中区域外。切片中间只延展平面，不缩放圆角和反光。 */\n#scriptWindow :is(.ze-action-button, .ze-setting-row, .ze-mute-row, .ze-speed-row, .ze-link-card, .ze-shortcut-help),\n.ze-dialog button.ze-dialog-button {\n    position: relative;\n    isolation: isolate;\n    box-sizing: border-box;\n    border: 0;\n    border-radius: 16px;\n    background: var(--ze-tint, #f2e7c7);\n    box-shadow: 0 2px 3px #a65d231f;\n}\n\n#scriptWindow :is(.ze-action-button, .ze-setting-row, .ze-mute-row, .ze-speed-row, .ze-link-card, .ze-shortcut-help)::after,\n.ze-dialog button.ze-dialog-button::after {\n    content: '';\n    position: absolute;\n    inset: 0;\n    z-index: -1;\n    pointer-events: none;\n    border-image: var(--ze-cap, var(--ze-cream-image)) 34 fill / 34px / 16px stretch;\n}\n\n#scriptWindow .ze-action-button, .ze-dialog button.ze-dialog-button {\n    --ze-cap: var(--ze-lime-image);\n    --ze-tint: var(--ze-green);\n    color: var(--ze-moss);\n    text-shadow: var(--ze-relief);\n    font: 900 18px/1.3 var(--ze-font);\n    letter-spacing: .04em;\n    -webkit-text-stroke: .032em;\n    min-height: 51px;\n    padding: 9px 8px;\n    margin: 0;\n    cursor: pointer;\n}\n\n#scriptWindow .showAnswerButton, #scriptWindow .ze-link-card {\n    --ze-cap: var(--ze-ivory-image);\n    --ze-tint: #fceed3;\n    color: var(--ze-blue);\n}\n\n#scriptWindow :is(.ze-copy-button, .ze-action-button[aria-pressed=\"true\"]) {\n    --ze-cap: var(--ze-apply-image);\n    --ze-tint: #fae785;\n    color: #a5581b;\n}\n\n#scriptWindow :is(.ze-action-button, .ze-link-card, .window-pageLink, #window-header button),\n.ze-dialog button.ze-dialog-button {\n    transition: transform 100ms ease-out, filter 100ms ease-out;\n}\n#scriptWindow button:enabled:hover,\n#scriptWindow .ze-link-card:hover, .ze-dialog button.ze-dialog-button:hover { filter: brightness(1.045); }\n#scriptWindow :is(button:enabled, .ze-link-card):active, .ze-dialog button.ze-dialog-button:active {\n    transform: translateY(2px) scale(.986);\n    filter: brightness(.96);\n}\n#scriptWindow .ze-action-button:disabled { opacity: .65; cursor: default; }\n\n#scriptWindow .ze-auto-answer-bolt::before,\n#scriptWindow .autoAnswerButton[aria-pressed=\"false\"]::before {\n    clip-path: polygon(51% 4%, 87% 4%, 64% 39%, 94% 39%, 34% 98%, 44% 56%, 12% 56%);\n}\n#scriptWindow #autoplay-button-id::before {\n    clip-path: path(\"M4 4C2 0 6 0 9 2L19 9Q22 11 19 14L8 21Q2 24 4 19L7 12Z\");\n}\n#scriptWindow .showAnswerButton::before {\n    clip-path: path(\"M1 4Q6 2 10 5V21Q6 18 1 19ZM12 5Q16 2 21 4V19Q16 18 12 21Z\");\n}\n#scriptWindow .showAnswerButton[aria-pressed=\"true\"]::before {\n    clip-path: inset(1px 3px round 4px);\n}\n#scriptWindow .ze-copy-button::before {\n    clip-path: polygon(0 0, 70% 0, 70% 15%, 16% 15%, 16% 70%, 0 70%, 0 0, 30% 30%, 100% 30%, 100% 100%, 30% 100%, 30% 30%);\n}\n#scriptWindow :is(.autoAnswerButton[aria-pressed=\"false\"], .showAnswerButton, .ze-copy-button, #autoplay-button-id)::before {\n    content: '';\n    display: inline-block;\n    vertical-align: -.23em;\n    margin-right: 8px;\n    width: 22px;\n    height: 22px;\n    background: currentColor;\n}\n\n#scriptWindow .autoAnswerButton[aria-pressed=\"true\"] {\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    gap: 6px;\n    padding: 6px 7px 13px;\n    font-size: 14px;\n    white-space: nowrap;\n}\n\n#scriptWindow .ze-auto-answer-bolt {\n    display: grid;\n    place-items: center;\n    flex: 0 0 23px;\n    height: 23px;\n    border-radius: 50%;\n    background: linear-gradient(#ffb32a, #ec7911);\n    box-shadow: inset 0 1px 1px #fff0a1, 0 2px 0 #bf6117, 0 3px 3px #a2531538;\n}\n#scriptWindow .ze-auto-answer-bolt::before {\n    content: '';\n    width: 16px;\n    height: 16px;\n    background: #fffbd8;\n}\n\n#scriptWindow .ze-auto-answer-track {\n    position: absolute;\n    inset: auto 18px 7px;\n    height: 5px;\n    border-radius: 8px;\n    background: #e9b54c;\n    box-shadow: inset 0 1px 2px #ad601e80, 0 1px 0 #fff6bd;\n    overflow: hidden;\n    pointer-events: none;\n}\n#scriptWindow .ze-auto-answer-track::before {\n    content: '';\n    display: block;\n    height: 100%;\n    width: calc(100% * var(--ze-answer-progress, 0));\n    border-radius: inherit;\n    background: linear-gradient(#b8f252, #82bf1a);\n    box-shadow: inset 0 -1px 1px #62811e80;\n    transition: width 180ms ease-out;\n}\n\n#scriptWindow .ze-auto-answer-count {\n    color: var(--ze-moss);\n    font-size: 12px;\n    font-variant-numeric: tabular-nums;\n    letter-spacing: normal;\n    white-space: nowrap;\n}\n\n@media (prefers-reduced-motion: reduce) {\n    #scriptWindow .ze-auto-answer-track::before { transition: none; }\n}\n\n#scriptWindow.ze-login-window #window-display { padding: 12px; }\n#scriptWindow #zerror-login-captcha {\n    display: flex;\n    flex-direction: column;\n    align-items: flex-start;\n    gap: 9px;\n    font-size: 13px;\n    line-height: 1.5;\n}\n#scriptWindow #zerror-login-captcha .ze-action-button {\n    margin: 0;\n    padding: 6px 12px;\n    font-size: inherit;\n}\n#scriptWindow :is(button, a, select, input):focus-visible {\n    outline: 2px solid #375b90;\n    outline-offset: 2px;\n}\n\n#scriptWindow .ze-links { display: grid; gap: 11px; }\n#scriptWindow .ze-link-card {\n    padding: 11px 12px;\n    display: grid;\n    grid-template-columns: 28px 1fr 16px;\n    align-items: center;\n    gap: 3px 9px;\n    text-decoration: none;\n    text-shadow: var(--ze-relief);\n}\n#scriptWindow .ze-link-card .ze-link-icon {\n    grid-row: 1 / 3;\n    width: 28px;\n    height: 28px;\n    border-radius: 9px;\n}\n#scriptWindow .ze-link-card strong { font: 900 15px/1.3 var(--ze-font); }\n#scriptWindow :is(.ze-link-desc, .ze-link-tags, .ze-link-badge) {\n    grid-column: 2;\n    color: var(--ze-pencil);\n    font: 600 12px/1.45 var(--ze-font);\n    overflow-wrap: anywhere;\n}\n#scriptWindow .ze-link-arrow {\n    grid-column: 3;\n    grid-row: 1 / 3;\n    width: 16px;\n    stroke-width: 3;\n}\n#scriptWindow .ze-link-tags { display: flex; flex-wrap: wrap; gap: 3px 6px; }\n#scriptWindow .ze-link-badge {\n    justify-self: start;\n    padding: 2px 7px;\n    border-radius: 7px;\n    background: var(--ze-green-soft);\n    color: var(--ze-moss);\n}\n\n#scriptWindow .ze-user-avatar { box-shadow: var(--ze-raised); }\n#scriptWindow #userInfoContainer { padding: 0 6px; text-shadow: var(--ze-relief); }\n#scriptWindow #userTextContainer { gap: 1px; }\n#scriptWindow #username { font-weight: 900; font-size: 16px; }\n#scriptWindow #createTime { color: var(--ze-pencil); font-size: 12px; }\n\n#scriptWindow :is(#username, #createTime) { font-family: inherit; overflow-wrap: anywhere; }\n#scriptWindow #imgContainer { align-items: center; gap: 4px; }\n#scriptWindow #imgContainer > img {\n    width: 46%;\n    height: auto;\n    object-fit: contain;\n    border-radius: 9px;\n    box-shadow: 0 0 0 1px var(--ze-shadow), 1px 2px 0 var(--ze-shadow);\n}\n#scriptWindow #imgContainer > div {\n    display: grid;\n    flex: 1;\n    min-width: 0;\n    text-align: center;\n    justify-items: center;\n    font-size: 12px;\n    text-wrap: balance;\n}\n#scriptWindow #imgContainer p { margin: 2px 0; }\n#scriptWindow .ze-login-account { color: var(--ze-moss); font-size: 15px; }\n#scriptWindow .cssbuttons-io-button {\n    background: var(--ze-paper);\n    border: 0;\n    border-radius: 11px;\n    padding-left: 8px;\n    color: inherit;\n    box-shadow: var(--ze-raised);\n}\n#scriptWindow .cssbuttons-io-button .icon { background: var(--ze-green); }\n#scriptWindow .cssbuttons-io-button :is(.icon svg, .VerificationCode) { color: var(--ze-ink); }\n#scriptWindow .cssbuttons-io-button .circle { background: var(--ze-ink); }\n#scriptWindow .cssbuttons-io-button .shadow { background: var(--ze-moss); opacity: .25; }\n\n#scriptWindow :is(.ze-setting-row, .ze-mute-row, .ze-speed-row) {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px;\n    min-height: 50px;\n    padding: 6px 8px 6px 13px;\n    font: 800 14px/1.35 var(--ze-font);\n    text-shadow: var(--ze-relief);\n    -webkit-text-stroke: .018em;\n}\n\n#scriptWindow .ze-setting-icon { flex: none; width: 17px; height: 17px; }\n#scriptWindow .ze-setting-help {\n    display: grid;\n    place-items: center;\n    width: 22px;\n    height: 26px;\n    margin: 0 0 0 -3px;\n    padding: 0;\n    border: 0;\n    background: none;\n    color: var(--ze-pencil);\n    cursor: pointer;\n}\n#scriptWindow .ze-setting-help-icon { width: 17px; }\n#scriptWindow .ze-setting-help:is(:hover, [aria-expanded=\"true\"]) path:first-child { fill: var(--ze-green); }\n#scriptWindow #ze-speed-hint {\n    margin: 8px 0;\n    padding: 7px 10px;\n    border-radius: 10px;\n    background: var(--ze-warning);\n    color: var(--ze-warning-ink);\n    font: 600 12px/1.55 var(--ze-font);\n}\n\n#scriptWindow .ze-answer-interval { margin-top: 11px; }\n\n/* 两行共用开关的底槽与浅色键面。原生控件保留完整的焦点和点击区域。 */\n#scriptWindow .ze-value-control, #scriptWindow .ze-switch {\n    position: relative;\n    flex: 0 0 75px;\n    height: 37px;\n    margin: 0 0 0 auto;\n}\n#scriptWindow .ze-value-control, #scriptWindow .ze-switch .ze-switch-track {\n    border-radius: 15px;\n    background: var(--ze-track);\n    box-shadow: inset 0 2px 3px #71563350, 0 1px 1px #fff9e5;\n}\n#scriptWindow .ze-value-control::before {\n    content: '';\n    position: absolute;\n    inset: 3px;\n    border-radius: 12px;\n    background: var(--ze-paper);\n    box-shadow: var(--ze-raised);\n    pointer-events: none;\n}\n#scriptWindow .ze-value-control :is(input, select) {\n    position: relative;\n    box-sizing: border-box;\n    appearance: none;\n    display: block;\n    width: 100%;\n    height: 100%;\n    min-width: 0;\n    margin: 0;\n    padding: 0 28px 0 6px;\n    border: 0;\n    border-radius: inherit;\n    background: transparent;\n    box-shadow: none;\n    text-align: center;\n    text-align-last: center;\n    font: 900 16px/1 var(--ze-font);\n    font-variant-numeric: tabular-nums;\n    color: var(--ze-blue);\n    text-shadow: 0 1px 1px #fff;\n    -webkit-text-stroke: .02em;\n}\n#scriptWindow .ze-value-control input { appearance: textfield; }\n#scriptWindow .ze-answer-interval input { cursor: ew-resize; }\n#scriptWindow .ze-answer-interval .ze-value-control:active::before {\n    background: #fff5d7;\n    box-shadow: inset 0 2px 3px #71563330;\n}\n#scriptWindow .ze-value-control input::-webkit-inner-spin-button,\n#scriptWindow .ze-value-control input::-webkit-outer-spin-button {\n    -webkit-appearance: none;\n    margin: 0;\n}\n#scriptWindow .ze-value-control .ze-unit,\n#scriptWindow .ze-speed-row .ze-value-control::after {\n    position: absolute;\n    inset: 0 8px 0 auto;\n    width: 22px;\n    display: grid;\n    place-items: center;\n    color: var(--ze-pencil);\n    font: 800 13px/1 var(--ze-font);\n    pointer-events: none;\n}\n#scriptWindow .ze-speed-row .ze-value-control::after {\n    content: '';\n    background: center / 12px 9px no-repeat url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 9'%3E%3Cpath fill='%2380644b' d='M1.6 1h8.8q1.9 0 1 1.7L7.1 7.6q-1.1 1.2-2.2 0L.6 2.7Q-.3 1 1.6 1Z'/%3E%3C/svg%3E\");\n}\n#scriptWindow .ze-speed-row select { cursor: pointer; }\n#scriptWindow .ze-value-control:hover::before { background: #fff8e3; }\n#scriptWindow .ze-value-control:focus-within::before { background: #fff9e9; }\n#scriptWindow .ze-value-control input:focus {\n    outline: 2px solid transparent;\n}\n#scriptWindow .ze-value-control input:focus + .ze-unit {\n    color: var(--ze-blue);\n}\n#scriptWindow .ze-value-control select:focus-visible {\n    outline: 2px solid #b67420;\n    outline-offset: 1px;\n}\n#scriptWindow .ze-speed-row option { color: #385881; background: #fff9e8; }\n\n/* 浏览器负责弹层定位、键盘选择和关闭。旧版浏览器保留原生菜单。 */\n@supports (appearance: base-select) and selector(::picker(select)) {\n    #scriptWindow .ze-speed-row select,\n    #scriptWindow .ze-speed-row select::picker(select) {\n        appearance: base-select;\n    }\n\n    #scriptWindow .ze-speed-row select {\n        display: flex;\n        align-items: center;\n        justify-content: center;\n    }\n    #scriptWindow .ze-speed-row select::picker-icon { display: none; }\n    #scriptWindow .ze-speed-row .ze-value-control:has(select:open)::after { transform: rotate(180deg); }\n\n    #scriptWindow .ze-speed-row select::picker(select) {\n        box-sizing: border-box;\n        inline-size: anchor-size(width);\n        margin-block: 8px;\n        padding: 5px;\n        border: 0;\n        border-radius: 16px;\n        background: linear-gradient(115deg, #fff4d8, #f9e8be);\n        box-shadow: inset 0 2px 2px #fffbe8, inset 0 -2px 2px #c084383d,\n            0 2px 4px #874a1f55, 0 7px 13px #5c361937;\n        overscroll-behavior: contain;\n        scrollbar-width: thin;\n    }\n    #scriptWindow .ze-speed-row option {\n        display: flex;\n        align-items: center;\n        justify-content: space-between;\n        box-sizing: border-box;\n        min-height: 32px;\n        padding: 0 10px;\n        border-radius: 11px;\n        background: transparent;\n        color: var(--ze-blue);\n        font: 900 16px/1 var(--ze-font);\n        text-shadow: var(--ze-relief);\n        cursor: pointer;\n    }\n    #scriptWindow .ze-speed-row option::checkmark {\n        content: '';\n        order: 1;\n        width: 15px;\n        height: 14px;\n        background: currentColor;\n        clip-path: var(--ze-tick);\n    }\n    #scriptWindow .ze-speed-row option:hover { background: #f6dda0; }\n    #scriptWindow .ze-speed-row option:checked {\n        color: #965019;\n        background: linear-gradient(#ffe889, #ffda5d);\n        box-shadow: var(--ze-raised);\n    }\n    #scriptWindow .ze-speed-row option:focus-visible {\n        outline: 2px solid #b47220;\n        outline-offset: -2px;\n    }\n}\n\n#scriptWindow .ze-shortcut-help {\n    margin-top: 12px;\n    padding: 11px 12px 14px;\n    text-shadow: var(--ze-relief);\n}\n#scriptWindow .ze-shortcut-help h3 {\n    display: flex;\n    align-items: center;\n    gap: 5px;\n    color: var(--ze-ink);\n    font: 800 14px/1.4 var(--ze-font);\n    margin: 0 0 9px;\n    padding: 0;\n}\n#scriptWindow .ze-keyboard { width: 20px; height: 17px; }\n#scriptWindow .ze-shortcut-help dl { margin: 0; display: grid; gap: 9px; }\n#scriptWindow .ze-shortcut-help dl > div {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 4px;\n    font: 600 12px/1.5 var(--ze-font);\n}\n#scriptWindow .ze-shortcut-help :is(dt,dd) { margin: 0; padding: 0; }\n#scriptWindow .ze-shortcut-help dd { white-space: nowrap; }\n#scriptWindow .ze-shortcut-help kbd {\n    display: inline-block;\n    padding: 2px 6px;\n    border-radius: 7px;\n    background: var(--ze-paper);\n    color: var(--ze-blue);\n    font: 800 11px/1.45 var(--ze-font);\n    box-shadow: var(--ze-raised);\n}\n\n/* 开关保持原生复选框的键盘行为，滑块本身不占用点击事件。 */\n#scriptWindow .ze-switch { cursor: pointer; }\n#scriptWindow .ze-switch input {\n    position: absolute;\n    inset: 0;\n    width: 100%;\n    height: 100%;\n    margin: 0;\n    opacity: 0;\n    cursor: pointer;\n}\n#scriptWindow .ze-switch .ze-switch-track {\n    position: absolute;\n    inset: 0;\n    pointer-events: none;\n}\n#scriptWindow .ze-switch .ze-switch-track::before {\n    content: 'OFF';\n    position: absolute;\n    inset: 3px auto 3px 3px;\n    width: 46px;\n    display: grid;\n    place-items: center;\n    font: 900 14px/1 var(--ze-font);\n    letter-spacing: -.02em;\n    -webkit-text-stroke: .04em;\n    text-shadow: 0 1px 1px white;\n    color: #76716e;\n    background: var(--ze-paper);\n    border-radius: 12px;\n    box-shadow: var(--ze-raised);\n}\n#scriptWindow .ze-switch input:checked + .ze-switch-track { background: #96c728; }\n#scriptWindow .ze-switch input:checked + .ze-switch-track::before {\n    content: 'ON';\n    color: var(--ze-moss);\n    transform: translateX(23px);\n}\n#scriptWindow .ze-switch input:focus-visible + .ze-switch-track { outline: 2px solid var(--ze-blue); outline-offset: 2px; }\n@media (prefers-reduced-motion: no-preference) {\n    #scriptWindow .ze-switch .ze-switch-track { transition: background 150ms ease; }\n    #scriptWindow .ze-switch .ze-switch-track::before { transition: transform 150ms ease-out; }\n}\n\n#ze-notifications .ze-notification-mark::before {\n    content: '';\n    display: block;\n    width: 14px;\n    height: 13px;\n    background: var(--ze-moss);\n    clip-path: var(--ze-tick);\n}\n\n\ndialog.ze-dialog {\n    position: fixed;\n    inset: 0;\n    z-index: 10001;\n    box-sizing: border-box;\n    width: min(var(--ze-dialog-width, 420px), calc(100% - 36px));\n    max-width: none;\n    max-height: min(640px, calc(100vh - 36px));\n    max-height: min(640px, calc(100dvh - 36px));\n    margin: auto;\n    padding: 0;\n    overflow: hidden;\n    color: var(--ze-ink);\n    background: var(--ze-paper);\n    border: none;\n    box-shadow: var(--ze-panel-shadow);\n    text-align: start;\n    font-size: 14px;\n    line-height: 1.55;\n}\n\ndialog.ze-dialog[open] {\n    display: flex;\n    flex-direction: column;\n    animation: ze-pop-in 220ms ease-out;\n}\n\ndialog.ze-dialog::backdrop { background: #34271f55; }\ndialog.ze-dialog:focus-visible { outline: 2px dashed var(--ze-moss); outline-offset: 6px; }\n\n.ze-dialog .ze-dialog-header {\n    position: relative;\n    display: flex;\n    align-items: center;\n    flex: none;\n    min-height: var(--ze-header-height);\n    box-sizing: border-box;\n    text-align: center;\n    padding: 10px 58px;\n}\n\n.ze-dialog .ze-dialog-heading {\n    min-width: 0;\n    margin: 0;\n    padding: 0;\n    font: 900 18px/1.4 var(--ze-font);\n    overflow-wrap: anywhere;\n}\n\n.ze-dialog .ze-dialog-body {\n    min-height: 0;\n    padding: 16px 18px;\n    overflow: auto;\n    overscroll-behavior: contain;\n    scrollbar-color: var(--ze-rule) transparent;\n    overflow-wrap: anywhere;\n}\n\n.ze-dialog .ze-dialog-body p { margin: 0; color: inherit; }\n.ze-dialog .ze-dialog-body p + p { margin-top: 8px; }\n.ze-dialog .ze-dialog-body p:empty { display: none; }\n.ze-dialog .ze-dialog-body a { color: var(--ze-moss); text-decoration: underline; text-underline-offset: 2px; }\n\n.ze-dialog .ze-dialog-actions {\n    display: flex;\n    flex: none;\n    flex-wrap: wrap;\n    justify-content: flex-end;\n    gap: 9px;\n    padding: 10px 18px 14px;\n    background: #f8d77a;\n}\n\n.ze-dialog .ze-dialog-actions:empty { display: none; }\n.ze-dialog .ze-dialog-actions > button.ze-dialog-button:first-child:not(:only-child) { margin-inline-end: auto; }\n\n.ze-dialog button.ze-dialog-button {\n    --ze-cap: var(--ze-ivory-image);\n    --ze-tint: var(--ze-paper);\n    color: var(--ze-blue);\n    min-height: 40px;\n    padding: 7px 21px;\n    font-size: 15px;\n}\n.ze-dialog button.ze-dialog-button-primary {\n    --ze-cap: var(--ze-lime-image);\n    --ze-tint: var(--ze-green);\n    color: var(--ze-moss);\n}\n.ze-dialog :is(button, a, input):focus-visible { outline: 2px dashed var(--ze-moss); outline-offset: 3px; }\n\n.ze-dialog.ze-task-dialog { --ze-dialog-width: 560px; }\n.ze-task-dialog .ze-task-selection {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 9px;\n    margin-inline-end: auto;\n}\n.ze-task-dialog .ze-task-selection button.ze-dialog-button {\n    --ze-cap: var(--ze-apply-image);\n    --ze-tint: #fae785;\n    color: #8b4819;\n    padding-inline: 12px;\n    font-size: 14px;\n    min-width: 84px;\n}\n.ze-task-dialog .ze-task-selection [role=\"status\"] {\n    margin-inline-start: 3px;\n    font: 700 13px/1.4 var(--ze-font);\n    font-variant-numeric: tabular-nums;\n    white-space: nowrap;\n}\n.ze-task-dialog .ze-dialog-actions button:disabled {\n    cursor: default;\n    opacity: .6;\n    filter: saturate(.35);\n    transform: none;\n}\n@media (max-width: 565px) {\n    .ze-task-dialog .ze-task-selection { flex-basis: 100%; }\n    .ze-task-dialog .ze-task-selection [role=\"status\"] { margin-inline-start: auto; }\n    .ze-task-dialog .ze-dialog-actions > button:not(.ze-dialog-button-primary) { margin-inline-end: auto; }\n}\n.ze-task-dialog .ze-dialog-body {\n    background: var(--ze-surface);\n    scrollbar-width: thin;\n    scrollbar-color: #cf8a29 transparent;\n}\n.ze-task-dialog .ze-dialog-body:focus-visible {\n    outline: 1px solid #c482253d;\n    outline-offset: -1px;\n}\n@supports selector(::-webkit-scrollbar) {\n    .ze-task-dialog .ze-dialog-body {\n        scrollbar-width: auto;\n        scrollbar-color: auto;\n        scrollbar-gutter: stable;\n        padding-inline-end: 6px;\n    }\n    .ze-task-dialog .ze-dialog-body::-webkit-scrollbar {\n        width: 18px;\n        background: transparent;\n    }\n    .ze-task-dialog .ze-dialog-body::-webkit-scrollbar-track,\n    .ze-task-dialog .ze-dialog-body::-webkit-scrollbar-thumb {\n        border-inline: 5px solid transparent;\n        border-radius: 10px;\n        background-clip: padding-box;\n    }\n    .ze-task-dialog .ze-dialog-body::-webkit-scrollbar-track {\n        margin-block: 12px;\n        background-color: #ae681422;\n    }\n    .ze-task-dialog .ze-dialog-body::-webkit-scrollbar-thumb {\n        min-height: 38px;\n        background-color: #d8942d;\n        background-image: linear-gradient(90deg, #fff4b950, transparent 75%);\n        box-shadow: inset 0 1px 1px #fff1bc99, inset 0 -1px 2px #93511455;\n    }\n    .ze-task-dialog .ze-dialog-body::-webkit-scrollbar-thumb:hover { background-color: #bd751b; }\n    .ze-task-dialog .ze-dialog-body::-webkit-scrollbar-thumb:active { background-color: #ac6118; }\n}\n.ze-task-dialog .ze-task-group > strong { font: 800 15px/1.5 var(--ze-font); }\n.ze-task-dialog .ze-task-group + .ze-task-group { margin-top: 15px; }\n.ze-task-dialog .ze-task-children { margin-top: 7px; }\n.ze-task-dialog .ze-task-children .ze-task-children { padding-inline-start: 12px; }\n\n.ze-task-dialog .ze-task-choice {\n    display: block;\n    position: relative;\n    margin: 7px 0 0;\n    padding: 9px 12px;\n    border-radius: 13px;\n    color: inherit;\n    font: 600 14px/1.55 var(--ze-font);\n    background: #f9edce;\n    box-shadow: var(--ze-raised);\n    cursor: pointer;\n}\n\n.ze-task-dialog .ze-task-choice:hover { background: #fff6dc; }\n.ze-task-dialog .ze-task-choice:has(:checked) {\n    background: linear-gradient(100deg, #e8f6ba, #f7f3cf);\n}\n/* 保留原生勾选和键盘操作，把图形画在文字旁，避免叠加站点的复选框皮肤。 */\n.ze-task-dialog .ze-task-choice > .task-checkbox {\n    position: absolute;\n    inset: 10px auto auto 12px;\n    width: 20px;\n    height: 20px;\n    margin: 0;\n    opacity: 0;\n    cursor: pointer;\n}\n.ze-task-dialog .task-checkbox + span {\n    display: grid;\n    grid-template-columns: 20px minmax(0, 1fr);\n    gap: 9px;\n}\n.ze-task-dialog .task-checkbox + span::before {\n    content: '';\n    height: 20px;\n    margin-top: 1px;\n    border-radius: 7px;\n    background: #efdfbb;\n    box-shadow: inset 0 1px 3px #80511d75, 0 1px 1px #fffdf2;\n}\n.ze-task-dialog .task-checkbox:checked + span::before {\n    background: center / 16px 16px no-repeat url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M2.5 8.3l3.7 3.8L13.5 4' fill='none' stroke='%233b6012' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\"),\n        linear-gradient(#c6f86a, #a8dd42);\n    box-shadow: inset 0 1px 1px #f5ffbd, inset 0 -2px 2px #688e2a55, 0 1px 3px #74551655;\n}\n.ze-task-dialog .task-checkbox:focus-visible + span::before {\n    outline: 2px solid var(--ze-blue);\n    outline-offset: 2px;\n}\n\n@media (forced-colors: active) {\n    .ze-task-dialog .ze-task-choice > .task-checkbox { opacity: 1; }\n    .ze-task-dialog .task-checkbox + span::before { visibility: hidden; }\n\n    #scriptWindow .ze-value-control :is(input, select) { border: 1px solid ButtonText; }\n    #scriptWindow .ze-speed-row .ze-value-control::after { display: none; }\n    #scriptWindow .ze-value-control select { appearance: auto; padding: 0 4px; }\n    #scriptWindow .ze-speed-row select::picker(select) { appearance: auto; }\n    #scriptWindow .ze-switch .ze-switch-track, #scriptWindow .ze-switch .ze-switch-track::before,\n    #scriptWindow .window-pageLink.is-active, #scriptWindow .ze-action-button { outline: 1px solid ButtonText; }\n    #scriptWindow .ze-nav-icon { color: ButtonText; }\n}\n\n.ze-dialog .ze-dialog-progress {\n    display: block;\n    width: 100%;\n    height: 14px;\n    margin: 9px 0;\n    --ze-hatching: repeating-linear-gradient(114deg, transparent 0 5px, #ffffff45 6px 7px) var(--ze-leaf);\n    accent-color: var(--ze-moss);\n}\n\n.ze-dialog .ze-dialog-progress[value] {\n    appearance: none;\n    overflow: hidden;\n    background: var(--ze-track);\n    border: 1px solid var(--ze-rule);\n    border-radius: 6px;\n}\n\n.ze-dialog .ze-dialog-progress::-webkit-progress-bar { background: var(--ze-track); }\n.ze-dialog .ze-dialog-progress::-webkit-progress-value { background: var(--ze-hatching); }\n.ze-dialog .ze-dialog-progress::-moz-progress-bar { background: var(--ze-hatching); }\n\n#ze-notifications {\n    position: fixed;\n    top: max(14px, env(safe-area-inset-top));\n    right: max(14px, env(safe-area-inset-right));\n    z-index: 10002;\n    display: grid;\n    gap: 10px;\n    width: min(320px, calc(100% - 36px));\n    pointer-events: none;\n}\n\n#ze-notifications .ze-notification {\n    display: grid;\n    grid-template-columns: auto minmax(0, 1fr);\n    align-items: center;\n    gap: 10px;\n    padding: 11px 13px;\n    color: var(--ze-ink);\n    background: var(--ze-paper);\n    border: 0;\n    border-radius: 12px;\n    box-shadow: var(--ze-raised);\n    font-size: 13px;\n    line-height: 1.45;\n    overflow-wrap: anywhere;\n    animation: ze-pop-in 220ms ease-out;\n}\n\n#ze-notifications .ze-notification-mark {\n    display: grid;\n    place-items: center;\n    width: 22px;\n    height: 22px;\n    color: var(--ze-moss);\n    background: var(--ze-green);\n    border: 0;\n    border-radius: 50%;\n    font-weight: 700;\n}\n\n#ze-notifications .ze-notification-error .ze-notification-mark { color: var(--ze-error-ink); background: var(--ze-error); }\n#ze-notifications .ze-notification-error .ze-notification-mark::before {\n    background: var(--ze-error-ink);\n    clip-path: polygon(42% 0, 67% 1%, 56% 64%, 38% 65%, 36% 78%, 57% 78%, 57% 100%, 32% 98%, 36% 78%, 38% 65%);\n}\n.ze-answer-note-header strong,\n.ze-blank-answer-summary > strong,\n#ze-notifications .ze-notification strong {\n    display: inline-block;\n    font: 700 14px/1.45 var(--ze-font);\n    overflow-wrap: anywhere;\n}\n#ze-notifications .ze-notification p { margin: 3px 0 0; color: inherit; }\n\n@media (prefers-reduced-motion: reduce) {\n    #scriptWindow,\n    dialog.ze-dialog[open],\n    #ze-notifications .ze-notification { animation: none; }\n    #scriptWindow :is(.ze-action-button, .ze-link-card, .window-pageLink, #window-header button),\n    .ze-dialog button.ze-dialog-button { transition: none; }\n}\n",
    document.head.appendChild(style), function() {
      if (!/(^|\.)zjlll\.cn$/i.test(window.location.hostname)) return !1;
      const {dialog: dialog, body: body, actions: actions} = createDialog("在浙学助手无法在当前网站运行");
      return body.innerHTML = '\n        <p>请使用<strong>浙江省全民终身学习公共服务平台自动播放</strong>脚本。</p>\n        <p><a href="https://scriptcat.org/zh-CN/script-show-page/4095" target="_blank" rel="noopener noreferrer">在脚本站查看</a></p>\n    ', 
      actions.append(createDialogButton("确定", (() => dialog.close()), {
        primary: !0
      })), document.body.append(dialog), dialog.show(), !0;
    }()) return;
    isLoginPage || async function(fontName, fontUrl) {
      try {
        const fontFace = new FontFace(fontName, `url(${fontUrl})`), loadedFont = await fontFace.load();
        return document.fonts.add(loadedFont), window[`${fontName}Loaded`] = !0, console.log(`字体 ${fontName} 加载成功`), 
        !0;
      } catch (error) {
        return console.error(`字体加载失败: ${error}`), !1;
      }
    }("SmileySans-Oblique", "https://fastly.jsdelivr.net/gh/Miaozeqiu/fontRepository/SmileySans-Oblique.ttf.ec5470fd.woff2").then((success => {
      success && (document.body.style.fontFamily = "SmileySans-Oblique, sans-serif");
    }));
    const loginState = runtime.loginState, routeGuard = runtime.routeGuard;
    function stopAllAutoPlay(reason) {
      console.log("[ZE自动播放] 停止：", reason), stopAutoPlay(), function() {
        autoPlay_isRunning = !1, cancelWait && cancelWait();
        const video = document.querySelector("video");
        video && video.pause();
      }();
    }
    isLoginPage || function() {
      try {
        unsafeWindow.copyText = copyText;
      } catch (e) {
        window.copyText = copyText;
      }
    }();
    const windowRoot = document.createElement("div");
    windowRoot.id = "scriptWindow-root";
    const windowDiv = document.createElement("div");
    function applyWindowPosition({left: left, top: top}) {
      windowRoot.style.setProperty("--ze-left", `${Math.max(0, Number(left) || 0)}px`), 
      windowRoot.style.setProperty("--ze-top", `${Math.max(0, Number(top) || 0)}px`);
    }
    windowDiv.id = "scriptWindow", isLoginPage && windowDiv.classList.add("ze-login-window"), 
    applyWindowPosition(settings.position);
    const header = document.createElement("div");
    header.id = "window-header";
    const title = document.createElement("div");
    title.className = "ze-window-title", title.innerHTML = `${pluginIcon}<span>在浙学助手</span>`;
    const scriptVersion = "undefined" != typeof GM_info && GM_info.script ? GM_info.script.version : "";
    if (scriptVersion) {
      const version = document.createElement("small");
      version.textContent = `v${scriptVersion}`, title.appendChild(version);
    }
    header.appendChild(title);
    const minimizeButton = document.createElement("button");
    minimizeButton.type = "button", minimizeButton.setAttribute("aria-label", "最小化"), 
    minimizeButton.setAttribute("aria-expanded", "true"), minimizeButton.setAttribute("aria-controls", "window-content"), 
    minimizeButton.innerHTML = '\n          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">\n              <path d="M0 0h24v24H0V0z" fill="none"></path>\n              <path d="M19 13H5v-2h14v2z"></path>\n          </svg>\n      ', 
    header.appendChild(minimizeButton);
    const contentDiv = document.createElement("div");
    contentDiv.id = "window-content";
    let isMinimized = !1;
    const navBar = document.createElement("div");
    navBar.id = "window-navBar";
    const navItems = document.createElement("div");
    navItems.className = "ze-nav-items", navBar.appendChild(navItems);
    let pageAnimation, currentPage = null, refreshHomeActions = () => {};
    function syncNav(pageId) {
      navItems.querySelectorAll(".window-pageLink").forEach(((el, index) => {
        const active = el.dataset.page === pageId;
        active && navItems.style.setProperty("--ze-active-tab", index), el.classList.toggle("is-active", active), 
        el.setAttribute("aria-current", active ? "page" : "false");
      }));
    }
    [ {
      id: "home",
      label: "首页",
      icon: icons.home
    }, {
      id: "settings",
      label: "设置",
      icon: icons.settings
    }, {
      id: "links",
      label: "链接",
      icon: icons.links
    } ].forEach((page => {
      const pageLink = document.createElement("button");
      pageLink.type = "button", pageLink.className = "window-pageLink", pageLink.dataset.page = page.id, 
      pageLink.title = page.label, pageLink.setAttribute("aria-label", page.label), pageLink.appendChild(createIcon(page.icon, {
        class: "ze-nav-icon"
      })), pageLink.addEventListener("click", (() => function(pageId) {
        if (currentPage === pageId) return;
        const renderers = {
          home: renderHomePage,
          settings: renderSettingsPage,
          links: renderLinksPage
        };
        pageAnimation?.cancel(), renderers[pageId](), displayArea.scrollTop = 0, window.matchMedia("(prefers-reduced-motion: reduce)").matches || (pageAnimation = displayArea.animate?.([ {
          opacity: .45
        }, {
          opacity: 1
        } ], {
          duration: 160,
          easing: "ease-out"
        }));
      }(page.id))), navItems.appendChild(pageLink);
    }));
    const displayArea = document.createElement("div");
    displayArea.id = "window-display";
    const captchaPanel = isLoginPage ? document.createElement("div") : null;
    if (contentDiv.append(navBar, displayArea), function({style: style, root: root, panel: panel, header: header, content: content, reset: reset}) {
      const observer = new MutationObserver(repair);
      function repair() {
        if (!document.head || !document.body) return;
        const missing = !(root.isConnected && panel.isConnected && header.isConnected && content.isConnected);
        if (!missing && style.isConnected) return !1;
        observer.disconnect(), style.isConnected || document.head.append(style), header.parentNode !== panel && panel.prepend(header), 
        content.parentNode !== panel && panel.append(content), panel.parentNode !== root && root.append(panel), 
        root.isConnected || document.body.append(root);
        for (const node of [ document.documentElement, document.head, document.body, root, panel ]) observer.observe(node, {
          childList: !0
        });
        return missing;
      }
      function restore(resetPosition = !0) {
        repair(), root.hidden = panel.hidden = !1;
        for (const node of [ root, panel ]) for (const prop of [ "display", "visibility", "opacity" ]) node.style.removeProperty(prop);
        resetPosition && reset();
      }
      let holdTimer;
      repair(), window.addEventListener("pageshow", repair);
      const clearHold = () => clearTimeout(holdTimer), isF9 = event => "F9" === event.key || "F9" === event.code || 120 === event.keyCode;
      window.addEventListener("keydown", (event => {
        !isF9(event) || event.ctrlKey || event.altKey || event.metaKey || (event.preventDefault(), 
        event.repeat || (clearHold(), event.shiftKey || repair() || root.hidden || panel.hidden ? restore() : ("none" === panel.style.display || !1 === panel.checkVisibility?.({
          checkOpacity: !0,
          checkVisibilityCSS: !0
        }) ? restore(!1) : panel.style.display = "none", holdTimer = setTimeout(restore, 800))));
      }), !0), window.addEventListener("keyup", (event => {
        isF9(event) && clearHold();
      }), !0), window.addEventListener("blur", clearHold), window.addEventListener("pagehide", (event => {
        clearHold(), event.persisted || observer.disconnect();
      }));
    }({
      style: style,
      root: windowRoot,
      panel: windowDiv,
      header: header,
      content: contentDiv,
      reset() {
        isMinimized && minimizeButton.click();
        const position = {
          left: 10,
          top: 10
        };
        applyWindowPosition(position), settings.position = position, displayArea.childElementCount || renderHomePage();
      }
    }), "undefined" != typeof ResizeObserver) {
      const panelResize = new ResizeObserver((entries => {
        if (windowDiv.offsetWidth) for (const entry of entries) {
          const property = entry.target === navItems ? "--ze-nav-height" : "--ze-page-height", height = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
          contentDiv.style.setProperty(property, `${height}px`);
        }
      }));
      panelResize.observe(navItems, {
        box: "border-box"
      }), panelResize.observe(displayArea, {
        box: "border-box"
      });
    }
    let homeRefreshPending = !1;
    const pageObserver = new MutationObserver((mutations => {
      "home" !== currentPage || homeRefreshPending || mutations.every((({target: target}) => windowRoot.contains(target))) || (homeRefreshPending = !0, 
      requestAnimationFrame((() => {
        homeRefreshPending = !1, "home" === currentPage && refreshHomeActions();
      })));
    }));
    isLoginPage || pageObserver.observe(document.documentElement, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: [ "class", "hidden", "style" ]
    }), window.addEventListener("pagehide", (event => {
      event.persisted || pageObserver.disconnect();
    })), minimizeButton.addEventListener("click", (() => {
      isMinimized = !isMinimized, contentDiv.inert = isMinimized, "undefined" == typeof ResizeObserver && (contentDiv.hidden = isMinimized), 
      isMinimized ? (minimizeButton.setAttribute("aria-label", "展开"), minimizeButton.innerHTML = '\n          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">\n              <path d="M0 0h24v24H0V0z" fill="none"></path>\n              <path d="M18 4H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H6V6h12v12z" fill="white"></path>\n          </svg>\n      ') : (minimizeButton.setAttribute("aria-label", "最小化"), 
      minimizeButton.innerHTML = '\n          <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24">\n              <path d="M0 0h24v24H0V0z" fill="none"></path>\n              <path d="M19 13H5v-2h14v2z" fill="white"></path>\n          </svg>\n      '), 
      minimizeButton.setAttribute("aria-expanded", String(!isMinimized));
    }));
    let offsetX, offsetY, isDragging = !1;
    function onMouseMove(e) {
      isDragging && applyWindowPosition({
        left: e.clientX - offsetX,
        top: e.clientY - offsetY
      });
    }
    function onMouseUp() {
      isDragging = !1, document.removeEventListener("mousemove", onMouseMove), document.removeEventListener("mouseup", onMouseUp);
      const position = {
        left: windowDiv.offsetLeft,
        top: windowDiv.offsetTop
      };
      applyWindowPosition(position), settings.position = position;
    }
    function findVideo() {
      return [ ...document.querySelectorAll("video") ].find((video => !1 !== video.checkVisibility?.()));
    }
    function createSwitch(name, checked) {
      const label = document.createElement("label");
      label.className = "ze-switch";
      const input = document.createElement("input");
      input.type = "checkbox", input.setAttribute("aria-label", name), input.checked = checked;
      const track = document.createElement("span");
      return track.className = "ze-switch-track", track.setAttribute("aria-hidden", "true"), 
      label.append(input, track), {
        label: label,
        input: input
      };
    }
    function toggleMute(event) {
      const video = findVideo();
      video && (video.muted = event.currentTarget.checked, settings.mute = video.muted);
    }
    function renderLinksPage() {
      currentPage = "links", syncNav("links"), displayArea.innerHTML = "";
      const links = [ {
        name: "官网",
        desc: "使用文档与题库",
        href: "https://pages.zaizhexue.top/",
        icon: "site"
      }, {
        name: "GitHub",
        desc: "源码仓库",
        href: "https://github.com/Miaozeqiu/ZjoocEasyJS",
        icon: "github"
      }, {
        name: "OCS 网课助手",
        tags: [ "学习通", "智慧树", "中国大学MOOC", "雨课堂（更新中）", "职教云", "智慧职教" ],
        href: "https://docs.ocsjs.com/",
        icon: "ocs"
      }, {
        name: "ZE 题库",
        desc: "ZError AI 在线题库",
        badge: "OCS 官方授权",
        href: "https://tiku.zerror.cc",
        icon: "tiku"
      } ], root = document.createElement("div");
      root.className = "ze-links";
      for (const item of links) {
        const link = document.createElement("a");
        link.className = "ze-link-card", link.dataset.icon = item.icon, link.href = item.href, 
        link.target = "_blank", link.rel = "noopener noreferrer";
        const title = document.createElement("strong");
        if (title.textContent = item.name, link.append(createLinkIcon(item.icon), title), 
        item.desc) {
          const desc = document.createElement("span");
          desc.className = "ze-link-desc", desc.textContent = item.desc, link.append(desc);
        }
        if (item.badge) {
          const badge = document.createElement("em");
          badge.className = "ze-link-badge", badge.textContent = item.badge, link.append(badge);
        }
        if (item.tags) {
          const tags = document.createElement("div");
          tags.className = "ze-link-tags";
          for (const label of item.tags) {
            const tag = document.createElement("span");
            tag.textContent = label, tags.append(tag);
          }
          link.append(tags);
        }
        link.insertAdjacentHTML("beforeend", linkArrow), root.append(link);
      }
      displayArea.appendChild(root);
    }
    function renderSettingsPage() {
      currentPage = "settings", syncNav("settings"), displayArea.innerHTML = "";
      const userInfoContainer = document.createElement("div");
      userInfoContainer.setAttribute("id", "userInfoContainer");
      const userInfo = document.createElement("div");
      userInfo.appendChild(createUserAvatar({
        userId: settings.userId,
        name: settings.username
      })), loginState.logged && settings.token && !settings.userId && syncUserAvatar();
      const userTextContainer = document.createElement("div");
      userTextContainer.setAttribute("id", "userTextContainer");
      const username = document.createElement("span");
      username.textContent = settings.username, username.setAttribute("id", "username"), 
      userTextContainer.appendChild(username);
      const createTime = document.createElement("span");
      createTime.setAttribute("id", "createTime"), createTime.textContent = settings.createTime || "", 
      userTextContainer.appendChild(createTime), loginState.logged ? userInfoContainer.style.display = "flex" : userInfoContainer.style.display = "none", 
      userInfoContainer.appendChild(userInfo), userInfoContainer.appendChild(userTextContainer), 
      displayArea.appendChild(userInfoContainer);
      const imgContainer = document.createElement("div");
      imgContainer.setAttribute("id", "imgContainer"), loginState.logged ? imgContainer.style.display = "none" : imgContainer.style.display = "flex", 
      imgContainer.style.width = "100%", imgContainer.style.marginBottom = "20px";
      const qrImage = document.createElement("img");
      qrImage.src = imageData_weChatQr, qrImage.alt = "未耕之地公众号二维码", imgContainer.appendChild(qrImage);
      const rightContainer = document.createElement("div"), instructions = document.createElement("div");
      instructions.className = "ze-login-instructions", instructions.innerHTML = '\n            <div>关注公众号</div>\n            <strong class="ze-login-account">未耕之地</strong>\n            <div>发送验证码完成登录</div>\n        ';
      const text = document.createElement("p");
      text.textContent = "验证码：";
      const btn = createButton("点击生成", (async () => {
        await toggleButtonState(btn, !0, loginState);
      }));
      if (loginState.code) {
        const iconContainer = btn.querySelector(".icon");
        btn.classList.add("loading"), iconContainer.innerHTML = `<div class="VerificationCode">${loginState.code}<div>`, 
        btn.disabled = !0;
      }
      rightContainer.appendChild(instructions), rightContainer.appendChild(text), rightContainer.appendChild(btn), 
      imgContainer.appendChild(rightContainer), displayArea.appendChild(imgContainer);
      const speedRunSwitch = createSwitch("课件速刷", settings.speedRun), DoVideoWrapper = document.createElement("div");
      DoVideoWrapper.id = "DoVideoWrapper", DoVideoWrapper.className = "ze-setting-row", 
      DoVideoWrapper.innerHTML = settingsArt.bolt;
      const help = document.createElement("button");
      help.type = "button", help.className = "ze-setting-help", help.innerHTML = settingsArt.help, 
      help.setAttribute("aria-label", "课件速刷说明"), help.setAttribute("aria-expanded", "false");
      const hint = document.createElement("p");
      hint.id = "ze-speed-hint", hint.hidden = !0, hint.textContent = "开启后可能清空观看进度。使用自动播放时，无需开启此项。", 
      help.setAttribute("aria-controls", hint.id), help.addEventListener("click", (() => {
        hint.hidden = !hint.hidden, help.setAttribute("aria-expanded", String(!hint.hidden));
      })), DoVideoWrapper.append("课件速刷", help, speedRunSwitch.label), speedRunSwitch.input.addEventListener("change", (async function() {
        if (!settings.speedRun) {
          const result = await function(message, title = "是否确认开启") {
            return new Promise((resolve => {
              const {dialog: dialog, heading: heading, body: body, actions: actions} = createDialog(title), description = document.createElement("p");
              description.id = `${heading.id}-description`, description.textContent = message, 
              dialog.setAttribute("aria-describedby", description.id), body.append(description);
              const cancel = createDialogButton("取消", (() => dialog.close()));
              cancel.autofocus = !0, actions.append(cancel, createDialogButton("确认开启", (() => dialog.close("confirmed")), {
                primary: !0
              })), dialog.addEventListener("close", (() => resolve("confirmed" === dialog.returnValue)), {
                once: !0
              }), document.body.append(dialog), dialog.showModal();
            }));
          }('不建议开启，关闭该选项也可以使用"自动播放"挂课，但开启后"自动播放"将在几秒内完成所有课件，会有被清空的风险，因此除真的非来不及，否则不建议开启！');
          if (!result) return void renderSettingsPage();
        }
        settings.speedRun = this.checked;
      })), displayArea.append(DoVideoWrapper, hint);
      const answerInterval = document.createElement("label");
      answerInterval.className = "ze-setting-row ze-answer-interval", answerInterval.innerHTML = settingsArt.timer;
      const intervalInput = document.createElement("input");
      intervalInput.type = "number", intervalInput.min = "0", intervalInput.step = "1", 
      intervalInput.value = settings.autoAnswerInterval, intervalInput.setAttribute("aria-label", "自动答题间隔（秒）"), 
      intervalInput.addEventListener("input", (() => {
        settings.autoAnswerInterval = intervalInput.valueAsNumber;
      })), intervalInput.addEventListener("change", (() => {
        intervalInput.value = settings.autoAnswerInterval;
      })), function(input) {
        let drag = null;
        function preview(event) {
          const dx = event.clientX - drag.x, steps = Math.sign(dx) * Math.round(Math.abs(dx) / 12);
          (steps || drag.moved) && (drag.moved = !0, input.value = Math.max(0, drag.start + steps));
        }
        function cancel(event) {
          drag?.id === event.pointerId && (drag.moved && (input.value = drag.start), drag = null);
        }
        input.title = "左右拖动调整间隔，单击输入秒数", input.addEventListener("pointerdown", (event => {
          "mouse" === event.pointerType && 0 === event.button && !drag && input.setPointerCapture && (input.setPointerCapture(event.pointerId), 
          event.preventDefault(), drag = {
            id: event.pointerId,
            x: event.clientX,
            start: settings.autoAnswerInterval,
            moved: !1
          });
        })), input.addEventListener("pointermove", (event => {
          drag?.id === event.pointerId && preview(event);
        })), input.addEventListener("pointerup", (event => {
          if (drag?.id !== event.pointerId) return;
          preview(event);
          const {moved: moved} = drag;
          drag = null, moved ? settings.autoAnswerInterval = input.valueAsNumber : (input.focus({
            preventScroll: !0
          }), input.select());
        })), input.addEventListener("pointercancel", cancel), input.addEventListener("lostpointercapture", cancel);
      }(intervalInput);
      const intervalValue = document.createElement("span");
      intervalValue.className = "ze-value-control";
      const unit = document.createElement("span");
      unit.className = "ze-unit", unit.textContent = "秒", intervalValue.append(intervalInput, unit), 
      answerInterval.append("自动答题间隔", intervalValue), displayArea.appendChild(answerInterval);
      const shortcutHelp = document.createElement("section");
      shortcutHelp.className = "ze-shortcut-help", shortcutHelp.innerHTML = `\n            <h3>${settingsArt.keyboard}快捷键</h3>\n            <dl>\n                <div><dt>显示或隐藏面板</dt><dd><kbd>F9</kbd></dd></div>\n                <div><dt>展开并重置位置</dt><dd><kbd>Shift+F9</kbd></dd></div>\n                <div><dt>切换答案显示</dt><dd><kbd>F2</kbd></dd></div>\n            </dl>\n        `, 
      displayArea.appendChild(shortcutHelp);
    }
    function renderHomePage() {
      if (currentPage = "home", syncNav("home"), displayArea.innerHTML = "", captchaPanel) return void displayArea.appendChild(captchaPanel);
      const buttonContainer = document.createElement("div");
      buttonContainer.className = "ze-home-actions";
      const showAnswerButton = document.createElement("button");
      showAnswerButton.type = "button", showAnswerButton.classList.add("showAnswerButton", "ze-action-button"), 
      showAnswerButton.setAttribute("aria-keyshortcuts", "F2"), showAnswerButton.addEventListener("click", (async () => {
        await toggleAnswers();
      }));
      const autoAnswerButton = document.createElement("button");
      autoAnswerButton.type = "button", autoAnswerButton.classList.add("autoAnswerButton", "ze-action-button"), 
      autoAnswerButton.addEventListener("click", (() => toggleAnswers("fill")));
      const syncButton = document.createElement("button");
      syncButton.textContent = "解除复制限制", syncButton.classList.add("ze-action-button", "ze-copy-button"), 
      syncButton.addEventListener("click", initializeEditorSync);
      const autoplayButton = document.createElement("button");
      autoplayButton.setAttribute("id", "autoplay-button-id"), runtime.isPlaying ? autoplayButton.textContent = "停止自动播放" : autoplayButton.textContent = "自动播放", 
      autoplayButton.classList.add("ze-action-button"), autoplayButton.addEventListener("click", (async function() {
        if ("自动播放" === autoplayButton.innerText) {
          const myRun = ++runtime.autoPlayRunId;
          runtime.isPlaying = !0, autoplayButton.innerText = "停止自动播放";
          let msg = null;
          try {
            if ("www.zjooc.cn" !== window.location.hostname) displaySuccessNotification("该功能尚不完善", "如想为该功能优化做测试，请前往脚本官网联系开发者"), 
            msg = await async function() {
              const myRun = ++autoPlay_runId;
              autoPlay_isRunning = !0;
              const active = () => autoPlay_isRunning && autoPlay_runId === myRun, wait = ms => new Promise((resolve => {
                const timer = setTimeout(done, ms);
                function done() {
                  clearTimeout(timer), cancelWait === done && (cancelWait = null), resolve();
                }
                cancelWait = done;
              })), chapters = (() => {
                const chapters = document.querySelectorAll("div.chapter");
                return console.log("找到的章节数量:", chapters.length), chapters;
              })();
              for (const chapter of chapters) {
                if (!active()) break;
                const chapterText = chapter.textContent;
                if (!chapterText.includes("100%")) {
                  if (console.log("开始播放章节:", chapterText), chapter.click(), await wait(3e3), !active()) break;
                  if (await new Promise((resolve => {
                    const checkVideo = setInterval((() => {
                      const video = document.querySelector("video");
                      active() && video && !video.ended ? video.playbackRate = parseFloat(settings.speed) || 1 : done();
                    }), 1e3);
                    function done() {
                      clearInterval(checkVideo), cancelWait === done && (cancelWait = null), resolve();
                    }
                    cancelWait = done;
                  })), !active()) break;
                  await wait(2e3);
                }
              }
              return active() ? (autoPlay_isRunning = !1, console.log("所有章节播放完成"), [ "success", "所有章节播放完成" ]) : [ "info", "已停止自动播放" ];
            }(); else {
              const chapters = function() {
                const urlCourseId = zjooc_getCourseId();
                if (latestCourseChapters) return urlCourseId && latestCourseChapters.courseId && urlCourseId !== latestCourseChapters.courseId && debugLog("[ZE章节] 地址里的课程号与章节数据不一致", urlCourseId, latestCourseChapters.courseId), 
                latestCourseChapters.data;
                if (!urlCourseId) return null;
                try {
                  return JSON.parse(localStorage.getItem("CourseChapters:" + urlCourseId));
                } catch (e) {
                  return null;
                }
              }();
              msg = chapters ? await autoPlay(chapters, routeGuard) : [ "error", "没有拿到当前课程的章节数据，请刷新页面后重新进入章节内容" ];
            }
          } catch (error) {
            console.error("自动播放出错:", error), msg = [ "error", `自动播放出错：${error.message}` ];
          }
          if (console.log(msg), myRun !== runtime.autoPlayRunId) return;
          autoplayButton.innerText = "自动播放", runtime.isPlaying = !1, refreshHomeActions(), 
          msg && "error" === msg[0] ? displayErrorNotification("自动播放未完成", [ msg[1] ]) : msg && displaySuccessNotification(msg[1], "");
        } else runtime.autoPlayRunId++, runtime.isPlaying = !1, stopAllAutoPlay("用户点击停止"), 
        autoplayButton.innerText = "自动播放", refreshHomeActions(), displaySuccessNotification("已停止自动播放", "");
      }));
      const muteSwitch = createSwitch("视频静音", settings.mute);
      muteSwitch.input.addEventListener("change", toggleMute);
      const muteWrapper = document.createElement("div");
      muteWrapper.className = "ze-mute-row", muteWrapper.append("视频静音", muteSwitch.label);
      const speedRow = document.createElement("label");
      speedRow.className = "ze-speed-row";
      const speedSelect = document.createElement("select");
      speedSelect.name = "video_speed";
      const currentSpeed = settings.speed;
      for (const value of [ "1", "2", "3", "4" ]) speedSelect.append(new Option(`${value}×`, value, !1, value === currentSpeed));
      speedSelect.addEventListener("change", (() => function(speed) {
        const video = findVideo();
        video && (video.playbackRate = Number(speed), settings.speed = speed);
      }(speedSelect.value)));
      const speedValue = document.createElement("span");
      speedValue.className = "ze-value-control", speedValue.append(speedSelect), speedRow.append("视频倍速", speedValue);
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "ze-home-empty", emptyMessage.textContent = "当前页面没有可用操作", 
      buttonContainer.append(autoAnswerButton, showAnswerButton, syncButton, autoplayButton, muteWrapper, speedRow, emptyMessage), 
      displayArea.appendChild(buttonContainer), syncAnswerButtons(), refreshHomeActions = () => {
        const hasVideo = Boolean(findVideo()), canAutoplay = "www.zjooc.cn" === window.location.hostname ? isOnChapterPage() : Boolean(document.querySelector("div.chapter")), controls = [ [ autoAnswerButton, "fill" === runtime.answerMode || canAutoAnswer() ], [ showAnswerButton, hasQuestionPage() ], [ syncButton, !document.querySelector(".ckeditor-container") && findEditors().length > 0 ], [ autoplayButton, runtime.isPlaying || canAutoplay ], [ muteWrapper, hasVideo ], [ speedRow, hasVideo ] ];
        controls.forEach((([control, available]) => {
          control.hidden = !available;
        })), emptyMessage.hidden = controls.some((([, available]) => available));
      }, refreshHomeActions();
    }
    header.addEventListener("mousedown", (e => {
      e.target.closest("button") || (e.preventDefault(), isDragging = !0, offsetX = e.clientX - windowDiv.offsetLeft, 
      offsetY = e.clientY - windowDiv.offsetTop, document.addEventListener("mousemove", onMouseMove), 
      document.addEventListener("mouseup", onMouseUp));
    })), renderHomePage(), captchaPanel && function({window: win = window, panel: panel, recognizer: recognizer = createCaptchaRecognizer()} = {}) {
      if (!isZjoocLoginPage(win.location)) return !1;
      const doc = win.document;
      if (win.top !== win || doc.documentElement.hasAttribute(INITIALIZED)) return !0;
      let image, input;
      doc.documentElement.setAttribute(INITIALIZED, "");
      let syncTimer, source = "", generation = 0, manualRevision = 0, busy = !1, attempted = "", filledValue = "", applying = !1, stopped = !1;
      const root = doc.createElement("div");
      root.id = "zerror-login-captcha";
      const button = doc.createElement("button");
      button.type = "button", button.className = "ze-action-button", button.textContent = "识别验证码", 
      button.disabled = !0, button.addEventListener("click", (() => {
        recognize(!0);
      }));
      const status = doc.createElement("span");
      status.setAttribute("role", "status"), status.textContent = "等待验证码图片加载", root.append(button, status), 
      panel?.appendChild(root);
      const tell = text => {
        status.textContent = text;
      }, usableSource = node => {
        const value = node?.getAttribute("src") || "";
        return /^data:image\/(?:png|jpeg);base64,[a-z\d+/=]+$/i.test(value) && value.length <= 2e5 ? value : "";
      };
      async function recognize(manual = !1) {
        if (stopped || busy || !image || !input || !source || !image.complete || !image.naturalWidth) return;
        if (!manual && (attempted === source || input.value)) return;
        const current_image = image, current_input = input, current_source = source, current_generation = generation, current_revision = manualRevision, current_value = input.value;
        attempted = source, busy = !0, button.disabled = !0, button.textContent = "识别中…", 
        tell("正在识别验证码…");
        try {
          const code = normalizeCaptcha(await recognizer.recognize(current_image));
          if (stopped || generation !== current_generation || image !== current_image || input !== current_input || !input.isConnected || !image.isConnected || usableSource(image) !== current_source) return;
          if (manualRevision !== current_revision || input.value !== current_value) return void tell("已保留你输入的验证码");
          if (!code) return void tell("未识别出五位字母或数字，请重试或手动输入");
          applying = !0;
          try {
            Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value").set.call(input, code), 
            input.dispatchEvent(new win.Event("input", {
              bubbles: !0
            })), input.dispatchEvent(new win.Event("change", {
              bubbles: !0
            })), filledValue = code;
          } finally {
            applying = !1;
          }
          tell("已填入验证码，请核对后登录");
        } catch (error) {
          stopped || generation !== current_generation || tell("识别请求过于频繁，请稍后重试或手动输入" === error?.message ? error.message : "识别暂不可用，请重试或手动输入");
        } finally {
          busy = !1, stopped || (button.textContent = "重新识别", schedule());
        }
      }
      const onInput = () => {
        applying || (manualRevision++, filledValue = "", tell("已保留手动输入"));
      }, onLoad = () => schedule();
      function schedule() {
        stopped || (win.clearTimeout(syncTimer), syncTimer = win.setTimeout(sync, 80));
      }
      function sync() {
        if (stopped) return;
        const nextImage = doc.querySelector('.login_box .forms.code img[alt="点击刷新"]'), nextInput = doc.querySelector('.login_box .forms.code input[name="captchaCode"]');
        if (nextImage?.hasAttribute(":src") && !usableSource(nextImage)) return;
        if (!nextImage || !nextInput) return (image || input) && (generation++, image?.removeEventListener("load", onLoad), 
        input?.removeEventListener("input", onInput), image = input = void 0, source = attempted = filledValue = ""), 
        button.disabled = !0, void tell("等待验证码图片加载");
        image === nextImage && input === nextInput || (generation++, image?.removeEventListener("load", onLoad), 
        input?.removeEventListener("input", onInput), image = nextImage, input = nextInput, 
        source = attempted = filledValue = "", manualRevision = 0, image.addEventListener("load", onLoad), 
        input.addEventListener("input", onInput));
        const nextSource = usableSource(image);
        if (nextSource !== source) {
          if (generation++, filledValue && input.value === filledValue) {
            applying = !0;
            try {
              Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, "value").set.call(input, ""), 
              input.dispatchEvent(new win.Event("input", {
                bubbles: !0
              })), input.dispatchEvent(new win.Event("change", {
                bubbles: !0
              }));
            } finally {
              applying = !1;
            }
          }
          filledValue = "", source = nextSource, attempted = "", tell("验证码已更新，等待图片就绪");
        }
        if (!source || !image.complete || !image.naturalWidth) return button.disabled = !0, 
        void tell("等待验证码图片加载");
        button.disabled = busy, recognize();
      }
      const observer = new win.MutationObserver((records => {
        records.some((record => !root.contains(record.target))) && schedule();
      }));
      observer.observe(doc.documentElement, {
        subtree: !0,
        childList: !0,
        attributes: !0,
        attributeFilter: [ "src" ]
      }), win.addEventListener("pagehide", (event => {
        event.persisted || (stopped = !0, generation++, observer.disconnect(), win.clearTimeout(syncTimer), 
        image?.removeEventListener("load", onLoad), input?.removeEventListener("input", onInput), 
        recognizer.dispose());
      })), sync();
    }({
      panel: captchaPanel
    }), isLoginPage || (window.addEventListener("keydown", (function(event) {
      event.repeat || event.ctrlKey || event.altKey || event.metaKey || "F2" === event.key && hasQuestionPage() && (event.preventDefault(), 
      toggleAnswers());
    })), async function(retries = 3) {
      const attemptFetch = async retryCount => {
        try {
          const response = await fetch("https://backend.zerrorai.com/validateToken", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              token: settings.token
            })
          });
          if (!response.ok) {
            throw await response.json();
          }
          {
            const data = await response.json();
            loginState.logged = !0;
            let userInfoContainer = document.getElementById("userInfoContainer");
            userInfoContainer && (userInfoContainer.style.display = "flex");
            let imgContainer = document.getElementById("imgContainer");
            imgContainer && (imgContainer.style.display = "none"), settings.username = data.user.nickname, 
            await syncUserAvatar(data.user);
            const createTimeElement = document.getElementById("createTime"), userCreatedTime = new Date(data.user.createdTime), formattedDate = `${userCreatedTime.getMonth() + 1}/${userCreatedTime.getDate()}/${userCreatedTime.getFullYear()}`;
            createTimeElement && (createTimeElement.textContent = formattedDate), settings.createTime = formattedDate, 
            "home" === currentPage && renderHomePage();
          }
        } catch (error) {
          if (console.error("Error:", error), retryCount > 0) return await new Promise((resolve => setTimeout(resolve, 1e3))), 
          attemptFetch(retryCount - 1);
          "Token expired" === error.error ? displayErrorNotification("登录过期", [ "已过期，请重新登录" ]) : displayErrorNotification("登录信息出错", [ "请重新登录" ]), 
          settings.token = "", renderSettingsPage();
        }
      };
      await attemptFetch(retries);
    }(), function() {
      const currentPath = window.location.pathname;
      "/dist" !== currentPath && "/dist/" !== currentPath || (console.log("跳转到根路径"), window.location.href = "/", 
      runtime.loginState.logged = !0);
    }(), function() {
      const originalOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function(method, url) {
        let fullUrl = null;
        try {
          fullUrl = new URL(url, window.location.href);
        } catch (e) {
          fullUrl = null;
        }
        if (this._zeUrl = fullUrl, this._zeMethod = method, this._requestHeaders = {}, !this._zeHooked) {
          this._zeHooked = !0;
          const originalSetRequestHeader = this.setRequestHeader.bind(this);
          this.setRequestHeader = function(header, value) {
            this._requestHeaders[header.toLowerCase()] = value, originalSetRequestHeader(header, value);
          }, this.addEventListener("load", handleXhrLoad);
        }
        return originalOpen.apply(this, arguments);
      };
      const originalFetch = window.fetch;
      window.fetch = function() {
        const responsePromise = originalFetch.apply(this, arguments);
        return responsePromise.then((async response => {
          const contentType = response.headers.get("content-type") ?? "";
          if (!/^application\/(?:json|[\w.+-]+\+json)(?:\s*;|\s*$)/i.test(contentType)) return;
          const data = await response.clone().json();
          data?.data?.paperSubjectList && (console.log("paperSubjectList:", data.data.paperSubjectList), 
          runtime.cachedPaperSubjectList = data.data.paperSubjectList);
        })).catch((() => {})), responsePromise;
      };
    }(), function({onLeaveChapterPage: onLeaveChapterPage, refreshAnswersForNewPage: refreshAnswersForNewPage}) {
      let routeCheckTimer = null, answerRefreshTimer = null;
      function handleRouteChange() {
        runtime.routeGuard.listenRoute && (runtime.isPlaying && "www.zjooc.cn" === window.location.hostname && (clearTimeout(routeCheckTimer), 
        routeCheckTimer = setTimeout((() => {
          runtime.isPlaying && (isOnChapterPage() ? debugLog("[ZE自动播放] 页面跳转后仍在章节页，继续播放", window.location.href) : (onLeaveChapterPage(window.location.href), 
          displayErrorNotification("自动播放已停止", [ "页面已离开章节内容" ])));
        }), 800)), runtime.answerMode && (clearTimeout(answerRefreshTimer), answerRefreshTimer = setTimeout((() => {
          refreshAnswersForNewPage();
        }), 200)));
      }
      window.addEventListener("popstate", handleRouteChange);
      const originalPushState = history.pushState;
      history.pushState = function() {
        const result = originalPushState.apply(this, arguments);
        return handleRouteChange(), result;
      };
      const originalReplaceState = history.replaceState;
      history.replaceState = function() {
        const before = window.location.href, result = originalReplaceState.apply(this, arguments);
        return window.location.href !== before && handleRouteChange(), result;
      };
    }({
      onLeaveChapterPage(href) {
        runtime.autoPlayRunId++, runtime.isPlaying = !1, stopAllAutoPlay("页面已离开章节内容：" + href);
        const autoplayButton = document.getElementById("autoplay-button-id");
        autoplayButton && (autoplayButton.innerText = "自动播放"), refreshHomeActions();
      },
      refreshAnswersForNewPage: refreshAnswersForNewPage
    }));
  }));
})();