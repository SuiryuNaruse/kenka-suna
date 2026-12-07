'use strict';
/* 夜の駅前の場面（仕様：現代日本の駅前・繁華街、低彩度の2Dドット絵風）。
   M1の範囲：背景の描画と、事件データに基づく口論中の2人の姿。
   2人の会話・反応・知覚はM2以降。ここでは姿と身振りのみ。 */
var Kenka = window.Kenka || (window.Kenka = {});

Kenka.createScene = function (cfg, eventData) {
  var world = cfg.world;

  /* 街灯の位置（仮設定）。光の輪の中心になる。 */
  var lamps = [
    { x: 300, y: 350 }, { x: 900, y: 350 },
    { x: 1500, y: 350 }, { x: 2100, y: 350 }
  ];

  function drawBackground(ctx, cam, nowMs) {
    var w = world.width;
    var h = world.height;

    /* 空 */
    var sky = ctx.createLinearGradient(0, 0, 0, 330);
    sky.addColorStop(0, '#0d1020');
    sky.addColorStop(1, '#1c2036');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 330);

    /* 星（ごく控えめに） */
    ctx.fillStyle = 'rgba(200, 200, 220, 0.5)';
    for (var i = 0; i < 40; i++) {
      var sx = (i * 173) % w;
      var sy = (i * 97) % 260;
      ctx.fillRect(sx, sy, 2, 2);
    }

    /* 遠景の建物シルエット */
    ctx.fillStyle = '#141828';
    var bx = 0;
    while (bx < w) {
      var bw = 180 + ((bx * 7) % 120);
      var bh = 90 + ((bx * 13) % 110);
      ctx.fillRect(bx, 330 - bh, bw, bh);
      bx += bw + 30;
    }

    /* 駅舎 */
    ctx.fillStyle = '#232838';
    ctx.fillRect(0, 130, w, 200);
    ctx.fillStyle = '#2e3448';
    ctx.fillRect(0, 130, w, 14);
    /* 駅舎の看板（開始時に画面に入る位置に置く仮配置） */
    ctx.fillStyle = '#3a4158';
    ctx.fillRect(620, 150, 360, 54);
    ctx.fillStyle = '#d8d5cc';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('駅 前', 800, 178);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#9a978c';
    ctx.fillText('EKIMAE', 800, 196);
    /* 駅舎の窓（明かり） */
    for (var wi = 0; wi < 16; wi++) {
      var wx = 60 + wi * 160;
      ctx.fillStyle = (wi % 3 === 0) ? '#4a4232' : '#57503c';
      ctx.fillRect(wx, 230, 90, 60);
    }
    /* 改札口の明かり */
    ctx.fillStyle = '#6b5f3e';
    ctx.fillRect(1240, 250, 120, 80);
    ctx.fillStyle = '#8a7a4e';
    ctx.fillRect(1252, 262, 96, 68);

    /* 歩道 */
    ctx.fillStyle = '#2b2e36';
    ctx.fillRect(0, 330, w, 210);
    /* 歩道タイルの目地 */
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 1;
    for (var tx = 0; tx < w; tx += 80) {
      ctx.beginPath();
      ctx.moveTo(tx, 330);
      ctx.lineTo(tx, 540);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 435);
    ctx.lineTo(w, 435);
    ctx.stroke();

    /* 車道 */
    ctx.fillStyle = '#1d1f26';
    ctx.fillRect(0, 540, w, 180);
    /* 縁石 */
    ctx.fillStyle = '#3a3d46';
    ctx.fillRect(0, 540, w, 8);
    /* 中央線 */
    ctx.fillStyle = '#6e6a55';
    for (var dx = 20; dx < w; dx += 120) {
      ctx.fillRect(dx, 625, 60, 5);
    }

    /* 街灯と光の輪 */
    for (var li = 0; li < lamps.length; li++) {
      var lamp = lamps[li];
      ctx.fillStyle = '#22242c';
      ctx.fillRect(lamp.x - 3, lamp.y - 130, 6, 130);
      ctx.fillRect(lamp.x - 3, lamp.y - 130, 34, 6);
      ctx.fillStyle = '#d8c98a';
      ctx.beginPath();
      ctx.arc(lamp.x + 30, lamp.y - 124, 7, 0, Math.PI * 2);
      ctx.fill();
      var pool = ctx.createRadialGradient(
        lamp.x + 30, lamp.y, 10, lamp.x + 30, lamp.y, 150);
      pool.addColorStop(0, 'rgba(216, 201, 138, 0.20)');
      pool.addColorStop(1, 'rgba(216, 201, 138, 0)');
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(lamp.x + 30, lamp.y, 150, 0, Math.PI * 2);
      ctx.fill();
    }

    /* ベンチ */
    drawBench(ctx, 520, 505);
    drawBench(ctx, 1980, 505);

    /* 自動販売機（光る） */
    ctx.fillStyle = '#3d2f33';
    ctx.fillRect(2280, 380, 64, 110);
    ctx.fillStyle = '#7a4a3a';
    ctx.fillRect(2288, 392, 48, 60);
    ctx.fillStyle = '#c9b18a';
    ctx.fillRect(2294, 400, 36, 10);
    ctx.fillRect(2294, 418, 36, 10);
    var glow = ctx.createRadialGradient(2312, 440, 10, 2312, 440, 90);
    glow.addColorStop(0, 'rgba(200, 140, 100, 0.14)');
    glow.addColorStop(1, 'rgba(200, 140, 100, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(2312, 440, 90, 0, Math.PI * 2);
    ctx.fill();

    /* 植え込み */
    ctx.fillStyle = '#2c332a';
    ctx.fillRect(80, 470, 120, 34);
    ctx.fillRect(2400, 470, 120, 34);
    ctx.fillStyle = '#3d4a38';
    ctx.beginPath();
    ctx.arc(140, 468, 26, 0, Math.PI * 2);
    ctx.arc(2460, 468, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBench(ctx, x, y) {
    ctx.fillStyle = '#33302a';
    ctx.fillRect(x, y - 26, 110, 8);
    ctx.fillRect(x, y - 44, 110, 8);
    ctx.fillRect(x + 6, y - 44, 6, 44);
    ctx.fillRect(x + 98, y - 44, 6, 44);
    ctx.fillStyle = '#26241f';
    ctx.fillRect(x + 8, y - 6, 6, 8);
    ctx.fillRect(x + 96, y - 6, 6, 8);
  }

  /* 口論中の2人。仕様書の内部設定（中年男性は不満げ、若い男性の方が興奮）
     を、言葉ではなく身振りの速さと姿勢で表す。会話内容は出さない（M2以降）。 */
  function quarrelDrawables(nowMs) {
    var actors = (eventData && eventData.actors) || [];
    return actors.map(function (actor) {
      return {
        y: actor.y,
        draw: function (ctx, cam) {
          drawArguer(ctx, cam, actor, nowMs);
        }
      };
    });
  }

  function drawArguer(ctx, cam, actor, nowMs) {
    var sx = actor.x - cam.x;
    var sy = actor.y - cam.y;
    var fast = actor.tempo === 'fast';
    var freq = fast ? 0.011 : 0.005;
    var amp = fast ? 9 : 5;
    var sway = Math.sin(nowMs * freq) * amp;
    var bob = Math.abs(Math.sin(nowMs * freq * 1.7)) * 1.5;
    var isMiddle = actor.id === 'middle_man';
    var suitColor = isMiddle ? '#4a4440' : '#3f4a42';
    var skinColor = isMiddle ? '#c9a98c' : '#c4a88d';

    /* 影 */
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    /* 脚 */
    ctx.fillStyle = '#2e3138';
    ctx.fillRect(sx - 6, sy - 14, 4, 14);
    ctx.fillRect(sx + 2, sy - 14, 4, 14);

    /* 体 */
    ctx.fillStyle = suitColor;
    ctx.fillRect(sx - 8, sy - 34 - bob, 16, 21);

    /* 腕（身振り）。向き合う相手へ向けて動かす */
    ctx.fillStyle = suitColor;
    ctx.fillRect(sx + (actor.facing === 1 ? 6 : -14), sy - 32 - bob + sway * 0.3, 8, 4);

    /* 頭 */
    ctx.fillStyle = skinColor;
    ctx.fillRect(sx - 6, sy - 46 - bob, 12, 12);
    ctx.fillStyle = '#26221e';
    ctx.fillRect(sx - 6, sy - 46 - bob, 12, 4);
  }

  return {
    lamps: lamps,
    drawBackground: drawBackground,
    quarrelDrawables: quarrelDrawables
  };
};
