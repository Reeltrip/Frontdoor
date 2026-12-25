import { useEffect, useState } from 'react';

/** 지금 보이는 카드가 이만큼 머물러야 Google 장소 정보를 불러요. 넘기면서 지나간 카드는 부르지 않아요 (STO-05) */
export const PLACE_DETAILS_SETTLE_MS = 600;

/**
 * 값이 delayMs 동안 그대로면 onSettle을 불러요. 그 전에 값이 바뀌면 이전 대기는 버려요.
 * undefined는 기다리지 않아요 (불러올 카드가 없음)
 */
export function createSettleGate<T>(onSettle: (value: T) => void, delayMs = PLACE_DETAILS_SETTLE_MS) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    set(value: T | undefined) {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      if (value === undefined) return;
      timer = setTimeout(() => {
        timer = undefined;
        onSettle(value);
      }, delayMs);
    },
    cancel() {
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
    },
  };
}

/**
 * value가 delayMs 동안 바뀌지 않으면 그 값을 돌려주고, 그 전에는 undefined예요.
 * 값이 바뀌면 바로 undefined로 돌아가서, 넘기는 중인 카드의 이전 값을 쓰지 않아요
 */
export function useSettledValue<T>(value: T | undefined, delayMs = PLACE_DETAILS_SETTLE_MS): T | undefined {
  const [settled, setSettled] = useState<{ value: T } | null>(null);

  useEffect(() => {
    const gate = createSettleGate<T>((next) => setSettled({ value: next }), delayMs);
    gate.set(value);
    return gate.cancel;
  }, [value, delayMs]);

  return settled && settled.value === value ? settled.value : undefined;
}
