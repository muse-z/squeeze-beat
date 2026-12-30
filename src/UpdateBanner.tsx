import { status } from "./session";
import { Notice } from "./ui";
import { applyFailed, applying, applyUpdate, offer } from "./updates";

/** Offers a new version between practices: never while the track plays, as taking it restarts the app. */
export function UpdateBanner() {
  const text = () =>
    applyFailed() ? "更新失败，请检查网络后重试" : applying() ? "正在更新…" : `新版本 ${offer()?.version ?? ""} 已就绪`;
  return (
    <If when={offer() !== null && status() !== "playing"}>
      <Notice text={text()} action={applyFailed() ? "重试" : "更新"} disabled={applying()} onAction={() => void applyUpdate()} />
    </If>
  );
}
