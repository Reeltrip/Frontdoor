import { useState } from "react";
import type { LinkRow } from "./source.types";
import { isSupportedLink, UNSUPPORTED_LINK_MESSAGE } from "../lib/supportedLink";

export const INITIAL_LINK_COUNT = 1;

export function isLinkValid(value: string): boolean {
  try {
    const { protocol } = new URL(value.trim());
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/** 입력 칸 아래 안내. 주소 형식은 맞는데 지원하지 않는 곳이면 서버 안내와 같은 문구 */
export function getLinkHint(value: string): string | undefined {
  const trimmed = value.trim();
  if (trimmed === "" || !isLinkValid(trimmed)) return undefined;
  return isSupportedLink(trimmed) ? undefined : UNSUPPORTED_LINK_MESSAGE;
}

export function useLinkForm(initialLink = "") {
  const [rows, setRows] = useState<LinkRow[]>(() =>
    Array.from({ length: INITIAL_LINK_COUNT }, (_, index) => ({
      id: index,
      value: index === 0 ? initialLink : "",
    })),
  );
  const [nextId, setNextId] = useState(INITIAL_LINK_COUNT);

  const filledLinks = rows
    .map((row) => row.value.trim())
    .filter((value) => value !== "");

  // 서버는 지원하지 않는 링크가 하나라도 섞이면 요청 전체를 받지 않아서 여기서 먼저 막아요
  const canSubmit =
    filledLinks.length > 0 &&
    filledLinks.every((link) => isLinkValid(link) && isSupportedLink(link));

  const changeRow = (id: number, value: string) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, value } : row)),
    );
  };

  const removeRow = (id: number) => {
    setRows((current) => current.filter((row) => row.id !== id));
  };

  const addRow = () => {
    setRows((current) => [...current, { id: nextId, value: "" }]);
    setNextId((current) => current + 1);
  };

  return {
    rows,
    filledLinks,
    canSubmit,
    changeRow,
    removeRow,
    addRow,
  };
}
