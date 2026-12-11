"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NavData } from "@/lib/nav";

const DAAS = "https://www.listeningmind.com/ko/daas";

/** 알림 한 줄 — 복사 결과 등. 어느 컴포넌트에서나 window 이벤트로 띄운다 */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent("catalog-toast", { detail: message }));
}

/** 비동기 Clipboard API 가 막혔을 때(Claude 앱 브라우저 패널 등)의 대안 — 숨긴 textarea 를 골라 execCommand("copy") */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

function Sidebar({ nav, path, hash }: { nav: NavData; path: string; hash: string }) {
  const onHome = path === "/";
  const onApi = path.startsWith("/data-api");
  const current = path.match(/^\/skills\/([^/]+)/)?.[1] ?? null;
  const cur = (on: boolean) => (on ? { className: "side-link current", "aria-current": "page" as const } : { className: "side-link" });
  // 상세에서는 그 스킬이 든 묶음만 펼치고, 홈에서는 모두 펼친다 (시안과 같다). 접고 펼친 상태는 페이지를 옮기면 다시 정한다.
  return (
    <aside id="site-navigation" className="docs-sidebar" aria-label="문서 탐색">
      <a className="docs-product" href={DAAS}>ListeningMind DaaS</a>
      <Disclosure className="side-section" open={!onApi} resetKey={path} summary={<>전체 스킬<span className="side-count">{nav.total}</span></>}>
        <div className="side-section-body">
          {onHome && <Link {...cur(true)} href="/">라이브러리 보기</Link>}
          {nav.groups.map((g) => (
            <Disclosure key={g.name} className="side-group" open={onHome || g.skills.some((s) => s.folder === current)} resetKey={path} summary={<>{g.name}<span className="side-count">{g.skills.length}</span></>}>
              <div className="side-group-items">
                {g.skills.map((s) => (
                  <Link key={s.folder} {...cur(s.folder === current)} href={`/skills/${s.folder}/`}>{s.title}</Link>
                ))}
              </div>
            </Disclosure>
          ))}
        </div>
      </Disclosure>
      <Disclosure className="side-section api-menu" open={onApi} resetKey={path} summary={<>데이터 API<span className="side-count">{nav.api.length}</span></>}>
        <div className="side-section-body">
          <Link {...cur(onApi)} href="/data-api/">API 개요</Link>
          {nav.api.map((a) => {
            const active = onApi && hash !== "" && a.href.endsWith(hash);
            return (
              <Link key={a.href} className={`side-link api-side-link${active ? " is-active" : ""}`} aria-current={active ? "location" : undefined} href={a.href} title={a.path}>
                {a.label}
              </Link>
            );
          })}
        </div>
      </Disclosure>
      <div className="side-resources">
        <div className="side-label">리소스</div>
        <a className="side-link" href="https://kr.listeningmind.com/data-api/api-reference/">공식 API 레퍼런스</a>
        <a className="side-link" href="https://kr.listeningmind.com/data-api/skills/">설치 가이드</a>
        <a className="side-link" href={DAAS}>DaaS 제품 소개</a>
      </div>
    </aside>
  );
}

/** details 를 상태로 다룬다 — 내장 브라우저마다 summary 토글이 다르게 동작해서 시안도 직접 열고 닫았다 */
function Disclosure({ className, open: initial, resetKey, summary, children }: { className: string; open: boolean; resetKey: string; summary: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(initial);
  useEffect(() => setOpen(initial), [initial, resetKey]);
  return (
    <details className={className} open={open}>
      <summary
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          setOpen((o) => !o);
        }}
      >
        {summary}
      </summary>
      {children}
    </details>
  );
}

export default function SiteShell({ nav, footer, children }: { nav: NavData; footer: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname() || "/";
  const [hash, setHash] = useState("");
  const [menu, setMenu] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [path]);

  useEffect(() => {
    const on = (e: Event) => {
      setMsg((e as CustomEvent<string>).detail);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMsg(null), 4500);
    };
    window.addEventListener("catalog-toast", on);
    return () => window.removeEventListener("catalog-toast", on);
  }, []);

  // 본문 HTML 조각(데이터 API 문서)의 «복사» 버튼 — data-copy-target 이 가리키는 요소의 글을 복사한다
  useEffect(() => {
    const on = async (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-copy-target]");
      if (!b) return;
      const el = document.getElementById(b.dataset.copyTarget!);
      if (!el) return;
      toast((await copyText(el.textContent ?? "")) ? "복사했습니다." : "자동 복사를 사용할 수 없습니다. 표시된 텍스트를 직접 선택해 주세요.");
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);

  const setMobile = useCallback((open: boolean, restore = true) => {
    const bottom = headerRef.current?.getBoundingClientRect().bottom;
    if (bottom !== undefined) document.documentElement.style.setProperty("--mobile-header-bottom", `${bottom}px`);
    document.body.classList.toggle("mobile-nav-open", open);
    setMenu(open);
    if (!open && restore) toggleRef.current?.focus();
  }, []);

  useEffect(() => setMobile(false, false), [path, hash, setMobile]);
  useEffect(() => {
    const mq = matchMedia("(max-width:760px)");
    const on = () => setMobile(false, false);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [setMobile]);
  useEffect(() => {
    if (!menu) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setMobile(false);
      if (e.key !== "Tab") return;
      const nav = document.getElementById("site-navigation");
      const f = [toggleRef.current, ...Array.from(nav?.querySelectorAll<HTMLElement>("a,summary") ?? [])].filter((el): el is HTMLElement => !!el && el.getClientRects().length > 0);
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", on);
    return () => document.removeEventListener("keydown", on);
  }, [menu, setMobile]);

  return (
    <>
      <header ref={headerRef}>
        <div className="wrap">
          <Link className="logo" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-listeningmind-ai.svg" alt="ListeningMind.AI" />
            <span className="logo-docs">DaaS <i>/</i> 스킬 라이브러리</span>
          </Link>
          <button ref={toggleRef} className="mobile-menu-toggle" aria-controls="site-navigation" aria-expanded={menu} onClick={() => setMobile(!menu, false)}>
            메뉴
          </button>
          <nav aria-label="주요 메뉴">
            <Link href="/#skills">스킬 라이브러리</Link>
            <Link href="/data-api/">데이터 API</Link>
            <a href="https://kr.listeningmind.com/docs/" target="_blank" rel="noopener">API 문서</a>
          </nav>
          <a className="btn" href={DAAS} target="_blank" rel="noopener">DaaS 도입 안내</a>
        </div>
      </header>
      <button className="mobile-menu-backdrop" aria-label="메뉴 닫기" tabIndex={-1} hidden={!menu} onClick={() => setMobile(false)} />
      <div className={`docs-shell${path === "/" ? " library-shell" : ""}`}>
        <Sidebar nav={nav} path={path} hash={hash} />
        {children}
      </div>
      <footer>
        <div className="wrap">{footer}</div>
      </footer>
      <div className={`toast${msg ? "" : " hidden"}`} role="status" id="toast">{msg}</div>
    </>
  );
}
