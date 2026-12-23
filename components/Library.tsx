"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { JOB_BY_SLUG, JOB_SLUG, categoryLabel, type LibCard, type NavData } from "@/lib/nav";
import { withBase } from "@/lib/site";

const ALL = "전체";

/**
 * 스킬 라이브러리 — 업무 필터 · 검색 · 정렬.
 * 분류는 주소의 경로로 연다: /skills (전체) · /skills/category/reports (분류별, 페이지가 따로 만들어져 검색에 잡힌다).
 * 검색어와 정렬은 물음표 뒤(?q=…&s=name)에 남긴다. 주소에 #을 쓰지 않는다.
 * 예전 주소(?j=reports · #j=리포트)로 들어오면 지금 주소로 옮긴다.
 */
export default function Library({ cards, filters, job = ALL }: { cards: LibCard[]; filters: NavData["filters"]; job?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"recommended" | "name">("recommended");
  const [base, setBase] = useState(""); // 주소의 다른 값(utm 등) — 분류를 옮길 때도 들고 간다
  const pathOf = (name: string) => (name !== ALL && JOB_SLUG[name] ? `/skills/category/${JOB_SLUG[name]}` : "/skills");
  const queryOf = (query: string, order: string, base = "") => {
    const h = new URLSearchParams(base); // q · s 만 바꾸고 다른 값(utm 등)은 그대로 둔다
    ["j", "q", "s"].forEach((k) => h.delete(k));
    if (query) h.set("q", query);
    if (order === "name") h.set("s", "name");
    const next = h.toString();
    return next ? `?${next}` : "";
  };

  const hydrated = useRef(false);
  useEffect(() => {
    const fromHash = new URLSearchParams(window.location.hash.slice(1));
    const legacyHash = ["j", "q", "s"].some((k) => fromHash.has(k));
    const h = legacyHash ? fromHash : new URLSearchParams(window.location.search);
    const query = h.get("q") ?? "";
    const order = h.get("s") === "name" ? "name" : "recommended";
    setQ(query);
    setSort(order);
    setBase(window.location.search);
    const raw = h.get("j");
    const name = raw ? (JOB_BY_SLUG[raw] ? JOB_BY_SLUG[raw] : raw) : null; // 예전 한글 주소도 읽는다
    if (name && name !== job && filters.some((f) => f.name === name) && JOB_SLUG[name]) {
      router.replace(pathOf(name) + queryOf(query, order, window.location.search));
      return;
    }
    if (legacyHash || raw) {
      window.history.replaceState(window.history.state, "", window.location.pathname + queryOf(query, order, window.location.search));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    const next = queryOf(q, sort, window.location.search);
    if (next === window.location.search) return;
    window.history.replaceState(window.history.state, "", window.location.pathname + next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, sort]);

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
              <div className="doc-path">DaaS / {job === ALL ? "스킬 라이브러리" : <><Link href="/skills">스킬 라이브러리</Link> / {job}</>}</div>
              <h1>{job === ALL ? "스킬 라이브러리" : categoryLabel(job)}</h1>
              <p>업무별 스킬을 검색하고 결과·설치 방법·명세를 확인하세요.</p>
            </div>
            <input className="search" id="search" type="search" aria-label="스킬 검색" placeholder="업무 질문 또는 스킬 검색" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <nav className="jobs" aria-label="업무·유형 필터">
            {[{ name: ALL, count: cards.length }, ...filters.filter((f) => JOB_SLUG[f.name])].map((f) => (
              <Link key={f.name} className={`chip${job === f.name ? " active" : ""}`} aria-current={job === f.name ? "page" : undefined} href={pathOf(f.name) + queryOf(q, sort, base)} scroll={false}>
                {f.name} <span className="filter-count">{f.count}</span>
              </Link>
            ))}
          </nav>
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
                  <Link href={`/skills/${c.folder}`} className="card-sample" tabIndex={-1} aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={withBase(c.sample.img)} alt="" loading="lazy" width={1280} height={800} />
                    <span className="card-sample-caption">{c.sample.caption}</span>
                  </Link>
                )}
                <div className="eyebrow">{c.primary}</div>
                <h3>
                  <Link href={`/skills/${c.folder}`}>{c.title}</Link>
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
