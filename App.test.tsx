import { expect, open, test } from "nsh/test";
import { buildChart, formatTime, phaseAt, tapSeconds } from "./src/chart";

const BPM = 60; // One beat a second keeps the arithmetic readable.

test("a chart rests one bar, then taps four times and holds three beats", () => {
  const chart = buildChart(BPM, 60);
  expect(chart.slice(0, 5).map((note) => [note.t, note.hold])).toEqual([[4, 0], [5, 0], [6, 0], [7, 0], [8, 3]]);
});

test("the phase follows the chart", () => {
  const chart = buildChart(BPM, 60);
  expect(phaseAt(chart, 1, BPM).kind).toBe("relax");
  expect(phaseAt(chart, 4.1, BPM).kind).toBe("tap");
  expect(phaseAt(chart, 4 + tapSeconds(BPM) + 0.01, BPM).kind).toBe("relax");
  expect(phaseAt(chart, 9, BPM)).toEqual({ kind: "hold", remaining: 2 });
  expect(phaseAt(chart, 11.5, BPM).kind).toBe("relax");
  expect(formatTime(75.9)).toBe("01:15");
});

test("the main button plays and pauses the track", async () => {
  const app = await open("./App.tsx");
  await app.waitFor("放松");
  await app.waitFor("00:00 / 00:58");
  await app.press("开始");
  await app.waitFor("暂停");
  expect(app.audio().map((call) => call.command)).toContain("resume");
  await app.press("暂停");
  await app.waitFor("继续");
  expect(app.audio().map((call) => call.command)).toContain("pause");
  expect(app.shows("更新")).toBe(false); // Nothing to update to in a development run.
});

test("starting over seeks the track to its start", async () => {
  const app = await open("./App.tsx");
  await app.press("开始");
  await app.waitFor("暂停");
  await app.press("从头开始");
  await app.waitUntil(() => app.audio().some((call) => call.command === "seek" && call.position === 0));
  await app.waitFor("暂停");
});
