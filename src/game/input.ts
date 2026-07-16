import type { GameAction } from "./types";

const SWIPE_THRESHOLD = 26;

/**
 * Unified keyboard + touch controls.
 * Keyboard: arrows / WASD, Space = jump, Escape/P = pause.
 * Touch: swipe left/right = lanes, swipe up = jump, swipe down = slide.
 */
export function attachInput(target: HTMLElement, onAction: (action: GameAction) => void) {
  const onKey = (event: KeyboardEvent) => {
    const map: Record<string, GameAction | undefined> = {
      ArrowLeft: "left",
      a: "left",
      ArrowRight: "right",
      d: "right",
      ArrowUp: "jump",
      w: "jump",
      " ": "jump",
      ArrowDown: "slide",
      s: "slide",
      Escape: "pause",
      p: "pause",
    };
    const action = map[event.key];
    if (action) {
      event.preventDefault();
      onAction(action);
    }
  };

  let touchX = 0;
  let touchY = 0;
  const onTouchStart = (event: TouchEvent) => {
    touchX = event.touches[0].clientX;
    touchY = event.touches[0].clientY;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const dx = event.changedTouches[0].clientX - touchX;
    const dy = event.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) < SWIPE_THRESHOLD && Math.abs(dy) < SWIPE_THRESHOLD) return;
    if (Math.abs(dx) > Math.abs(dy)) onAction(dx > 0 ? "right" : "left");
    else onAction(dy > 0 ? "slide" : "jump");
  };

  window.addEventListener("keydown", onKey);
  target.addEventListener("touchstart", onTouchStart, { passive: true });
  target.addEventListener("touchend", onTouchEnd, { passive: true });

  return () => {
    window.removeEventListener("keydown", onKey);
    target.removeEventListener("touchstart", onTouchStart);
    target.removeEventListener("touchend", onTouchEnd);
  };
}
