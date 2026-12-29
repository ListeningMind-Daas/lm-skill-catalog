import fs from "node:fs";
import path from "node:path";
import { Marked, type Token, type Tokens } from "marked";
import library from "@/data/library.json";
import cardSamples from "@/data/card-samples.json";
import endpointsRaw from "@/data/endpoints.json";
import specRaw from "@/data/spec.json";
import { catalog, groupOf, kitVersionOf, summaryOf, type Skill } from "./catalog";
import { escapeAttr, renderSkillMarkdown } from "./markdown";
import type { LibCard, NavData } from "./nav";
import { apiLinks } from "@/lib/site";
import { GUIDE_NAV_GROUP, GUIDE_SLUG, GUIDE_TITLE } from "@/lib/usage-guide";

/**
 * 스킬 라이브러리 화면의 데이터 — 발행본(catalog.json)에 사람이 쓴 편집 데이터를 얹는다.
 *  · 발행본에서: 스킬 본문 · 판 번호 · 라이선스 · 설치 명령 · 날짜 (매 발행 때 새로 읽는다)
 *  · 편집 데이터에서: 업무 분류 · 추천 순위 · 카드 제목/한 줄 · 엔드포인트 호출 순서 · 명세서 요약
 *    (data/library.json · endpoints.json · spec.json — 디자인 시안 2026-12-10 에서 옮김 · scripts/import-design-preview.py)
 * 편집 데이터가 없는 새 스킬도 화면에 나온다 — 발행본의 제목·설명으로 채우고 «기타» 업무로 둔다.
 */

type LibEntry = { title: string; summary: string; navTitle?: string; primary: string; facets: string[]; rank: number; rationale: string };
type Endpoint = { endpoint: string; role: "required" | "conditional" | "supported" | "unverified"; condition: string };
export type EndpointInfo = {
  version: string | null;
  status: "verified" | "partial" | "none" | "configurable" | "delegated";
  checkedAt: string;
  endpoints: Endpoint[];
  note: string;
  validation: string;
};
type SpecBlock = { id: string; title: string; html: string; sections: string[]; frozen: Record<string, string> };

const LIB = library as { navGroups: string[]; filters: string[]; skills: Record<string, LibEntry> };
const ENDPOINTS = endpointsRaw as unknown as Record<string, EndpointInfo>;
const SPEC = specRaw as unknown as Record<string, SpecBlock[]>;
const OTHER = "기타";

export function entryOf(s: Skill): LibEntry {
  const e = LIB.skills[s.folder];
  if (e) return e;
  return {
    title: s.landing?.title ?? s.name,
    summary: summaryOf(s.description, 90),
    primary: OTHER,
    facets: [OTHER],
    rank: 1000,
    rationale: "",
  };
}

export function endpointsOf(folder: string): EndpointInfo | null {
  return ENDPOINTS[folder] ?? null;
}

export function hasExample(folder: string) {
  return fs.existsSync(path.join(process.cwd(), "public", "examples", folder, "index.html"));
}

/** 엔드포인트 이름(/path_finder) → 데이터 API 문서의 엔드포인트별 주소(/api/path-finder). 이름은 예전 #주소 시절의 것이다. */
const apiAnchor = (ep: string) => `/api/${ep.replace(/^\//, "").replace(/[\/_]/g, "-")}`;
export { apiAnchor };

/** 카드의 엔드포인트 줄 — 시안 규칙: 최초 호출 순서 · 조건부는 «선택» · 순서 미검증 · 연동 지원 API 는 갈래마다 하나 */
function cardOutputs(folder: string): LibCard["outputs"] {
  const info = endpointsOf(folder);
  if (!info) return { note: null, tags: [], extra: "API 사용 정보 없음" };
  if (info.status === "none") return { note: null, tags: [], extra: "API 호출 없음" };
  if (info.status === "delegated") return { note: null, tags: [], extra: "평가 대상에 따라 API 사용" };
  const tag = (e: Endpoint) => ({ endpoint: e.endpoint, href: apiAnchor(e.endpoint), optional: e.role === "conditional", title: e.condition || info.note });
  if (info.status === "configurable") {
    const seen = new Set<string>();
    const picked = info.endpoints.filter((e) => {
      const top = e.endpoint.split("/")[1];
      if (top === "usage" || seen.has(top)) return false;
      seen.add(top);
      return true;
    });
    return { note: "연동 지원 API", tags: picked.slice(0, 6).map(tag), extra: `전체 ${info.endpoints.length}개 · 상세 확인` };
  }
  return { note: info.status === "partial" ? "호출 순서 미확인" : null, tags: info.endpoints.map(tag), extra: null };
}

export function libraryCards(): LibCard[] {
  return catalog.skills
    .map((s) => {
      const e = entryOf(s);
      return {
        folder: s.folder,
        title: e.title,
        summary: e.summary,
        primary: e.primary,
        facets: e.facets,
        rank: e.rank,
        outputs: cardOutputs(s.folder),
        sample: (cardSamples as Record<string, { img: string; caption: string }>)[s.folder] ?? null,
        search: [e.title, s.folder, e.summary, e.facets.join(" "), s.triggers.join(" ")].join(" ").toLowerCase(),
      };
    })
    .sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title, "ko"));
}

/** 왼쪽 메뉴 · 필터 칩 — 편집 데이터의 순서를 따르고, 편집 데이터에 없는 업무는 뒤에 붙인다 */
export function navData(apiNav: NavData["api"]): NavData {
  const cards = libraryCards();
  const order = [...LIB.navGroups, ...cards.map((c) => c.primary).filter((p) => !LIB.navGroups.includes(p))];
  const groups = Array.from(new Set(order))
    .map((g) => ({
      name: g,
      skills: cards.filter((c) => c.primary === g).map((c) => ({ folder: c.folder, title: LIB.skills[c.folder]?.navTitle ?? c.title })),
    }))
    .filter((g) => g.skills.length) as NavData["groups"];
  // 직무별 활용 안내 — 스킬이 아닌 안내 페이지를 «시작하기» 묶음 맨 앞에 둔다(없으면 묶음을 만든다)
  const guide = { folder: GUIDE_SLUG, title: GUIDE_TITLE, page: true };
  const start = groups.find((g) => g.name === GUIDE_NAV_GROUP);
  if (start) start.skills.unshift(guide);
  else groups.unshift({ name: GUIDE_NAV_GROUP, skills: [guide] });
  const facetOrder = [...LIB.filters, ...cards.flatMap((c) => c.facets).filter((f) => !LIB.filters.includes(f))];
  const filters = Array.from(new Set(facetOrder))
    .map((f) => ({ name: f, count: cards.filter((c) => c.facets.includes(f)).length }))
    .filter((f) => f.count);
  return { total: cards.length, groups, filters, api: apiNav.map((a) => ({ ...a, href: apiLinks(a.href) })) };
}

// ── 스킬 명세서 ────────────────────────────────────────────────────────────────

/** SKILL.md 절 제목을 명세서 표기로 — 시안이 쓴 바꿈 규칙(STEP N → N단계) */
function displayHeading(t: string) {
  return t.replace(/^STEP\s*([\d.]+)\s*·\s*/, "$1단계 · ");
}
/** 시안 표기 ↔ SKILL.md 제목이 글자로 맞지 않는 것 */
const ALIAS: [RegExp, string][] = [
  [/^4-Label$/, "데이터 출처·해석 라벨"],
  [/^§-2\. 로깅 규약/, "데이터 전송·로깅"],
];
function matchKey(t: string) {
  const d = displayHeading(t);
  for (const [re, to] of ALIAS) if (re.test(d)) return to;
  return d;
}

type Section = { key: string; depth: number; md: string };

/** SKILL.md 를 ##~#### 제목 단위로 자른다 — 절 하나는 제목 줄 다음부터, 같거나 높은 단계의 다음 제목 전까지 */
function sectionsOf(body: string): Section[] {
  const tokens = new Marked({ gfm: true }).lexer(body);
  const heads: { i: number; depth: number; text: string }[] = [];
  tokens.forEach((t, i) => {
    if (t.type === "heading" && (t as Tokens.Heading).depth >= 2 && (t as Tokens.Heading).depth <= 4) heads.push({ i, depth: (t as Tokens.Heading).depth, text: (t as Tokens.Heading).text });
  });
  return heads.map((h, n) => {
    let end = tokens.length;
    for (const k of heads.slice(n + 1)) if (k.depth <= h.depth) { end = k.i; break; }
    const md = tokens.slice(h.i + 1, end).map((t: Token) => t.raw).join("");
    return { key: matchKey(h.text.replace(/`/g, "")), depth: h.depth, md };
  });
}

/** 절 제목의 `코드` 표기만 <code> 로 — 나머지는 이스케이프 */
function inlineCode(t: string) {
  return escapeAttr(t).replace(/`([^`]+)`/g, "<code>$1</code>");
}

export type SpecView = {
  id: string;
  title: string;
  html: string;
  parts: { title: string; titleHtml: string; html: string; frozen: boolean }[];
};

/**
 * 명세서 여덟 갈래 — 요약은 편집 데이터, «세부 조건·기술 사양»은 지금 발행본 SKILL.md 의 해당 절.
 * 편집 데이터가 가리키는 절이 발행본에 없으면(제목이 바뀌었거나 따로 정리한 절) 정리해 둔 글(frozen)을 싣고 missing 에 남긴다.
 */
export function specOf(s: Skill): { blocks: SpecView[]; missing: string[] } | null {
  const blocks = SPEC[s.folder];
  if (!blocks) return null;
  const secs = sectionsOf(s.body);
  const missing: string[] = [];
  const view = blocks.map((b) => ({
    id: b.id,
    title: b.title,
    html: b.html,
    parts: b.sections.flatMap((want) => {
      const hit = secs.find((x) => x.key === want.replace(/`/g, ""));
      if (!hit) {
        // 발행본 SKILL.md 에 같은 제목이 없다 — 시안 작성자가 따로 정리한 절이거나 참조 문서에서 온 절. 정리해 둔 글을 싣고 표시한다
        missing.push(want);
        const frozen = b.frozen?.[want];
        return frozen ? [{ title: want, titleHtml: inlineCode(want), html: frozen, frozen: true }] : [];
      }
      return [{ title: want, titleHtml: inlineCode(want), html: renderSkillMarkdown(hit.md), frozen: false }];
    }),
  }));
  return { blocks: view, missing };
}

/** 명세 요약을 확인한 판과 지금 발행본 판이 다르면 알린다 — 요약은 손으로 쓴 것이라 판이 바뀌면 낡을 수 있다 */
export function specVersionGap(s: Skill): { checked: string; current: string; checkedAt: string } | null {
  const info = endpointsOf(s.folder);
  const current = s.version ?? kitVersionOf(s);
  if (!info?.version || !current || info.version === current) return null;
  return { checked: info.version, current, checkedAt: info.checkedAt };
}

export { groupOf };
