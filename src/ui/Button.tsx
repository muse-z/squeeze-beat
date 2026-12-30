import { Text } from "nsh";
import { Button as BaseButton } from "nsh/base";

/** The app's button. `primary` is a screen's one main action; `ghost` sits beside it. */
export function Button(props: {
  label: string;
  variant?: "primary" | "ghost";
  disabled?: boolean;
  onPress: () => void;
}) {
  const primary = () => (props.variant ?? "primary") === "primary";
  return (
    <BaseButton
      onPress={props.onPress}
      disabled={props.disabled}
      class="h-11 min-w-24 items-center justify-center rounded-full px-6 transition-transform duration-100 active:scale-95 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
      classList={{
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
