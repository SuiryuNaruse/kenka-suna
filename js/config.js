'use strict';
/* ケンカすな！ プロトタイプ01 — 仮設定の一覧（M0/M1）。
   未確定の数値・技術的な実装方法はここに集約する。
   仕様を変えるものではなく、プレイテストで検証するための仮置き。
   一覧の根拠と検証観点は docs/ASSUMPTIONS.md を参照。 */
var Kenka = window.Kenka || (window.Kenka = {});

Kenka.config = {
  /* 世界の大きさ（論理ピクセル）。画面より広く、カメラがプレイヤーを追う。 */
  world: { width: 2600, height: 720 },

  /* プレイヤーが歩ける範囲。駅舎の手前から道路の手前まで。 */
  walkable: { xMin: 40, xMax: 2560, yMin: 360, yMax: 680 },

  player: {
    startX: 700, startY: 560,
    walkSpeed: 95,   /* px/秒。仮設定：ゆっくりした歩行 */
    runSpeed: 230,   /* px/秒。仮設定：走行は歩行の約2.4倍 */
    arriveRadius: 4, /* 目的地とみなす距離 */
    height: 46        /* 描画上の身長（px） */
  },

  input: {
    tapMaxDurationMs: 250,      /* これより長い押下はタップとみなさない */
    tapMaxMovePx: 12,           /* 押下中の移動がこれ以下ならタップ */
    doubleTapWindowMs: 350,     /* 前回タップ終了からこの時間以内ならダブルタップ */
    doubleTapMaxDistancePx: 60  /* 2回のタップ位置がこの距離以内ならダブルタップ */
  },

  /* ゲーム内時刻。実時間と等速で進む（仕様7・26）。開始は夜21:30。 */
  clock: { startTime: '21:30:00', rate: 1.0 },

  pedestrians: {
    count: 10,
    lanes: [392, 436, 482],   /* 歩道上の通行レーン（y座標） */
    speedMin: 25,             /* px/秒 */
    speedMax: 60,             /* px/秒 */
    pauseChance: 0.3,         /* 立ち止まる通行人の割合 */
    pauseMinMs: 2000,
    pauseMaxMs: 6000
  },

  /* プレイヤー中心の距離制限視界（仕様22）の暫定表現。
     プレイヤーから clearRadius px 以内は明るく、外側を暗くする。 */
  vision: { enabled: true, clearRadius: 340, darkenAlpha: 0.55 },

  eventDataUrl: 'data/events.json'
};

/* 事件データのフォールバック。data/events.json が読めない場合
   （file:// で直接開いた場合など）に使う。内容は events.json と同一に保つこと。
   M2で事件データの扱いを見直すときに整理する。 */
Kenka.FALLBACK_EVENT = {
  id: 'prototype01',
  title: '夜の駅前での口論',
  scene: 'station_front_night',
  startTime: '21:30:00',
  note: 'M1時点では場面と移動のみ。会話・知覚・行動・終了はM2以降。',
  actors: [
    {
      id: 'middle_man',
      label: 'スーツ姿の中年男性',
      x: 1470, y: 440, facing: 1,
      mood: '不満げ',
      tempo: 'slow',
      note: '女性にしつこく声をかけ、若い男性に注意された'
    },
    {
      id: 'young_man',
      label: '若い男性',
      x: 1560, y: 440, facing: -1,
      mood: '興奮している',
      tempo: 'fast',
      note: '中年男性を注意したことが発端'
    }
  ]
};
