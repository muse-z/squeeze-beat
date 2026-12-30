import { mount, platform } from "nsh";
import { Window } from "nsh/desktop";
import { Practice } from "./src/Practice";
import { watchForUpdates } from "./src/updates";

mount(() =>
  platform.desktop ? (
    <Window id="main" title="Squeeze Beat" defaultSize={{ width: 420, height: 780 }}>
      {Practice}
    </Window>
  ) : (
    <Practice />
  ),
);

watchForUpdates();
