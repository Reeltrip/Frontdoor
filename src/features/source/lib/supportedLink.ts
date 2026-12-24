// 분석할 수 있는 링크는 유튜브·인스타그램·네이버 블로그뿐이에요 (12-21 정책 COL-02). BE SourceUrlParser와 같은 규칙이에요
export const UNSUPPORTED_LINK_MESSAGE = "아직 지원하지 않는 링크예요";

const isHost = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

/** 지원하는 곳의 주소인지. 주소 형식이 틀리면 false */
export function isSupportedLink(value: string): boolean {
  try {
    const host = new URL(value.trim()).hostname.toLowerCase();
    return (
      isHost(host, "youtube.com") ||
      isHost(host, "youtu.be") ||
      isHost(host, "instagram.com") ||
      isHost(host, "blog.naver.com") ||
      host === "naver.me"
    );
  } catch {
    return false;
  }
}
