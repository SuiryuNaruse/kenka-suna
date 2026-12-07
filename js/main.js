'use strict';
/* ケンカすな！ プロトタイプ01 — M0/M1 起動部。
   技術：素のHTML/CSS/JavaScript。Canvas 2Dで場面、DOMでUI。
   フレームワークやビルド工程なし。事件データは data/events.json から読む。 */
var Kenka = window.Kenka || (window.Kenka = {});

Kenka.app = (function () {
  var cfg = Kenka.config;
  var canvas = null;
  var ctx = null;
  var clock = null;
  var player = null;
  var pedestrians = null;
  var scene = null;
  var eventData = null;
  var cam = { x: 0, y: 0 };
  var dpr = 1;
  var viewW = 0;
  var viewH = 0;
  var lastTime = 0;
  var running = false;
  var tapMarker = null; /* {x, y, until} ワールド座標 */
  var clockEl = null;
  var loadErrorEl = null;

  /* 入力状態（タップ／ダブルタップ判定用） */
  var pointerDown = null; /* {x, y, time} クライアント座標 */
  var lastTapEnd = 0;
  var lastTapX = 0;
  var lastTapY = 0;

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function resize() {
    if (!canvas) return;
    dpr = window.devicePixelRatio || 1;
    viewW = canvas.clientWidth || window.innerWidth;
    viewH = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateCamera() {
    if (!player) return;
    var world = cfg.world;
    if (viewW >= world.width) {
      cam.x = (world.width - viewW) / 2;
    } else {
      cam.x = clamp(player.x - viewW / 2, 0, world.width - viewW);
    }
    if (viewH >= world.height) {
      cam.y = (world.height - viewH) / 2;
    } else {
      cam.y = clamp(player.y - viewH / 2, 0, world.height - viewH);
    }
  }

  function clientToWorld(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left + cam.x,
      y: clientY - rect.top + cam.y
    };
  }

  function onPointerDown(e) {
    pointerDown = { x: e.clientX, y: e.clientY, time: performance.now() };
  }

  function onPointerUp(e) {
    if (!pointerDown) return;
    var now = performance.now();
    var duration = now - pointerDown.time;
    var moved = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
    pointerDown = null;
    if (duration > cfg.input.tapMaxDurationMs || moved > cfg.input.tapMaxMovePx) return;

    var world = clientToWorld(e.clientX, e.clientY);
    var isDouble = (now - lastTapEnd <= cfg.input.doubleTapWindowMs) &&
      Math.hypot(e.clientX - lastTapX, e.clientY - lastTapY) <= cfg.input.doubleTapMaxDistancePx;
    lastTapEnd = now;
    lastTapX = e.clientX;
    lastTapY = e.clientY;

    player.setTarget(world.x, world.y, isDouble);
    tapMarker = { x: world.x, y: world.y, until: now + 600, run: isDouble };
  }

  function onPointerCancel() {
    pointerDown = null;
  }

  /* テストやデバッグから呼べる入力経路。本番のポインタ処理と同一ロジック。 */
  function handleTap(clientX, clientY, isDouble) {
    var world = clientToWorld(clientX, clientY);
    player.setTarget(world.x, world.y, !!isDouble);
    tapMarker = { x: world.x, y: world.y, until: performance.now() + 600, run: !!isDouble };
  }

  function step(dtMs, nowMs) {
    var dt = dtMs / 1000;
    clock.update(dtMs);
    player.update(dt);
    pedestrians.update(dt, nowMs);
    updateCamera();
    if (clockEl) clockEl.textContent = clock.format();
  }

  function render(nowMs) {
    ctx.clearRect(0, 0, viewW, viewH);
    scene.drawBackground(ctx, cam, nowMs);

    /* 人物はy座標順に描く（手前の人物が奥の人物に重なる） */
    var drawables = [];
    var peds = pedestrians.list;
    for (var i = 0; i < peds.length; i++) {
      (function (ped) {
        drawables.push({
          y: ped.y,
          draw: function (c) {
            var sx = ped.x - cam.x;
            var sy = ped.y - cam.y;
            var h = 44 * ped.scale;
            var bob = ped.state === 'walk' ? Math.abs(Math.sin(ped.walkPhase)) * 2 : 0;
            var legSwing = ped.state === 'walk' ? Math.sin(ped.walkPhase) * 3 : 0;
            c.fillStyle = 'rgba(0, 0, 0, 0.4)';
            c.beginPath();
            c.ellipse(sx, sy + 2, 11 * ped.scale, 4 * ped.scale, 0, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = '#33363d';
            c.fillRect(sx - 6 * ped.scale + legSwing, sy - 13 * ped.scale - bob, 4 * ped.scale, 13 * ped.scale);
            c.fillRect(sx + 2 * ped.scale - legSwing, sy - 13 * ped.scale - bob, 4 * ped.scale, 13 * ped.scale);
            c.fillStyle = ped.color;
            c.fillRect(sx - 8 * ped.scale, sy - h * 0.72 - bob, 16 * ped.scale, 20 * ped.scale);
            c.fillStyle = '#c4a88d';
            c.fillRect(sx - 6 * ped.scale, sy - h - bob, 12 * ped.scale, 12 * ped.scale);
            c.fillStyle = '#26221e';
            c.fillRect(sx - 6 * ped.scale, sy - h - bob, 12 * ped.scale, 4 * ped.scale);
          }
        });
      })(peds[i]);
    }
    var quarrel = scene.quarrelDrawables(nowMs);
    for (var q = 0; q < quarrel.length; q++) drawables.push(quarrel[q]);
    drawables.push({
      y: player.y,
      draw: function (c) { player.draw(c, cam); }
    });
    drawables.sort(function (a, b) { return a.y - b.y; });
    for (var d = 0; d < drawables.length; d++) drawables[d].draw(ctx, cam);

    /* タップ位置のマーカー */
    if (tapMarker && nowMs <= tapMarker.until) {
      var remain = (tapMarker.until - nowMs) / 600;
      var mx = tapMarker.x - cam.x;
      var my = tapMarker.y - cam.y;
      ctx.strokeStyle = tapMarker.run
        ? 'rgba(216, 201, 138, ' + (0.9 * remain) + ')'
        : 'rgba(216, 213, 204, ' + (0.9 * remain) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx, my, 6 + (1 - remain) * 14, 0, Math.PI * 2);
      ctx.stroke();
    }

    /* プレイヤー中心の距離制限視界（仕様22の暫定表現） */
    if (cfg.vision.enabled) {
      var px = player.x - cam.x;
      var py = player.y - cam.y;
      var radius = Math.max(viewW, viewH) * 0.75;
      var grad = ctx.createRadialGradient(px, py, cfg.vision.clearRadius, px, py, radius);
      grad.addColorStop(0, 'rgba(5, 6, 12, 0)');
      grad.addColorStop(1, 'rgba(5, 6, 12, ' + cfg.vision.darkenAlpha + ')');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, viewW, viewH);
    }
  }

  function loop(nowMs) {
    if (!running) return;
    var dtMs = lastTime ? nowMs - lastTime : 16;
    if (dtMs > 100) dtMs = 100; /* タブ復帰時の大きな飛びを抑える */
    lastTime = nowMs;
    step(dtMs, nowMs);
    render(nowMs);
    requestAnimationFrame(loop);
  }

  function loadEventData() {
    if (typeof fetch === 'function') {
      return fetch(cfg.eventDataUrl)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .catch(function () { return Kenka.FALLBACK_EVENT; });
    }
    return Promise.resolve(Kenka.FALLBACK_EVENT);
  }

  function init() {
    canvas = document.getElementById('game');
    clockEl = document.getElementById('clock');
    loadErrorEl = document.getElementById('load-error');
    ctx = canvas.getContext('2d');

    return loadEventData().then(function (data) {
      eventData = data;
      var usedFallback = data === Kenka.FALLBACK_EVENT;
      if (usedFallback && loadErrorEl) {
        loadErrorEl.hidden = false;
        loadErrorEl.textContent =
          '事件データ（data/events.json）を読み込めなかったため、内蔵の予備データで表示しています。' +
          'ローカルサーバーで開くと最新の事件データが使えます（README参照）。';
      }
      clock = Kenka.createClock(
        (eventData && eventData.startTime) || cfg.clock.startTime,
        cfg.clock.rate
      );
      player = Kenka.createPlayer(cfg.player, cfg.walkable);
      pedestrians = Kenka.createPedestrians(cfg.pedestrians, cfg.world.width);
      scene = Kenka.createScene(cfg, eventData);

      resize();
      window.addEventListener('resize', resize);
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerCancel);
      canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

      if (clockEl) clockEl.textContent = clock.format();
      running = true;
      lastTime = 0;
      requestAnimationFrame(loop);
      return true;
    });
  }

  return {
    init: init,
    /* 以下はテスト・デバッグ用の公開口。本番の動作と同一の関数。 */
    get player() { return player; },
    get clock() { return clock; },
    get pedestrians() { return pedestrians; },
    get eventData() { return eventData; },
    get camera() { return cam; },
    get view() { return { w: viewW, h: viewH }; },
    step: step,
    render: render,
    resize: resize,
    handleTap: handleTap,
    clientToWorld: clientToWorld
  };
})();

if (typeof document !== 'undefined' && document.readyState !== 'loading') {
  Kenka.app.init();
} else if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () { Kenka.app.init(); });
}
