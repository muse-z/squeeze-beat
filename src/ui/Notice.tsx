import { createMotion, Text, View } from "nsh";
import { motion } from "../motion";
import { Button } from "./Button";

/** A quiet bar with one line and one action, for something the user may act on later. */
export function Notice(props: { text: string; action: string; disabled?: boolean; onAction: () => void }) {
  // It drops into place from the card above it. A motion rests by itself under reduced motion.
  const arrival = createMotion({
    enter: { keyframes: { opacity: [0, 1], translateY: [-motion.noticeDrop, 0] } },
    duration: motion.noticeIn,
    easing: "easeOut",
  });
  return (
    <View
      style={{ opacity: arrival.opacity, transform: arrival.transform }}
      class="w-full max-w-md flex-row items-center gap-3 rounded-(--radius) border border-border bg-card py-2 pr-2 pl-4"
    >
      <Text class="flex-1 text-sm text-card-foreground">{props.text}</Text>
      <Button label={props.action} size="sm" onPress={props.onAction} disabled={props.disabled} />
    </View>
  );
}
