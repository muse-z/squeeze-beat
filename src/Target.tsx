import { createAnimatedValue, effect, reduceMotion, Text, View } from "nsh";
import { motion } from "./motion";
import { holdLeft, squeezing } from "./session";

/** The ring on the hit line: orange and larger while squeezing, with the seconds a hold has left. */
export function Target() {
  const scale = createAnimatedValue(1);
  effect(() => {
    const to = squeezing() ? motion.squeezeScale : 1;
    if (reduceMotion()) scale.set(to);
    else void scale.spring(to, motion.phaseSpring);
  });
  return (
    <View
      class="-mt-16 h-32 w-32 items-center justify-center rounded-full border-4 bg-background"
      classList={{ "border-squeeze": squeezing(), "border-relax": !squeezing() }}
      style={{ transform: [{ scale }] }}
    >
      <If
        when={holdLeft() !== null}
        else={<View class="h-6 w-6 rounded-full" classList={{ "bg-squeeze": squeezing(), "bg-relax": !squeezing() }} />}
      >
        <Text class="text-2xl font-bold text-foreground">{(holdLeft() ?? 0).toFixed(1)}s</Text>
      </If>
    </View>
  );
}
