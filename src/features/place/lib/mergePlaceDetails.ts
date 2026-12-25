import type { PlaceDetails } from '../api/placeDetails';
import type { Place } from '../model/place.types';

const OFF_MAP_CATEGORIES = new Set(['transportation', 'tip']);
const hasText = (value: string | undefined) => Boolean(value && value.trim());

export type MergedPlace = {
  place: Place;
  /** Google 값을 하나라도 채웠는지. 채웠으면 카드에 "Google Maps" 출처를 보여줘요 */
  isGoogleFilled: boolean;
};

/**
 * 카드 보기에서 불러온 Google 값으로 빈 칸만 채워요 (STO-05). 사용자·AI 값이 있으면 그 값을 그대로 둬요.
 * 화면에 보여주기만 하고 저장하지 않아요. 편집 카드·저장 요청에는 쓰지 않아요
 */
export function mergePlaceDetails(place: Place, details: PlaceDetails | undefined): MergedPlace {
  if (!details || OFF_MAP_CATEGORIES.has(place.category)) return { place, isGoogleFilled: false };

  let isGoogleFilled = false;
  const next: Place = { ...place };

  if (!hasText(place.address) && details.address) {
    next.address = details.address;
    isGoogleFilled = true;
  }
  if (!hasText(place.tag) && details.priceText) {
    next.tag = details.priceText;
    isGoogleFilled = true;
  }
  if (place.reviewCount === undefined && details.reviewCount !== null) {
    next.reviewCount = details.reviewCount;
    isGoogleFilled = true;
  }
  // summary는 [가는 길, 영업시간] 순서예요. 저장된 영업시간이 없을 때만 뒤에 붙여요
  const hasStoredHours = place.summaryFirstField === 'openingHours' || place.summary.filter(hasText).length >= 2;
  if (!hasStoredHours && details.openingHours) {
    next.summary = [...place.summary.filter(hasText), details.openingHours];
    isGoogleFilled = true;
  }

  return { place: isGoogleFilled ? next : place, isGoogleFilled };
}
