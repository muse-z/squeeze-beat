import { AudioPlayer, computed, createAnimatedValue, MediaSession, signal } from "nsh";
import trackUrl from "../assets/practice-82bpm.wav";
import { buildChart, phaseAt } from "./chart";
import { motion } from "./motion";

/** The bundled track. Its length is 20 bars of 4 beats; the player's `load` corrects it. */
export const track = { title: "原创练习曲", bpm: 82, seconds: (60 / 82) * 4 * 20 };

export const chart = buildChart(track.bpm, track.seconds);

type Status = "idle" | "playing" | "paused" | "ended";

const statusSignal = signal<Status>("idle");
const positionSignal = signal(0);
const durationSignal = signal(track.seconds);
const errorSignal = signal<string | null>(null);

/** Where the session is. */
export const status = () => statusSignal();
/** The track's position in seconds, refreshed 20 times a second while it plays. */
export const position = () => positionSignal();
export const duration = () => durationSignal();
/** Why the track could not play, when it could not. */
export const error = () => errorSignal();

/**
 * How far the notes have fallen, in points: the lane binds it to the note
 * sheet's `translateY`. It runs as one native linear animation while the track
 * plays, so falling notes cost no JS per frame.
 */
export const fall = createAnimatedValue(0);

const phase = computed(() => phaseAt(chart, positionSignal(), track.bpm));
/** Whether the user should squeeze now. */
export const squeezing = computed(() => phase().kind !== "relax");
/** The seconds left of the hold under way, to a tenth; `null` outside a hold. */
export const holdLeft = computed(() => {
  const now = phase();
  return now.kind === "hold" ? Math.ceil(now.remaining * 10) / 10 : null;
});
/** The line under the phase label. */
export const hint = computed(() => {
  const kind = phase().kind;
  return kind === "hold" ? "保持住 · 别松懈" : kind === "tap" ? "快速夹紧" : "放松，等待下一个节拍";
});

const player = new AudioPlayer(trackUrl);

/**
 * Tells the system what plays. On iPhone this is also what makes the track
 * sound with the silent switch on, and keeps it going once the screen locks.
 */
function publish(state: "playing" | "paused") {
  MediaSession.metadata = { title: track.title, artist: "Squeeze Beat" };
  MediaSession.playbackState = state;
}
MediaSession.setActionHandler("play", () => {
  if (statusSignal() !== "playing") toggle();
});
MediaSession.setActionHandler("pause", () => {
  if (statusSignal() === "playing") toggle();
});

// The player reports its position only about 4 times a second, so the clock
// runs between reports: `anchorSeconds` at `anchorAt`, moving while `running`.
let anchorSeconds = 0;
let anchorAt = 0;
let running = false;
let ticker: ReturnType<typeof setInterval> | undefined;

/** A report further than this from the clock re-anchors it (seconds). */
const DRIFT = 0.12;

function now(): number {
  if (!running) return anchorSeconds;
  return Math.min(durationSignal(), anchorSeconds + (performance.now() - anchorAt) / 1000);
}

function anchor(seconds: number) {
  anchorSeconds = seconds;
  anchorAt = performance.now();
  positionSignal.set(seconds);
  fall.set(seconds * motion.fallSpeed);
  if (running) {
    const left = Math.max(0, durationSignal() - seconds);
    void fall.timing(durationSignal() * motion.fallSpeed, { duration: left * 1000, easing: "linear" });
  }
}

function setRunning(next: boolean) {
  const at = now();
  running = next;
  clearInterval(ticker);
  ticker = next ? setInterval(() => positionSignal.set(now()), 50) : undefined;
  anchor(at);
}

player.on("load", ({ duration: seconds }) => {
  if (Number.isFinite(seconds)) durationSignal.set(seconds);
});
player.on("progress", ({ currentTime }) => {
  if (running && Math.abs(currentTime - now()) > DRIFT) anchor(currentTime);
});
player.on("end", () => {
  setRunning(false);
  anchor(durationSignal());
  statusSignal.set("ended");
  publish("paused");
});
player.on("error", ({ code }) => {
  setRunning(false);
  statusSignal.set("paused");
  publish("paused");
  errorSignal.set(`音轨无法播放（${code}）`);
});

async function start() {
  errorSignal.set(null);
  publish("playing"); // Before the sound starts, so its first beat is heard too.
  try {
    await player.play();
  } catch {
    return; // `error` reported it.
  }
  statusSignal.set("playing");
  setRunning(true);
}

/** Plays, pauses, or plays again from the start once the track ended. */
export function toggle() {
  if (statusSignal() === "playing") {
    player.pause();
    setRunning(false);
    statusSignal.set("paused");
    publish("paused");
    return;
  }
  if (statusSignal() === "ended") {
    player.seek(0);
    anchor(0);
  }
  void start();
}

/** Goes back to the start, keeping whether it plays. */
export function restart() {
  player.seek(0);
  anchor(0);
  if (statusSignal() === "ended") statusSignal.set("paused");
}
