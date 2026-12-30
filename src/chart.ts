/** One cue of a chart: squeeze from `t` (seconds) for `hold` seconds. A tap's `hold` is 0. */
export type Note = { id: string; t: number; hold: number };

/** What the user should be doing at a moment of the track. */
export type Phase =
  | { kind: "relax" }
  | { kind: "tap" }
  | { kind: "hold"; remaining: number };

/** How long a tap counts as "squeeze", as a share of a beat. */
const TAP_BEATS = 0.45;

/** How long a tap's squeeze lasts at `bpm`, in seconds. */
export function tapSeconds(bpm: number): number {
  return (60 / bpm) * TAP_BEATS;
}

/**
 * A chart for a track of `seconds` at `bpm`: one bar of rest, then eight-beat
 * phrases alternating "four taps, a three-beat hold" and "a three-beat hold,
 * three taps", each ending on a beat of rest.
 */
export function buildChart(bpm: number, seconds: number): Note[] {
  const beat = 60 / bpm;
  const notes: Note[] = [];
  const add = (atBeat: number, holdBeats: number) => {
    const t = atBeat * beat;
    if (t + holdBeats * beat <= seconds - beat) notes.push({ id: `n${notes.length}`, t, hold: holdBeats * beat });
  };
  for (let start = 4, phrase = 0; start * beat < seconds; start += 8, phrase++) {
    if (phrase % 2 === 0) {
      for (const b of [0, 1, 2, 3]) add(start + b, 0);
      add(start + 4, 3);
    } else {
      add(start, 3);
      for (const b of [4, 5, 6]) add(start + b, 0);
    }
  }
  return notes;
}

/** What `chart` asks for at `time` (seconds). `chart` is sorted by `t`. */
export function phaseAt(chart: readonly Note[], time: number, bpm: number): Phase {
  const tap = tapSeconds(bpm);
  for (const note of chart) {
    if (note.t > time) break;
    if (note.hold > 0 && time < note.t + note.hold) return { kind: "hold", remaining: note.t + note.hold - time };
    if (note.hold === 0 && time < note.t + tap) return { kind: "tap" };
  }
  return { kind: "relax" };
}

/** `seconds` as `mm:ss`. */
export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}
