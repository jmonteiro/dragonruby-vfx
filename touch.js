// Puts taps where they were aimed. bin/web_page adds this to every web build.
//
// The engine keeps the 1280x720 game at 16:9 and fills the rest of the window
// with black bars. It places a mouse click correctly, but it places a touch as
// a fraction of the whole window, as if the game filled it. On a phone the
// bars are wide, so a tap lands far from where it was aimed and the arrows at
// the edges cannot be hit. The engine does not say how big the window is, so
// the game cannot correct this; the page can.
//
// Each touch on the canvas is caught before the engine sees it and replaced
// by a copy moved so that the engine's mistake puts it back where it was.
(function () {
  var GAME_W = 1280, GAME_H = 720;
  var copies = new WeakSet();
  var TYPES = ["pointerdown", "pointermove", "pointerup", "pointercancel",
               "pointerover", "pointerout", "pointerenter", "pointerleave"];

  function correct(event) {
    if (event.pointerType !== "touch" || copies.has(event)) return;
    var canvas = document.getElementById("canvas");
    if (!canvas || event.target !== canvas) return;

    var box = canvas.getBoundingClientRect();
    var scale = Math.min(box.width / GAME_W, box.height / GAME_H);
    if (!(scale > 0)) return;
    var barX = (box.width - GAME_W * scale) / 2;
    var barY = (box.height - GAME_H * scale) / 2;
    if (barX < 0.5 && barY < 0.5) return; // no bars, nothing to correct

    // Where the finger is, as a fraction of the game rather than the window.
    var across = (event.clientX - box.left - barX) / (GAME_W * scale);
    var down = (event.clientY - box.top - barY) / (GAME_H * scale);

    var copy = new PointerEvent(event.type, {
      bubbles: event.bubbles, cancelable: event.cancelable, composed: event.composed, view: event.view,
      pointerId: event.pointerId, pointerType: event.pointerType, isPrimary: event.isPrimary,
      width: event.width, height: event.height, pressure: event.pressure,
      tangentialPressure: event.tangentialPressure, tiltX: event.tiltX, tiltY: event.tiltY, twist: event.twist,
      button: event.button, buttons: event.buttons, relatedTarget: event.relatedTarget,
      ctrlKey: event.ctrlKey, shiftKey: event.shiftKey, altKey: event.altKey, metaKey: event.metaKey,
      screenX: event.screenX, screenY: event.screenY,
      clientX: box.left + across * box.width,
      clientY: box.top + down * box.height
    });
    copies.add(copy);
    event.stopImmediatePropagation();
    canvas.dispatchEvent(copy);
  }

  TYPES.forEach(function (type) { window.addEventListener(type, correct, true); });
})();
