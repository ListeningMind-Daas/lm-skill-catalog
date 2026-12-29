"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { copyText, toast } from "@/components/SiteShell";
import type { GuideRole, GuideTask } from "@/lib/usage-guide";

type TaskView = Omit<GuideTask, "skills" | "endpoints" | "apps"> & {
  apps: { name: string; desc: string; url: string }[];
  skills: { folder: string; title: string }[];
  endpoints: { path: string; label: string; href: string }[];
};
export type GuideView = { roles: GuideRole[]; tasks: Record<string, TaskView> };

const INQUIRY = "https://www.listeningmind.com/ko/daas?inquiry=open";

/** 질문 문장의 {p} 자리에 품목을 넣는다 — 받침에 따라 와/과 · 를/을 을 고르고, 한글이 아니면 둘 다 적는다 */
function fill(q: string, p: string) {
  const c = p.charCodeAt(p.length - 1);
  const han = c >= 0xac00 && c <= 0xd7a3;
  const bat = han && (c - 0xac00) % 28 !== 0;
  return q
    .replace("{p}{와}", p + (han ? (bat ? "과" : "와") : "와(과)"))
    .replace("{p}{를}", p + (han ? (bat ? "을" : "를") : "을(를)"))
    .replace("{p}", p);
}

export default function UsageGuide({ data }: { data: GuideView }) {
  const [role, setRole] = useState<string | null>(null);
  const [task, setTask] = useState<string | null>(null);
  const [product, setProduct] = useState("");

  // 주소의 ?role= · ?task= 로 고른 상태를 그대로 열 수 있게 한다(주소를 받은 사람이 같은 제안을 본다)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const r = data.roles.find((x) => x.id === q.get("role"));
    if (!r) return;
    setRole(r.id);
    const t = q.get("task");
    if (t && r.tasks.includes(t)) setTask(t);
  }, [data]);

  const pick = (r: string | null, t: string | null) => {
    setRole(r);
    setTask(t);
    const q = new URLSearchParams();
    if (r) q.set("role", r);
    if (t) q.set("task", t);
    window.history.replaceState(null, "", `${window.location.pathname}${q.size ? `?${q}` : ""}`);
    // 업무 목록이 길어 제안이 화면 아래에 있다 — 업무를 고르면 제안 자리로 내려간다
    if (t) requestAnimationFrame(() => document.getElementById("proposal")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const r = data.roles.find((x) => x.id === role) ?? null;
  const t = task ? data.tasks[task] : null;
  const p = product.trim() || "담당 품목";

  const copy = async () => {
    if (!r || !t) return;
    const lines = [
      `[${t.name}] ${r.name} · 품목: ${p}`,
      "",
      "질문",
      ...t.questions.map((q) => `- ${fill(q, p)}`),
      "",
      "진행 순서",
      ...t.steps.map((s, i) => `${i + 1}. ${s}`),
      "",
      ...(t.skills.length ? [`스킬: ${t.skills.map((s) => s.title).join(", ")}`] : []),
      `데이터 API: ${t.endpoints.map((e) => e.path).join(", ")}`,
      ...(t.apps.length ? [`앱: ${t.apps.map((a) => `${a.name} ${a.url}`).join(", ")}`] : []),
      `받는 결과: ${t.output}`,
    ];
    toast((await copyText(lines.join("\n"))) ? "복사했습니다." : "자동 복사를 사용할 수 없습니다. 내용을 직접 선택해 복사해 주십시오.");
  };

  return (
    <>
      <section className="content-section" id="role">
        <h2>1. 직무 선택</h2>
        <div className="guide-grid">
          {data.roles.map((x) => (
            <button key={x.id} type="button" className={`card guide-pick${role === x.id ? " selected" : ""}`} aria-pressed={role === x.id} onClick={() => (role === x.id ? pick(null, null) : pick(x.id, null))}>
              <h3>{x.name}</h3>
              <p>{x.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="content-section" id="task">
        <h2>2. 업무 선택</h2>
        <p>{r ? `${r.name} 직무의 업무입니다. 고른 직무를 다시 누르면 모든 직무의 업무가 보입니다.` : "모든 직무의 업무입니다. 직무를 고르면 그 직무의 업무만 보입니다."}</p>
        {data.roles.filter((x) => !r || x.id === r.id).map((x) => (
          <div key={x.id} className={`guide-group${role === x.id ? " selected" : ""}`}>
            <h3 className="guide-group-title">{x.name}</h3>
            <div className="guide-grid">
              {x.tasks.map((k) => {
                const on = role === x.id && task === k;
                return (
                  <button key={k} type="button" className={`card guide-pick${on ? " selected" : ""}`} aria-pressed={on} onClick={() => pick(x.id, k)}>
                    <h3>{data.tasks[k].name}</h3>
                    <p>{data.tasks[k].one}</p>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <label className="guide-product">
          <span>품목(선택)</span>
          <input className="search" type="text" placeholder="예: 선크림, 로봇청소기" value={product} onChange={(e) => setProduct(e.target.value)} />
        </label>
      </section>

      <section className="content-section" id="proposal" aria-live="polite">
        <div className="compact-section-head">
          <h2>3. 활용 제안</h2>
          {t && <button type="button" className="text-link guide-copy" onClick={copy}>제안 복사</button>}
        </div>
        {r && t ? (
          <>
            <div className="guide-result-head">
              <span className="tag">{r.name}</span>
              <h3>{t.name}</h3>
              <p className="muted">{t.one}</p>
            </div>

            <div className="spec-block">
              <h3>이 업무에서 답하는 질문</h3>
              <ul className="guide-list">{t.questions.map((q) => <li key={q}>{fill(q, p)}</li>)}</ul>
            </div>

            <div className="spec-block">
              <h3>진행 순서</h3>
              <ol className="guide-list">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </div>

            <div className="spec-block">
              <h3>반복 실행: 스킬과 데이터 API</h3>
              {t.skills.length > 0 ? (
                <>
                  <ul className="guide-list guide-skills">
                    {t.skills.map((s) => (
                      <li key={s.folder}><Link className="text-link" href={`/skills/${s.folder}`}>{s.title}</Link> <code>{s.folder}</code></li>
                    ))}
                  </ul>
                  <p className="install-note">스킬을 설치하고 API Key를 실행 환경에 설정하면 같은 분석을 같은 기준으로 다시 실행할 수 있습니다.</p>
                </>
              ) : (
                <p className="install-note">이 업무에 맞는 스킬은 아직 없습니다. 아래 데이터 API를 직접 호출합니다.</p>
              )}
              <div className="outputs guide-endpoints">
                {t.endpoints.map((e) => (
                  <Link key={e.path} className="tag endpoint-tag" href={e.href} aria-label={`${e.label} ${e.path} API 문서 보기`}>{e.label} <small>{e.path}</small></Link>
                ))}
              </div>
            </div>

            {t.apps.length > 0 && (
              <div className="spec-block">
                <h3>개발 없이 확인: 리스닝마인드 앱</h3>
                <ul className="guide-list guide-apps">{t.apps.map((a) => <li key={a.name}><a className="text-link" href={a.url} target="_blank" rel="noopener">{a.name}</a> {a.desc}</li>)}</ul>
                <p className="install-note">앱마다 정해진 입력(키워드 · 페이지 주소 등)을 넣으면 결과 화면이 나옵니다. 결과 형태를 먼저 확인할 때 씁니다.</p>
              </div>
            )}

            <div className="spec-block">
              <h3>받는 결과</h3>
              <p className="guide-output">{t.output}</p>
              {t.note && <p className="spec-footnote">{t.note}</p>}
            </div>

            <p className="spec-footnote guide-limit">검색 데이터는 관심의 크기를 보여 주며 판매량이 아닙니다. 검색량은 월 단위로 집계됩니다. 브랜드 간 비교는 검색량으로 본 추정이며 시장 점유율과 다릅니다.</p>
            <a className="btn" href={INQUIRY} target="_blank" rel="noopener">DaaS 도입 문의</a>
          </>
        ) : (
          <p>업무를 고르면 질문 · 진행 순서 · 스킬 · 데이터 API가 여기에 나타납니다.</p>
        )}
      </section>
    </>
  );
}
