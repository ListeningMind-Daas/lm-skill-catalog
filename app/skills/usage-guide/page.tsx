import Link from "next/link";
import UsageGuide, { type GuideView } from "@/components/UsageGuide";
import { catalog, skillByName } from "@/lib/catalog";
import { apiAnchor, entryOf } from "@/lib/library";
import { SITE_URL } from "@/lib/site";
import { GUIDE_APPS, GUIDE_NAV_GROUP, GUIDE_ROLES, GUIDE_SLUG, GUIDE_SUMMARY, GUIDE_TASKS, GUIDE_TITLE } from "@/lib/usage-guide";
import dataApi from "@/data/data-api.json";

const url = `${SITE_URL}/skills/${GUIDE_SLUG}`;
const title = `${GUIDE_TITLE} · ListeningMind DaaS 스킬`;
export const metadata = { title, description: GUIDE_SUMMARY, alternates: { canonical: url }, openGraph: { title, description: GUIDE_SUMMARY, url } };

/** 편집 데이터(lib/usage-guide.ts)를 발행본에 대어 화면용으로 바꾼다 — 없는 스킬 · 엔드포인트 · 업무가 있으면 빌드가 멈춘다 */
function viewData(): GuideView {
  if (catalog.skills.some((s) => s.folder === GUIDE_SLUG)) throw new Error(`스킬 이름 "${GUIDE_SLUG}" 는 쓸 수 없습니다 — 직무별 활용 안내 경로와 겹칩니다.`);
  const apiLabel = new Map(dataApi.nav.map((a) => [a.path, a.label]));
  const tasks: GuideView["tasks"] = {};
  for (const [id, t] of Object.entries(GUIDE_TASKS)) {
    tasks[id] = {
      ...t,
      apps: t.apps.map((name) => {
        if (!GUIDE_APPS[name]) throw new Error(`직무별 활용 안내: 설명이 없는 앱 "${name}" (업무 ${id})`);
        return { name, ...GUIDE_APPS[name] };
      }),
      skills: t.skills.map((folder) => {
        const s = skillByName(folder);
        if (!s) throw new Error(`직무별 활용 안내: 발행본에 없는 스킬 "${folder}" (업무 ${id})`);
        return { folder, title: entryOf(s).title };
      }),
      endpoints: t.endpoints.map((path) => {
        const label = apiLabel.get(path);
        if (!label) throw new Error(`직무별 활용 안내: 데이터 API 문서에 없는 엔드포인트 "${path}" (업무 ${id})`);
        return { path, label, href: apiAnchor(path) };
      }),
    };
  }
  for (const r of GUIDE_ROLES) for (const k of r.tasks) if (!tasks[k]) throw new Error(`직무별 활용 안내: 없는 업무 "${k}" (직무 ${r.id})`);
  return { roles: GUIDE_ROLES, tasks };
}

export default function UsageGuidePage() {
  return (
    <main className="wrap compact-detail usage-guide">
      <div className="breadcrumb">
        <Link href="/skills">스킬 라이브러리</Link> / {GUIDE_TITLE}
      </div>
      <div className="compact-heading">
        <div>
          <span className="tag">{GUIDE_NAV_GROUP}</span>
          <h1>{GUIDE_TITLE}</h1>
          <p className="muted">{GUIDE_SUMMARY}</p>
        </div>
      </div>
      <UsageGuide data={viewData()} />
      <div className="back-library">
        <Link className="btn" href="/skills">스킬 라이브러리로 돌아가기</Link>
      </div>
    </main>
  );
}
