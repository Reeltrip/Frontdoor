import { after, before, mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

// STO-05 카드 보기에서만 Google 주소·영업시간·리뷰 수·가격을 불러와 빈 칸만 채워요

let server, merge, settle;

before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent' });
  merge = await server.ssrLoadModule('/src/features/place/lib/mergePlaceDetails.ts');
  settle = await server.ssrLoadModule('/src/features/place/lib/settledValue.ts');
});
after(async () => {
  await server.close();
});

const makePlace = (fields) => ({ id: '1', category: 'food', name: '이치란 본점', imageUrl: '', googlePlaceId: 'ChIJ1', summary: [], ...fields });
const DETAILS = {
  address: '후쿠오카시 하카타구 1-1',
  openingHours: '월요일: 11:00~23:00',
  reviewCount: 1200,
  priceText: '¥1,000~2,000',
  googleMapsUri: 'https://maps.google.com/?cid=1',
};

test('저장된 값이 없는 칸은 Google 값으로 채우고 출처를 표시해요', () => {
  const { place, isGoogleFilled } = merge.mergePlaceDetails(makePlace({}), DETAILS);
  assert.equal(isGoogleFilled, true);
  assert.equal(place.address, DETAILS.address);
  assert.equal(place.tag, DETAILS.priceText);
  assert.equal(place.reviewCount, 1200);
  assert.deepEqual(place.summary, [DETAILS.openingHours]);
});

test('사용자·AI가 넣은 값은 Google 값으로 덮지 않아요', () => {
  const stored = makePlace({
    address: '내가 고친 주소',
    tag: '라멘 980엔',
    reviewCount: 3,
    summary: ['하카타역 도보 5분', '11:00~24:00'],
    summaryFirstField: 'accessText',
  });
  const { place, isGoogleFilled } = merge.mergePlaceDetails(stored, DETAILS);
  assert.equal(isGoogleFilled, false);
  assert.equal(place, stored);
});

test('가는 길만 있으면 영업시간을 그 뒤에 붙여요', () => {
  const stored = makePlace({ summary: ['하카타역 도보 5분'], summaryFirstField: 'accessText', address: 'a', tag: 'b', reviewCount: 1 });
  const { place } = merge.mergePlaceDetails(stored, DETAILS);
  assert.deepEqual(place.summary, ['하카타역 도보 5분', DETAILS.openingHours]);
});

test('교통·팁 카드와 불러오지 못한 경우는 저장된 값만 보여요', () => {
  const tip = makePlace({ category: 'tip' });
  assert.equal(merge.mergePlaceDetails(tip, DETAILS).place, tip);
  const food = makePlace({});
  assert.deepEqual(merge.mergePlaceDetails(food, undefined), { place: food, isGoogleFilled: false });
});

test('카드가 0.6초 머물러야 불러요. 그 전에 넘기면 지나간 카드는 부르지 않아요', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const settled = [];
    const gate = settle.createSettleGate((value) => settled.push(value));
    assert.equal(settle.PLACE_DETAILS_SETTLE_MS, 600);

    gate.set('1');
    mock.timers.tick(599);
    gate.set('2');
    mock.timers.tick(599);
    assert.deepEqual(settled, []);
    mock.timers.tick(1);
    assert.deepEqual(settled, ['2']);

    gate.set('3');
    gate.set(undefined);
    mock.timers.tick(1000);
    assert.deepEqual(settled, ['2']);

    gate.set('4');
    gate.cancel();
    mock.timers.tick(1000);
    assert.deepEqual(settled, ['2']);
  } finally {
    mock.timers.reset();
  }
});
