import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { autoPlay, stopAutoPlay } from '../src/features/autoplay/autoPlay.js';
import settings from '../src/core/settings.js';

// Exercise the real task picker, SPA lesson switches and timers without posting progress.
async function course(t, { onSelect, count = 1, completed = [], pick } = {}) {
  const lessons = Array.from({ length: count }, (_, i) => ({
    name: '视频' + i, resourceType: 1, learnStatus: completed.includes(i) ? 2 : 1,
  }));
  const dom = new JSDOM('<ul><li><span class="of_eno">第一节</span></li></ul>' +
    lessons.map(l => '<div class="el-tabs__item"><span><i class="iconfont icon-shipin"></i>' + l.name + '</span></div>').join(''),
    { url: 'https://www.zjooc.cn/course' });
  const { window } = dom;
  globalThis.document = window.document;
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: window.localStorage });
  window.HTMLDialogElement.prototype.showModal = function () {};
  window.HTMLDialogElement.prototype.close = function () { this.remove(); };
  settings.speed = 2;
  settings.mute = true;
  t.mock.timers.enable({ apis: ['setInterval', 'setTimeout', 'Date'] });
  t.after(() => {
    stopAutoPlay();
    window.close();
    delete globalThis.document;
    delete globalThis.localStorage;
  });

  const state = { clicks: [], guard: { listenRoute: true } };
  state.replace = () => {
    state.player?.remove();
    const v = document.createElement('video');
    Object.defineProperties(v, {
      paused: { writable: true, value: true },
      readyState: { writable: true, value: 4 },
      ended: { writable: true, value: false },
      duration: { writable: true, value: 369 },
    });
    v.plays = 0;
    v.play = () => { v.paused = false; v.plays++; return Promise.resolve(); };
    v.pause = () => { v.paused = true; };
    v.end = () => { v.ended = true; v.dispatchEvent(new window.Event('ended')); };
    document.body.append(v);
    state.player = v;
    return v;
  };
  state.tick = async ms => {
    for (let i = 0; i < ms; i += 100) {
      t.mock.timers.tick(100);
      await new Promise(resolve => setImmediate(resolve));
    }
  };
  document.querySelectorAll('i').forEach((icon, index) => {
    icon.onclick = () => {
      state.clicks.push(index);
      document.querySelector('.is-active')?.classList.remove('is-active');
      icon.closest('div').classList.add('is-active');
      if (onSelect) onSelect(state, index);
      else state.replace();
    };
  });
  const data = { data: [{ children: [{ name: '第一节', children: lessons }] }] };
  const result = autoPlay(data, state.guard);
  result.then(value => { state.result = value; });
  pick?.(document.querySelector('.ze-task-dialog'));
  document.querySelector('.ze-dialog-button-primary').click();
  await state.tick(1300);
  return state;
}

test('课件选择支持全选、取消全选、手动调整和恢复仅选未完成', async t => {
  const s = await course(t, { count: 3, completed: [0, 2], pick(dialog) {
    const [all, unfinished] = dialog.querySelectorAll('.ze-task-selection button');
    const start = dialog.querySelector('.ze-dialog-button-primary');
    const boxes = [...dialog.querySelectorAll('.task-checkbox')];
    const checked = () => boxes.map(box => box.checked);
    const count = () => dialog.querySelector('[role="status"]').textContent;
    assert.deepEqual(checked(), [false, true, false]);
    assert.equal(all.textContent, '全选');
    all.click();
    assert.deepEqual(checked(), [true, true, true]);
    assert.equal(all.textContent, '取消全选');
    boxes[0].click();
    assert.equal(all.textContent, '全选');
    assert.equal(count(), '已选 2 / 3');
    boxes[0].click();
    assert.equal(all.textContent, '取消全选');
    all.click();
    assert.deepEqual(checked(), [false, false, false]);
    assert.equal(start.disabled, true);
    boxes[2].click();
    unfinished.click();
    assert.deepEqual(checked(), [false, true, false]);
    assert.equal(count(), '已选 1 / 3');
    assert.equal(start.disabled, false);
  } });
  assert.deepEqual(s.clicks, [1]);
});

test('pending play without playing event or paused flag cannot hang the queue', async t => {
  const s = await course(t, { onSelect(s) {
    const v = s.replace();
    v.play = () => { v.paused = false; v.plays++; return new Promise(() => {}); };
  } });
  await s.tick(70000);
  assert.deepEqual(s.clicks, [0, 0]);
  assert.equal(s.result[0], 'error');
  assert.match(s.result[1], /视频未能开始播放/);
  assert.equal(s.player.paused, true);
  assert.equal(s.guard.listenRoute, true);
});

test('a frozen first frame is reopened on the same lesson before advancing', async t => {
  const s = await course(t, { count: 2 });
  const first = s.player;
  first.currentTime = 0.032;
  first.paused = true;
  await s.tick(16000);
  assert.equal(first.plays, 2);
  await s.tick(16000);
  assert.deepEqual(s.clicks, [0, 0]);
  assert.notEqual(s.player, first);
  assert.equal(s.player.muted, true);
  assert.equal(s.player.playbackRate, 2);
  first.end();
  await s.tick(1000);
  assert.deepEqual(s.clicks, [0, 0]);
  s.player.end();
  await s.tick(1500);
  assert.deepEqual(s.clicks, [0, 0, 1]);
  s.player.end();
  await s.tick(1000);
  assert.equal(s.result[0], 'success');
});

test('unknown duration, short buffering and a near-end position do not imply completion', async t => {
  const s = await course(t);
  const v = s.player;
  v.duration = NaN;
  v.currentTime = 2;
  v.dispatchEvent(new document.defaultView.Event('loadedmetadata'));
  v.readyState = 2;
  await s.tick(23000);
  assert.equal(v.plays, 1);
  assert.equal(s.result, undefined);
  v.readyState = 4;
  v.duration = 60;
  v.currentTime = 59.9;
  await s.tick(1500);
  assert.equal(s.result, undefined);
  v.ended = true; // Ended event lost
  await s.tick(1500);
  assert.equal(s.result[0], 'success');
});

test('long buffering recovers in place and keeps the current position', async t => {
  const s = await course(t);
  s.player.currentTime = 52;
  s.player.readyState = 2;
  await s.tick(31000);
  assert.equal(s.player.plays, 2);
  assert.equal(s.player.currentTime, 52);
  s.player.readyState = 4;
  s.player.currentTime = 55;
  await s.tick(1500);
  s.player.end();
  await s.tick(1000);
  assert.equal(s.result[0], 'success');
  assert.deepEqual(s.clicks, [0]);
});

test('detached player cannot complete a replacement video or reject its play request', async t => {
  let rejectOld;
  const s = await course(t, { onSelect(s) {
    s.replace().play = () => new Promise((_, reject) => { rejectOld = reject; });
  } });
  const old = s.player;
  old.remove();
  await s.tick(1500);
  const replacement = s.replace();
  await s.tick(1000);
  rejectOld(new Error('stale player'));
  old.end();
  await s.tick(1500);
  assert.equal(replacement.plays, 1);
  assert.equal(s.result, undefined);
  stopAutoPlay();
  await s.tick(65000);
  assert.equal(replacement.paused, true);
  assert.equal(s.result[0], 'info');
  assert.deepEqual(s.clicks, [0]);
});

test('autoplay permission denial is reported immediately without reopening the lesson', async t => {
  const s = await course(t, { onSelect(s) {
    s.replace().play = async () => { throw new DOMException('blocked', 'NotAllowedError'); };
  } });
  assert.match(s.result[1], /手动播放/);
  assert.deepEqual(s.clicks, [0]);
});

test('a slow lesson switch never starts the previous video', async t => {
  const s = await course(t, { count: 2, onSelect(s, index) {
    if (index === 0) s.replace();
    else setTimeout(() => s.replace(), 4500);
  } });
  const first = s.player;
  first.end();
  await s.tick(3700);
  assert.equal(first.plays, 1);
  assert.equal(s.result, undefined);
  await s.tick(2500);
  assert.notEqual(s.player, first);
  assert.equal(s.player.plays, 1);
  s.player.end();
  await s.tick(1000);
  assert.equal(s.result[0], 'success');
});

test('stop during a stalled start prevents all future playback and reselection', async t => {
  const s = await course(t);
  await s.tick(15200);
  assert.equal(s.player.plays, 2);
  stopAutoPlay();
  await s.tick(40000);
  assert.deepEqual(s.clicks, [0]);
  assert.equal(s.result[0], 'info');
  assert.equal(s.player.paused, true);
});

// CKPlayer keeps its quality menu in the DOM even when the controls are hidden.
function ckPlayer(s, onSwitch, quality = '高清') {
  const v = s.replace();
  const container = document.createElement('div');
  container.id = 'video-show';
  container.innerHTML = '<div class="ckplayerchXYZ"><div class="controlbarchABC">' +
    '<div class="definitionchABC" data-title="点击选择清晰度"></div></div>' +
    '<div class="definitionpchABC" style="display:none"><p>高清</p><p>标清</p><p>超清</p><p>高清</p></div></div>';
  document.querySelector('#video-show')?.remove();
  document.body.append(container);
  const root = container.firstElementChild;
  root.prepend(v);
  const label = root.querySelector('[data-title]');
  label.textContent = quality;
  v.src = 'blob:hd';
  root.querySelectorAll('p')[1].onclick = () => {
    s.switches = (s.switches || 0) + 1;
    label.textContent = '标清';
    onSwitch?.(v, root);
  };
  return v;
}

test('a persistent high-buffer stall switches the same CKPlayer to SD, then advances only on ended', async t => {
  const s = await course(t, { count: 2, onSelect(s, index) {
    if (index) return s.replace();
    ckPlayer(s, v => {
      v.dispatchEvent(new document.defaultView.Event('error'));
      v.playbackRate = 1;
      v.muted = false;
      setTimeout(() => { v.src = 'blob:sd'; }, 2000);
    });
  } });
  const v = s.player;
  v.currentTime = 280.04;
  await s.tick(11000);
  assert.equal(s.switches, undefined);
  assert.equal(v.plays, 2);
  await s.tick(10000);
  assert.equal(s.switches, 1);
  assert.equal(v.plays, 2, 'label alone is not proof of switching');
  await s.tick(2500);
  assert.equal(v.plays, 3);
  assert.equal(v.currentTime, 280.04);
  assert.equal(v.playbackRate, 2);
  assert.equal(v.muted, true);
  v.currentTime = 285;
  await s.tick(2000);
  assert.deepEqual(s.clicks, [0]);
  v.end();
  await s.tick(1500);
  assert.deepEqual(s.clicks, [0, 1]);
  s.player.end();
  await s.tick(1000);
  assert.equal(s.result[0], 'success');
});

test('a media error can recover via a replacement node and ignores stale events while switching', async t => {
  const s = await course(t, { onSelect(s) {
    ckPlayer(s, (v, root) => {
      const next = s.replace();
      root.prepend(next);
      next.src = 'blob:sd';
      next.readyState = 0;
      next.currentTime = v.currentTime;
    }, '超清');
  } });
  const old = s.player;
  old.currentTime = 16;
  old.dispatchEvent(new document.defaultView.Event('error'));
  old.end();
  await s.tick(1000);
  assert.equal(s.player.plays, 0);
  s.player.readyState = 4;
  await s.tick(1000);
  assert.equal(s.player.plays, 1);
  assert.equal(s.player.currentTime, 16);
  s.player.end();
  await s.tick(1000);
  assert.equal(s.result[0], 'success');
  assert.deepEqual(s.clicks, [0]);
});

test('an unresponsive quality switch times out and cannot loop across a lesson retry', async t => {
  const s = await course(t, { onSelect(s) { ckPlayer(s); } });
  s.player.dispatchEvent(new document.defaultView.Event('error'));
  await s.tick(17000);
  assert.deepEqual(s.clicks, [0, 0]);
  s.player.dispatchEvent(new document.defaultView.Event('error'));
  await s.tick(30000);
  assert.equal(s.switches, 1);
  assert.equal(s.result[0], 'error');
  assert.match(s.result[1], /视频加载出错/);
});

test('stopping while SD is loading prevents restart or reopening the lesson', async t => {
  const s = await course(t, { onSelect(s) { ckPlayer(s); } });
  s.player.dispatchEvent(new document.defaultView.Event('error'));
  assert.equal(s.switches, 1);
  stopAutoPlay();
  s.player.src = 'blob:sd';
  await s.tick(20000);
  assert.equal(s.player.plays, 1);
  assert.equal(s.player.paused, true);
  assert.equal(s.result[0], 'info');
  assert.deepEqual(s.clicks, [0]);
});

test('an already SD player never switches and unrelated menu items are ignored', async t => {
  const s = await course(t, { onSelect(s) { ckPlayer(s, null, '标清'); } });
  const outside = document.createElement('p');
  outside.textContent = '标清';
  let clicks = 0;
  outside.onclick = () => clicks++;
  document.body.prepend(outside);
  s.player.dispatchEvent(new document.defaultView.Event('error'));
  await s.tick(1500);
  assert.deepEqual(s.clicks, [0, 0]);
  assert.equal(s.switches, undefined);
  assert.equal(clicks, 0);
});

test('unrecoverable HLS pressure near the playhead falls back once without reopening the lesson', async t => {
  const s = await course(t, { onSelect(s) {
    ckPlayer(s, v => { v.src = 'blob:sd'; });
  } });
  const v = s.player;
  v.currentTime = 280;
  const signal = () => v.dispatchEvent(new document.defaultView.Event('ze-course-buffer-stalled'));
  signal();
  signal();
  await s.tick(1500);
  assert.equal(s.switches, 1);
  assert.equal(v.currentTime, 280);
  assert.deepEqual(s.clicks, [0]);
  v.end();
  await s.tick(1000);
  assert.equal(s.result[0], 'success');
});
