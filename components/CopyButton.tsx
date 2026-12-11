"use client";
import { copyText, toast } from "./SiteShell";

/**
 * 복사 버튼(시안의 .code button · .btn 모양). `text` 는 바로 복사하고, `src` 는 누를 때 그 파일을 받아 복사한다 —
 * 긴 본문(SKILL.md)을 페이지 페이로드에 한 번 더 싣지 않으려고. 결과는 화면 아래 알림으로 알린다.
 */
export default function CopyButton({
  text,
  src,
  label = "복사",
  className,
  title,
  fallbackTarget,
}: {
  text?: string;
  src?: string;
  label?: string;
  className?: string;
  title?: string;
  /** 복사가 막혔을 때 선택해 보여 줄 요소 id */
  fallbackTarget?: string;
}) {
  const copy = async () => {
    let ok = false;
    try {
      if (text !== undefined) ok = await copyText(text);
      else if (src) {
        const body = fetch(src).then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.text();
        });
        // Safari 는 사용자 동작 직후에 ClipboardItem 을 만들어야 한다 — 내용은 Promise 로 넘긴다
        if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
          await navigator.clipboard.write([new ClipboardItem({ "text/plain": body.then((t) => new Blob([t], { type: "text/plain" })) })]);
          ok = true;
        } else ok = await copyText(await body);
      }
    } catch {
      ok = false;
    }
    if (ok) return toast("복사했습니다.");
    toast("자동 복사를 사용할 수 없습니다. 표시된 텍스트를 직접 선택해 주세요.");
    const el = fallbackTarget ? document.getElementById(fallbackTarget) : null;
    if (el) {
      el.scrollIntoView({ block: "center" });
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  };
  return (
    <button type="button" className={className} onClick={copy} title={title}>
      {label}
    </button>
  );
}
