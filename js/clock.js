'use strict';
/* ゲーム内時計（仕様7・26）。リアルタイム制。カウントダウンなし。
   実時間と等速（rate=1.0）で進む。表示は HH:MM:SS。 */
var Kenka = window.Kenka || (window.Kenka = {});

Kenka.createClock = function (startHms, rate) {
  var parts = String(startHms || '21:30:00').split(':').map(Number);
  var seconds = (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
  var r = (typeof rate === 'number' && rate > 0) ? rate : 1.0;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  return {
    rate: r,
    update: function (dtMs) {
      seconds += (dtMs / 1000) * r;
    },
    getSeconds: function () { return seconds; },
    format: function () {
      var s = Math.floor(seconds) % 86400;
      var h = Math.floor(s / 3600);
      var m = Math.floor((s % 3600) / 60);
      var sec = s % 60;
      return pad(h) + ':' + pad(m) + ':' + pad(sec);
    }
  };
};
