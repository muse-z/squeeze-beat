import { Text, View } from "nsh";
import type { Note } from "./chart";
import { motion } from "./motion";
import { chart, fall } from "./session";

/** A tap's pill, and the cap at the leading end of a hold, in points. */
const PILL = 28;

function NoteView(props: { note: Note }) {
  // A note is placed once: where it is on the sheet never changes.
  const { t, hold } = props.note;
  const top = hold > 0 ? -(t + hold) * motion.fallSpeed : -t * motion.fallSpeed - PILL / 2;
  const height = hold > 0 ? hold * motion.fallSpeed : PILL;
  return (
    <View
      class={`absolute right-5 left-5 justify-end rounded-xl ${hold > 0 ? "bg-linear-to-b from-squeeze/25 to-squeeze/80" : ""}`}
      style={{ top, height }}
    >
      <View class="h-7 items-center justify-center rounded-xl bg-squeeze">
        <Text class="text-sm font-bold text-squeeze-foreground">夹</Text>
      </View>
    </View>
  );
}

/**
 * The lane notes fall down. Its bottom edge is the hit line: a note's leading
 * edge crosses it at the note's time. Every note sits on one sheet whose
 * `translateY` is the session's `fall`, so the whole chart moves as one view.
 */
export function Lane() {
  return (
    <View class="w-40 flex-1 overflow-hidden border-x border-border bg-lane" accessibilityLabel="节拍轨道">
      <View class="absolute right-0 bottom-0 left-0 h-0" style={{ transform: [{ translateY: fall }] }}>
        <Each of={chart} key={(note) => note.id}>
          {(note) => <NoteView note={note()} />}
        </Each>
      </View>
    </View>
  );
}
