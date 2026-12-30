import { Progress } from "nsh/base";

/** A thin bar showing `value` percent of `label`'s extent. */
export function ProgressBar(props: { value: number; label: string }) {
  return (
    <Progress
      value={props.value}
      accessibilityLabel={props.label}
      trackClass="h-1 w-full overflow-hidden rounded-full bg-muted"
      indicatorClass="h-1 rounded-full bg-relax"
    />
  );
}
