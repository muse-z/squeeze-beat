import { Text } from "nsh";
import { Button as BaseButton } from "nsh/base";

/** The app's button. `primary` is a screen's one main action; `ghost` sits beside it. */
export function Button(props: {
  label: string;
  variant?: "primary" | "ghost";
  /** `sm` sits inside a bar; its touch area still reaches 44 points. */
  size?: "md" | "sm";
  disabled?: boolean;
  onPress: () => void;
}) {
  const small = () => props.size === "sm";
  const primary = () => (props.variant ?? "primary") === "primary";
  return (
    <BaseButton
      onPress={props.onPress}
      disabled={props.disabled}
      hitSlop={small() ? 6 : 0}
      class="items-center justify-center rounded-full transition-transform duration-100 active:scale-95 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
      classList={{
        "h-11 min-w-24 px-6": !small(),
        "h-8 px-4": small(),
        "bg-primary hover:bg-primary/90": primary(),
        "border border-border bg-card hover:bg-muted": !primary(),
      }}
    >
      <Text class={`text-sm font-semibold ${primary() ? "text-primary-foreground" : "text-foreground"}`}>
        {props.label}
      </Text>
    </BaseButton>
  );
}
