import { keymap, Text, View } from "nsh";
import { formatTime } from "./chart";
import { followBeatWithHaptics } from "./haptics";
import { Lane } from "./Lane";
import { duration, error, hint, position, restart, squeezing, status, toggle, track } from "./session";
import { Target } from "./Target";
import { Button, ProgressBar } from "./ui";
import { UpdateBanner } from "./UpdateBanner";
import { currentVersion } from "./updates";

const TOGGLE_LABEL = { idle: "开始", playing: "暂停", paused: "继续", ended: "再来一次" } as const;

/** The practice screen: the track, the lane, what to do now, and the controls. */
export function Practice() {
  keymap.bind("space", toggle, { when: "notEditing", overFocused: "pointer" });
  followBeatWithHaptics();
  const version = currentVersion();
  return (
    <View class="flex-1 items-center gap-4 bg-background px-5 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <View class="mt-4 w-full max-w-md gap-3 rounded-(--radius) border border-border bg-card p-4">
        <View class="flex-row items-center justify-between">
          <Text class="text-base font-semibold text-card-foreground">
            {track.title} · {track.bpm} BPM
          </Text>
          <Text class="text-sm text-muted-foreground">
            {formatTime(position())} / {formatTime(duration())}
          </Text>
        </View>
        <ProgressBar value={(position() / duration()) * 100} label="播放进度" />
      </View>

      <UpdateBanner />
      <Lane />
      <Target />

      <View class="items-center gap-1">
        <Text class={`text-5xl font-bold ${squeezing() ? "text-squeeze" : "text-relax"}`}>
          {squeezing() ? "夹紧" : "放松"}
        </Text>
        <Text class="text-sm text-muted-foreground">{error() ?? hint()}</Text>
      </View>

      <View class="flex-row gap-3">
        <Button label={TOGGLE_LABEL[status()]} onPress={toggle} />
        <Button label="从头开始" variant="ghost" onPress={restart} disabled={status() === "idle"} />
      </View>
      <Text class="mb-2 h-4 text-xs text-muted-foreground">{version ? `v${version}` : ""}</Text>
    </View>
  );
}
