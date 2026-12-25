import { apiRequest } from '@/shared/api/client';

/**
 * GET /places/{placeId}/google-details 응답 (STO-05).
 * Google 값이라 서버도 저장하지 않고, 화면도 메모리에만 잠깐 둬요. 값이 없으면 null
 */
export type PlaceDetails = {
  address: string | null;
  openingHours: string | null;
  reviewCount: number | null;
  priceText: string | null;
  googleMapsUri: string | null;
};

type ApiPlaceDetails = {
  placeId: number;
  googlePlaceId?: string | null;
  address?: string | null;
  openingHours?: string | null;
  reviewCount?: number | null;
  priceText?: string | null;
  googleMapsUri?: string | null;
};

const text = (value: string | null | undefined) => (value && value.trim() ? value : null);

export async function fetchPlaceDetails(placeId: string, signal?: AbortSignal): Promise<PlaceDetails> {
  const item = await apiRequest<ApiPlaceDetails>(`/places/${encodeURIComponent(placeId)}/google-details`, { signal });
  return {
    address: text(item?.address),
    openingHours: text(item?.openingHours),
    reviewCount: typeof item?.reviewCount === 'number' ? item.reviewCount : null,
    priceText: text(item?.priceText),
    googleMapsUri: text(item?.googleMapsUri),
  };
}
