import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';

// 가입 닉네임 화면에서 약관 전문 보기 (#244)

let server, NicknamePage, PolicySheet, terms;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent' });
  ({ default: NicknamePage } = await server.ssrLoadModule('/src/pages/NicknamePage/NicknamePage.tsx'));
  ({ default: PolicySheet } = await server.ssrLoadModule('/src/features/auth/ui/PolicySheet.tsx'));
  terms = await server.ssrLoadModule('/src/shared/content/terms.ts');
});
after(async () => { await server.close(); });

const renderNickname = () => renderToString(React.createElement(MemoryRouter, null, React.createElement(NicknamePage)));

test('약관 항목 3개마다 보기 버튼이 있어요', () => {
  const html = renderNickname();
  assert.match(html, /aria-label="이용약관 전문 보기"/);
  assert.match(html, /aria-label="개인정보 수집 및 이용 전문 보기"/);
  assert.match(html, /aria-label="마케팅 정보 수신 전문 보기"/);
});

test('보기 버튼은 체크박스 label 밖에 있고 폼을 제출하지 않아요', () => {
  const html = renderNickname();
  for (const label of html.match(/<label[\s\S]*?<\/label>/g)) assert.doesNotMatch(label, /보기/);
  const viewButtons = html.match(/<button[^>]*>보기<\/button>/g);
  assert.equal(viewButtons.length, 3);
  for (const button of viewButtons) assert.match(button, /type="button"/);
});

test('처음에는 약관 시트가 닫혀 있어요', () => {
  assert.doesNotMatch(renderNickname(), /role="dialog"/);
});

test('시트는 terms.ts의 본문을 그대로 보여주고, 마케팅은 자리표시 문구예요', () => {
  const termsHtml = renderToString(React.createElement(PolicySheet, { kind: 'terms', onClose: () => {}, isInline: true }));
  assert.match(termsHtml, /서비스 이용약관/);
  assert.match(termsHtml, /제1조 \(목적\)/);

  const marketingHtml = renderToString(React.createElement(PolicySheet, { kind: 'marketing', onClose: () => {}, isInline: true }));
  assert.match(marketingHtml, new RegExp(terms.POLICY_PLACEHOLDER_TEXT));
  assert.equal(terms.POLICIES.marketing.isPlaceholder, true);
  assert.equal(terms.POLICIES.terms.isPlaceholder, false);
});
