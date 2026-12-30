import { effect, platform, untracked } from "nsh";
import { Haptics } from "nsh/mobile";
import { holdLeft, squeezing, status } from "./session";

/**
 * Lets the user follow the beat without looking: a light tap for a quick
 * squeeze, a firmer one as a hold starts, a tick as a hold ends. iPhone only:
 * on a Mac it would tap the trackpad under a resting finger.
 */
export function followBeatWithHaptics() {
  if (platform.os !== "ios") return;
  let holding = false;
  effect(() => {
    const squeeze = squeezing();
    untracked(() => {
      if (status() !== "playing") {
        holding = false;
        return;
      }
      if (squeeze) {
        holding = holdLeft() !== null;
        Haptics.impact(holding ? "medium" : "light");
      } else if (holding) {
        holding = false;
        Haptics.selection();
      }
    });
  });
}
