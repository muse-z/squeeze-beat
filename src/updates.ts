import { openUrl, signal } from "nsh";
import {
  type AppUpdate,
  checkForPackage,
  checkForUpdate,
  downloadPackage,
  downloadUpdate,
  installAndRestart,
  restartToPackage,
  runningPackage,
  shellInfo,
} from "nsh/updater";

/**
 * What the update banner offers. `package` is new app code, already downloaded;
 * `app` is a whole new app, for a change a package cannot carry.
 */
export type Offer = { kind: "package"; version: string } | { kind: "app"; version: string; update: AppUpdate };

/** How often a running app asks GitHub again. */
const CHECK_EVERY = 6 * 60 * 60 * 1000;

const offerSignal = signal<Offer | null>(null);
const busySignal = signal(false);
const failedSignal = signal(false);

export const offer = () => offerSignal();
/** The user accepted the offer and it is under way. */
export const applying = () => busySignal();
/** The last attempt to apply the offer failed; it can be tried again. */
export const applyFailed = () => failedSignal();

/** The version of the code that runs, or `null` in a development run. */
export const currentVersion = (): string | null => runningPackage()?.version ?? shellInfo().version ?? null;

let checking = false;

async function check() {
  if (checking || busySignal() || offerSignal()) return;
  checking = true;
  try {
    const found = await checkForPackage();
    if (found) {
      await downloadPackage();
      offerSignal.set({ kind: "package", version: found.version });
      return;
    }
    const update = await checkForUpdate();
    // With `shell` the code is current and only the runtime is behind: nothing the user would notice.
    if (update && !update.shell) offerSignal.set({ kind: "app", version: update.version, update });
  } catch (error) {
    // Offline, or no release yet. Practice does not depend on it, and the next check tries again.
    console.warn("update check failed:", error);
  } finally {
    checking = false;
  }
}

/** Checks now and every few hours. Call it once, as the app starts. */
export function watchForUpdates() {
  void check();
  setInterval(() => void check(), CHECK_EVERY);
}

/** Moves to the offered version. The app restarts, so only call it when the user asks. */
export async function applyUpdate() {
  const accepted = offerSignal();
  if (!accepted || busySignal()) return;
  busySignal.set(true);
  failedSignal.set(false);
  try {
    if (accepted.kind === "package") await restartToPackage();
    else if (accepted.update.canInstall) {
      await downloadUpdate();
      await installAndRestart();
    } else await openUrl(accepted.update.url);
  } catch (error) {
    console.warn("update failed:", error);
    failedSignal.set(true);
  }
  busySignal.set(false);
}
