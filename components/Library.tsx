"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LibCard, NavData } from "@/lib/nav";
import { withBase } from "@/lib/site";

const ALL = "전체";

/** 주소(?j=…)에 쓰는 분류 이름 — 영문 소문자. 화면 표시는 한글 이름 그대로다. 분류를 새로 만들면 여기에 추가한다(없으면 주소에 남기지 않는다). */
const JOB_SLUG: Record<string, string> = {
  "시작하기": "start",
  "시장·수요": "market-demand",
  "경쟁·브랜드": "competitors-brand",
  "고객 니즈": "customer-needs",
  "검색 여정": "search-journey",
  "콘텐츠": "content",
  "연동·개발": "integration",
  "리포트": "reports",
  "차트": "charts",
};
const JOB_BY_SLUG = Object.fromEntries(Object.entries(JOB_SLUG).map(([name, slug]) => [slug, name]));

/**
 * 스킬 라이브러리 — 업무 필터 · 검색 · 정렬. 상태는 주소의 물음표 뒤(?j=…&q=…&s=name)에 남겨 링크로 공유한다. 주소에 #을 쓰지 않는다.
 */
export default function Library({ cards, filters }: { cards: LibCard[]; filters: NavData["filters"] }) {
  const [job, setJob] = useState(ALL);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"recommended" | "name">("recommended");
  const keys = ["j", "q", "s"];

  const hydrated = useRef(false);
  useEffect(() => {
    // 상태는 주소의 물음표 뒤(?j=…&q=…&s=name)에 둔다. 예전 #주소(#j=…)로 들어오면 읽어서 지금 형식으로 바꾼다.
    const fromHash = new URLSearchParams(window.location.hash.slice(1));
    const legacy = keys.some((k) => fromHash.has(k));
    const h = legacy ? fromHash : new URLSearchParams(window.location.search);
    if (!keys.some((k) => h.has(k))) return;
    const raw = h.get("j");
    const j = raw ? JOB_BY_SLUG[raw] ?? raw : null; // 예전 한글 주소도 읽는다
    setJob(j && filters.some((f) => f.name === j) ? j : ALL);
    setQ(h.get("q") ?? "");
    setSort(h.get("s") === "name" ? "name" : "recommended");
    if (legacy) hydrated.current = true; // 다음 효과에서 주소를 지금 형식으로 다시 쓴다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    const h = new URLSearchParams(window.location.search); // j · q · s 만 바꾸고 다른 값(utm 등)은 그대로 둔다
    keys.forEach((k) => h.delete(k));
    if (job !== ALL && JOB_SLUG[job]) h.set("j", JOB_SLUG[job]);
    if (q) h.set("q", q);
    if (sort === "name") h.set("s", "name");
    const next = h.toString();
    const hashOurs = keys.some((k) => new URLSearchParams(window.location.hash.slice(1)).has(k));
    if (next === window.location.search.slice(1) && !hashOurs) return;
    window.history.replaceState(window.history.state, "", window.location.pathname + (next ? `?${next}` : ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job, q, sort]);

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = cards
    .filter((c) => (job === ALL || c.facets.includes(job)) && terms.every((t) => c.search.includes(t)))
    .sort((a, b) => (sort === "name" ? a.title.localeCompare(b.title, "ko") : a.rank - b.rank));

  return (
    <main className="library-page">
      <section className="section" id="skills">
        <div className="wrap">
          <div className="section-head">
            <div>
              <div className="doc-path">DaaS / 스킬 라이브러리</div>
              <h1>스킬 라이브러리</h1>
              <p>업무별 스킬을 검색하고 결과·설치 방법·명세를 확인하세요.</p>
              <a className="intro-banner" href={withBase("/about/")}>
                <span className="tag">처음이라면</span>
                <span>DaaS 스킬 소개에서 실행 흐름과 시작 방법을 먼저 확인하세요.</span>
                <span className="intro-banner-go" aria-hidden="true">→</span>
              </a>
            </div>
            <input className="search" id="search" type="search" aria-label="스킬 검색" placeholder="업무 질문 또는 스킬 검색" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="jobs" role="group" aria-label="업무·유형 필터">
            {[{ name: ALL, count: cards.length }, ...filters].map((f) => (
              <button key={f.name} className={`chip${job === f.name ? " active" : ""}`} aria-pressed={job === f.name} onClick={() => setJob(f.name)}>
                {f.name} <span className="filter-count">{f.count}</span>
              </button>
            ))}
          </div>
          <div className="catalog-toolbar">
            <span id="resultCount" role="status" aria-live="polite">{shown.length}개 스킬</span>
            <label>
              정렬{" "}
              <select id="sortOrder" title="업무 활용도에 따른 편집 추천순이며 실제 이용량 순위가 아닙니다." value={sort} onChange={(e) => setSort(e.target.value as "recommended" | "name")}>
                <option value="recommended">추천순</option>
                <option value="name">이름순</option>
              </select>
            </label>
          </div>
          <p className="library-reference-note">API는 최초 호출 순서로 표시합니다. ‘선택’은 조건부 호출이며, 검증이 남은 항목은 카드에 표시합니다.</p>
          <div className="grid" id="catalog">
            {shown.map((c) => (
              <article key={c.folder} className={`card${c.sample ? " has-sample" : ""}`}>
                {c.sample && (
                  <Link href={`/skills/${c.folder}/`} className="card-sample" tabIndex={-1} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={withBase(c.sample.img)} alt="" loading="lazy" width={1280} height={800} />
                    <span className="card-sample-caption">{c.sample.caption}</span>
                  </Link>
                )}
                <div className="eyebrow">{c.primary}</div>
                <h3>
                  <Link href={`/skills/${c.folder}/`}>{c.title}</Link>
                </h3>
                <p>{c.summary}</p>
                <div className="outputs">
                  {c.outputs.note && <span className="card-api-note">{c.outputs.note}</span>}
                  {c.outputs.tags.map((t) => (
                    <Link key={t.endpoint} className="tag endpoint-tag" title={t.title} href={t.href} aria-label={`${t.endpoint} API 문서 보기`}>
                      {t.endpoint}
                      {t.optional && <> <small>선택</small></>}
                    </Link>
                  ))}
                  {c.outputs.extra && <span className="tag">{c.outputs.extra}</span>}
                </div>
                <div className="card-bottom">
                  <span className="id">{c.folder}</span>
                </div>
              </article>
            ))}
          </div>
          {shown.length === 0 && <p id="empty" className="empty">일치하는 스킬이 없습니다. 다른 검색어나 업무를 선택해 주세요.</p>}
        </div>
      </section>
    </main>
  );
}
