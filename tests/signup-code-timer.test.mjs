import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

let server;
let formatRemaining;
let remainingMs;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    logLevel: "silent",
  });
  ({ formatRemaining, remainingMs } = await server.ssrLoadModule("/src/features/auth/lib/codeTimer.ts"));
});

after(async () => {
  await server.close();
});

test("서버가 준 만료 시각까지 남은 시간을 분:초로 보여준다", () => {
  const now = Date.parse("2026-12-24T10:00:00+09:00");
  const ms = remainingMs("2026-12-24T10:05:00+09:00", now);
  assert.equal(ms, 5 * 60 * 1000);
  assert.equal(formatRemaining(ms), "5:00");
  assert.equal(formatRemaining(ms - 1000), "4:59");
});

test("1초가 안 남아도 0:01이고, 지나면 0이라 만료로 본다", () => {
  assert.equal(formatRemaining(200), "0:01");
  const now = Date.parse("2026-12-24T10:05:01+09:00");
  assert.equal(remainingMs("2026-12-24T10:05:00+09:00", now), 0);
  assert.equal(formatRemaining(0), "0:00");
});

test("시각이 없거나 읽을 수 없으면 0이다", () => {
  assert.equal(remainingMs(undefined, Date.now()), 0);
  assert.equal(remainingMs("not-a-date", Date.now()), 0);
});
