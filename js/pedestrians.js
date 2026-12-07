'use strict';
/* 通行人（仕様25のうち背景移動の部分）。
   M1の範囲：歩道のレーンに沿って歩き、たまに立ち止まる。
   状況反応（停止・回避・撮影）や会話・協力要請・自発的仲裁はM2以降。 */
var Kenka = window.Kenka || (window.Kenka = {});

Kenka.createPedestrians = function (cfg, worldWidth, randomFn) {
  var rand = randomFn || Math.random;
  var palette = ['#6b6f7a', '#7a6f66', '#5f6b62', '#71667a', '#666a72', '#77695a'];

  function makePed(spawnX) {
    var dir = spawnX === null ? (rand() < 0.5 ? 1 : -1) : (spawnX < 0 ? 1 : -1);
    var lane = cfg.lanes[Math.floor(rand() * cfg.lanes.length)];
    var ped = {
      x: spawnX === null ? rand() * worldWidth : spawnX,
      y: lane,
      dir: dir,
      speed: cfg.speedMin + rand() * (cfg.speedMax - cfg.speedMin),
      scale: 0.9 + rand() * 0.2,
      color: palette[Math.floor(rand() * palette.length)],
      walkPhase: rand() * Math.PI * 2,
      state: 'walk',
      pauseUntil: 0,
      hasPause: rand() < cfg.pauseChance,
      pauseX: rand() * worldWidth,
      pausedOnce: false
    };
    return ped;
  }

  var peds = [];
  for (var i = 0; i < cfg.count; i++) peds.push(makePed(null));

  function respawn(ped) {
    var fresh = makePed(ped.dir === 1 ? -30 : worldWidth + 30);
    /* 進行方向を保ったまま反対側から再登場させる */
    fresh.dir = ped.dir;
    fresh.x = ped.dir === 1 ? -30 : worldWidth + 30;
    var keys = Object.keys(fresh);
    for (var i = 0; i < keys.length; i++) ped[keys[i]] = fresh[keys[i]];
  }

  return {
    list: peds,
    count: function () { return peds.length; },
    update: function (dtSeconds, nowMs) {
      for (var i = 0; i < peds.length; i++) {
        var ped = peds[i];
        if (ped.state === 'pause') {
          if (nowMs >= ped.pauseUntil) ped.state = 'walk';
          continue;
        }
        if (ped.hasPause && !ped.pausedOnce) {
          var crossed = (ped.dir === 1 && ped.x >= ped.pauseX) ||
                        (ped.dir === -1 && ped.x <= ped.pauseX);
          if (crossed) {
            ped.state = 'pause';
            ped.pausedOnce = true;
            ped.pauseUntil = nowMs + cfg.pauseMinMs +
              rand() * (cfg.pauseMaxMs - cfg.pauseMinMs);
            continue;
          }
        }
        ped.x += ped.dir * ped.speed * dtSeconds;
        ped.walkPhase += dtSeconds * ped.speed * 0.09;
        if (ped.x < -40 || ped.x > worldWidth + 40) respawn(ped);
      }
    },
    draw: function (ctx, cam) {
      for (var i = 0; i < peds.length; i++) {
        var ped = peds[i];
        var sx = ped.x - cam.x;
        var sy = ped.y - cam.y;
        var h = 44 * ped.scale;
        var bob = ped.state === 'walk' ? Math.abs(Math.sin(ped.walkPhase)) * 2 : 0;
        var legSwing = ped.state === 'walk' ? Math.sin(ped.walkPhase) * 3 : 0;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 11 * ped.scale, 4 * ped.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#33363d';
        ctx.fillRect(sx - 6 * ped.scale + legSwing, sy - 13 * ped.scale - bob, 4 * ped.scale, 13 * ped.scale);
        ctx.fillRect(sx + 2 * ped.scale - legSwing, sy - 13 * ped.scale - bob, 4 * ped.scale, 13 * ped.scale);

        ctx.fillStyle = ped.color;
        ctx.fillRect(sx - 8 * ped.scale, sy - h * 0.72 - bob, 16 * ped.scale, 20 * ped.scale);

        ctx.fillStyle = '#c4a88d';
        ctx.fillRect(sx - 6 * ped.scale, sy - h - bob, 12 * ped.scale, 12 * ped.scale);

        ctx.fillStyle = '#26221e';
        ctx.fillRect(sx - 6 * ped.scale, sy - h - bob, 12 * ped.scale, 4 * ped.scale);
      }
    }
  };
};
