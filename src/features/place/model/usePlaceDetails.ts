import { useQuery } from '@tanstack/react-query';
import { fetchPlaceDetails } from '../api/placeDetails';
import { placeKeys } from '../api/places';
import { useSettledValue } from '../lib/settledValue';
import type { Place } from './place.types';

const DETAILS_CACHE_MS = 5 * 60_000;

/**
 * 카드 보기에서 지금 보이는 카드의 Google 주소·영업시간·리뷰 수·가격 (STO-05).
 * 0.6초 머문 장소 카드만 부르고, 실패(429·502 포함)하면 undefined라서 저장된 값만 보여요.
 * 메모리 캐시 5분만 두고 저장소에 남기지 않아요
 */
export function usePlaceDetails(place: Place | undefined, { isEnabled = true }: { isEnabled?: boolean } = {}) {
  const candidateId =
    isEnabled && place?.googlePlaceId && place.category !== 'transportation' && place.category !== 'tip'
      ? place.id
      : undefined;
  const placeId = useSettledValue(candidateId);

  const query = useQuery({
    queryKey: placeKeys.googleDetails(placeId ?? ''),
    queryFn: ({ signal }) => fetchPlaceDetails(placeId as string, signal),
    enabled: placeId !== undefined,
    staleTime: DETAILS_CACHE_MS,
    gcTime: DETAILS_CACHE_MS,
    retry: 0,
    refetchOnWindowFocus: false,
  });

  return placeId !== undefined && placeId === place?.id ? query.data : undefined;
}
