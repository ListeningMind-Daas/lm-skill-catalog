import Library from "@/components/Library";
import { libraryCards, navData } from "@/lib/library";
import { JOB_BY_SLUG, JOB_SLUG, categoryLabel } from "@/lib/nav";
import dataApi from "@/data/data-api.json";
import { SITE_URL } from "@/lib/site";

/** 분류별 목록(/skills/category/reports) — 스킬 라이브러리와 같은 화면에 분류가 미리 골라져 있다. */
const filters = () => navData(dataApi.nav).filters;

export const dynamicParams = false;
export function generateStaticParams() {
  const missing = filters().filter((f) => !JOB_SLUG[f.name]).map((f) => f.name);
  if (missing.length) throw new Error(`분류의 주소 이름이 없습니다: ${missing.join(", ")} — lib/nav.ts 의 JOB_SLUG 에 추가하세요.`);
  return filters().map((f) => ({ slug: JOB_SLUG[f.name] }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const name = JOB_BY_SLUG[params.slug];
  const count = filters().find((x) => x.name === name)?.count ?? 0;
  const title = `${categoryLabel(name)} · 스킬 라이브러리 · ListeningMind DaaS`;
  const description = `ListeningMind DaaS 검색 행동 데이터로 일하는 스킬 가운데 ‘${name}’ 분류 ${count}개 — 결과 예시 · 설치 방법 · 명세`;
  const url = `${SITE_URL}/skills/category/${params.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
    // 카드가 1장뿐인 분류는 스킬 상세와 내용이 겹치므로 검색 색인에서 뺀다
    ...(count > 1 ? {} : { robots: { index: false, follow: true } }),
  };
}

export default function SkillCategoryPage({ params }: { params: { slug: string } }) {
  return <Library cards={libraryCards()} filters={filters()} job={JOB_BY_SLUG[params.slug]} />;
}
