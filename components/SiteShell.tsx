"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NavData } from "@/lib/nav";
import { SITE_URL } from "@/lib/site";

// 엔터프라이즈 DaaS 랜딩(SITE_URL = 사이트가 올라간 자리와 같은 주소) — 좌측 패널 맨 위에서 잇는다. 스킬 라이브러리 첫 화면(/skills)은 바로 아래 "DaaS 스킬"이 맡는다.
const DAAS = SITE_URL;

/** 알림 한 줄 — 복사 결과 등. 어느 컴포넌트에서나 window 이벤트로 띄운다 */
// 잘못된 퍼센트 인코딩(#%E0%A4%A 등)은 decodeURIComponent 가 예외를 던져 화면 전체가 오류로 바뀐다 — 실패하면 원문을 쓴다
function safeDecode(v: string) {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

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

/** 스킬 라이브러리 목록 화면인가 — /skills 와 분류별 목록 /skills/category/<분류> */
const isLibrary = (path: string) => /^\/skills\/?$/.test(path) || path.startsWith("/skills/category/");

function Sidebar({ nav, path }: { nav: NavData; path: string }) {
  const onHome = isLibrary(path);
  const onApi = path.startsWith("/api");
  const current = onHome ? null : path.match(/^\/skills\/([^/]+)/)?.[1] ?? null;
  const cur = (on: boolean) => (on ? { className: "side-link current", "aria-current": "page" as const } : { className: "side-link" });
  // 상세에서는 그 스킬이 든 묶음만 펼치고, 홈에서는 모두 펼친다 (시안과 같다). 접고 펼친 상태는 페이지를 옮기면 다시 정한다.
  return (
    <aside id="site-navigation" className="docs-sidebar" aria-label="문서 탐색">
      <span className="docs-product">ListeningMind DaaS</span>
      <a className="side-link side-intro-link" href={DAAS}>엔터프라이즈 DaaS</a>
      <Link className={`side-link side-intro-link${onHome ? " current" : ""}`} aria-current={/^\/skills\/?$/.test(path) ? "page" : undefined} href="/skills">DaaS 스킬</Link>
      <Disclosure className="side-section" open={!onApi} resetKey={path} summary={<>전체 스킬<span className="side-count">{nav.total}</span></>}>
        <div className="side-section-body">
          {nav.groups.map((g) => (
            <Disclosure key={g.name} className="side-group" open={onHome || g.skills.some((s) => s.folder === current)} resetKey={path} summary={<>{g.name}<span className="side-count">{g.skills.filter((s) => !s.page).length}</span></>}>
              <div className="side-group-items">
                {g.skills.map((s) => (
                  <Link key={s.folder} {...cur(s.folder === current)} href={`/skills/${s.folder}`}>{s.title}</Link>
                ))}
              </div>
            </Disclosure>
          ))}
        </div>
      </Disclosure>
      <Disclosure className="side-section api-menu" open={onApi} resetKey={path} summary={<>데이터 API<span className="side-count">{nav.api.length}</span></>}>
        <div className="side-section-body">
          <Link {...cur(path === "/api/" || path === "/api")} href="/api">API 개요</Link>
          {nav.api.map((a) => {
            // 별칭 주소(/api/intent-finder)는 같은 이름으로 시작하는 엔드포인트(/api/intent-finder-keyword-list)를 현재 항목으로 표시한다
            const here = path.replace(/\/$/, "");
            const active = here === a.href || (!nav.api.some((x) => x.href === here) && a.href.startsWith(`${here}-`));
            return (
              <Link key={a.href} className={`side-link api-side-link${active ? " is-active" : ""}`} aria-current={active ? "location" : undefined} href={a.href} title={a.path}>
                {a.label}
              </Link>
            );
          })}
        </div>
      </Disclosure>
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
  const [menu, setMenu] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // 주소에 #을 쓰지 않는다.
  // 페이지 안 이동 링크(href="#…")를 눌러도 화면만 옮기고 주소는 그대로 둔다.
  useEffect(() => {
    const on = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link ? safeDecode(link.getAttribute("href")!.slice(1)) : "";
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ block: "start" });
      // 키보드 · 화면낭독기의 다음 위치도 옮긴다(주소를 바꾸지 않으므로 직접 옮겨야 한다)
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);

  // 열자마자 옮길 위치 — 엔드포인트 주소(/api/path-finder)면 그 엔드포인트, 예전 #주소로 들어왔으면 그 위치.
  // 예전 #주소는 옮긴 뒤 주소를 지금 형식으로 바꾼다(#api-path_finder → /api/path-finder, 그 밖의 #은 지움).
  // 문서가 길면(데이터 API) 글꼴이 늦게 들어와 줄 높이가 바뀌면서 위치가 어긋나므로, 몇 번 다시 맞추고 사용자가 직접 움직이면 그만둔다.
  useEffect(() => {
    const raw = safeDecode(window.location.hash.slice(1));
    if (raw.includes("=")) return; // 예전 필터 주소(#j=…)는 라이브러리가 처리한다
    const section = path.match(/^\/api\/([^/]+)\/?$/)?.[1];
    const old = raw.startsWith("api-") ? raw.replace(/_/g, "-") : raw;
    const id = old || (section ? `api-${section}` : "");
    if (!id) return;
    if (raw) {
      const here = window.location.pathname.replace(/\/$/, "");
      const isEndpoint = nav.api.some((a) => a.href.endsWith(`/api/${old.slice(4)}`));
      const next = path.startsWith("/api") && isEndpoint ? `${here.replace(/\/api.*$/, "")}/api/${old.slice(4)}` : here;
      window.history.replaceState(window.history.state, "", next + window.location.search);
    }
    let stop = false;
    const quit = () => { stop = true; };
    const fix = () => {
      const el = stop ? null : document.getElementById(id) ?? document.querySelector(`[id^="${CSS.escape(id)}-"]`);
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > 200) el.scrollIntoView({ behavior: "instant" as ScrollBehavior, block: "start" });
    };
    const timers = [0, 300, 1200, 2500].map((ms) => setTimeout(fix, ms));
    document.fonts?.ready.then(fix);
    const evs = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    evs.forEach((n) => window.addEventListener(n, quit, { passive: true }));
    return () => { stop = true; timers.forEach(clearTimeout); evs.forEach((n) => window.removeEventListener(n, quit)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    document.body.classList.toggle("mobile-nav-open", open);
    setMenu(open);
    if (!open && restore) toggleRef.current?.focus();
  }, []);

  useEffect(() => setMobile(false, false), [path, setMobile]);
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
      {/* 상단 머리말(GNB)은 두지 않는다 — 좁은 화면에서 좌측 패널을 여는 «메뉴» 버튼만 화면 오른쪽 아래에 둔다 */}
      <button ref={toggleRef} className="mobile-menu-toggle" aria-controls="site-navigation" aria-expanded={menu} onClick={() => setMobile(!menu, false)}>
        메뉴
      </button>
      <button className="mobile-menu-backdrop" aria-label="메뉴 닫기" tabIndex={-1} hidden={!menu} onClick={() => setMobile(false)} />
      <div className={`docs-shell${isLibrary(path) ? " library-shell" : ""}`}>
        <Sidebar nav={nav} path={path} />
        {children}
      </div>
      <footer>
        <div className="wrap">{footer}</div>
      </footer>
      <div className={`toast${msg ? "" : " hidden"}`} role="status" id="toast">{msg}</div>
    </>
  );
}
