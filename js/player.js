'use strict';
/* プレイヤー（仕様8・23・24）。地面タップで移動。
   通常タップで歩く、ダブルタップで走る。目的地に着いたら止まる。 */
var Kenka = window.Kenka || (window.Kenka = {});

Kenka.createPlayer = function (cfg, walkable) {
  var p = {
    x: cfg.startX,
    y: cfg.startY,
    targetX: cfg.startX,
    targetY: cfg.startY,
    moving: false,
    running: false,
    facing: 1, /* 1: 右向き, -1: 左向き */
    walkPhase: 0,
    height: cfg.height
  };

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  p.setTarget = function (x, y, run) {
    p.targetX = clamp(x, walkable.xMin, walkable.xMax);
    p.targetY = clamp(y, walkable.yMin, walkable.yMax);
    p.running = !!run;
    var dx = p.targetX - p.x;
    var dy = p.targetY - p.y;
    p.moving = Math.hypot(dx, dy) > cfg.arriveRadius;
  };

  p.stop = function () {
    p.moving = false;
    p.targetX = p.x;
    p.targetY = p.y;
  };

  p.update = function (dtSeconds) {
    if (!p.moving) return;
    var dx = p.targetX - p.x;
    var dy = p.targetY - p.y;
    var dist = Math.hypot(dx, dy);
    if (dist <= cfg.arriveRadius) {
      p.x = p.targetX;
      p.y = p.targetY;
      p.moving = false;
      return;
    }
    var speed = p.running ? cfg.runSpeed : cfg.walkSpeed;
    var step = speed * dtSeconds;
    if (step >= dist) {
      p.x = p.targetX;
      p.y = p.targetY;
      p.moving = false;
    } else {
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
      if (Math.abs(dx) > 1) p.facing = dx > 0 ? 1 : -1;
    }
    p.walkPhase += dtSeconds * speed * 0.09;
  };

  /* 低彩度の簡易ドット絵風の人物。仮素材（正式アートは後から）。 */
  p.draw = function (ctx, cam) {
    var sx = p.x - cam.x;
    var sy = p.y - cam.y;
    var h = p.height;
    var bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 2 : 0;
    var legSwing = p.moving ? Math.sin(p.walkPhase) * 3 : 0;

    /* 影 */
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    /* 脚 */
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(sx - 6 + legSwing, sy - 14 - bob, 4, 14);
    ctx.fillRect(sx + 2 - legSwing, sy - 14 - bob, 4, 14);

    /* 体（上着） */
    ctx.fillStyle = '#5d616b';
    ctx.fillRect(sx - 8, sy - 34 - bob, 16, 21);

    /* 頭 */
    ctx.fillStyle = '#c9a98c';
    ctx.fillRect(sx - 6, sy - 46 - bob, 12, 12);

    /* 髪 */
    ctx.fillStyle = '#2c2620';
    ctx.fillRect(sx - 6, sy - 46 - bob, 12, 4);
  };

  return p;
};
