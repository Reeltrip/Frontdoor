// 가입 인증번호 남은 시간. 서버 응답의 expiresAt(5분)과 resendAvailableAt(60초)을 기준으로 세요

/** 남은 밀리초. 시각을 읽을 수 없거나 지났으면 0 */
export function remainingMs(until: string | undefined, now: number): number {
  if (!until) return 0;
  const end = Date.parse(until);
  return Number.isNaN(end) ? 0 : Math.max(0, end - now);
}

/** 4:59처럼 분:초. 1초가 안 남았어도 0:01로 보여서 0:00이 되면 바로 만료예요 */
export function formatRemaining(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
