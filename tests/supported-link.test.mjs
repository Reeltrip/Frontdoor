import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

let server;
let isSupportedLink;
let getLinkHint;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    logLevel: "silent",
  });
  ({ isSupportedLink } = await server.ssrLoadModule("/src/features/source/lib/supportedLink.ts"));
  ({ getLinkHint } = await server.ssrLoadModule("/src/features/source/model/useLinkForm.ts"));
});

after(async () => {
  await server.close();
});

test("유튜브·인스타그램·네이버 블로그 링크만 지원한다", () => {
  for (const link of [
    "https://youtu.be/abcDEF12345",
    "https://www.youtube.com/shorts/abcDEF12345?si=x",
    "https://m.youtube.com/watch?v=abcDEF12345",
    "https://www.instagram.com/reel/DAbc123/",
    "https://blog.naver.com/traveler/223000000001",
    "https://m.blog.naver.com/traveler/223000000001",
    "https://naver.me/xYz123",
  ]) {
    assert.equal(isSupportedLink(link), true, link);
  }
  for (const link of [
    "https://traveler.tistory.com/1",
    "https://youtube.com.attacker.test/demo",
    "https://map.naver.com/p/entry/place/1",
    "not-a-url",
  ]) {
    assert.equal(isSupportedLink(link), false, link);
  }
});

test("주소 형식은 맞는데 지원하지 않는 곳이면 칸 아래에 서버와 같은 안내를 띄운다", () => {
  assert.equal(getLinkHint("https://traveler.tistory.com/1"), "아직 지원하지 않는 링크예요");
  assert.equal(getLinkHint("https://youtu.be/abcDEF12345"), undefined);
  // 입력 중이거나 형식이 틀린 값에는 안내를 띄우지 않아요
  assert.equal(getLinkHint(""), undefined);
  assert.equal(getLinkHint("youtu"), undefined);
});
