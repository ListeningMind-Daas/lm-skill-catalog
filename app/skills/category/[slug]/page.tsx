import Library from "@/components/Library";
import { libraryCards, navData } from "@/lib/library";
import { JOB_BY_SLUG, JOB_SLUG } from "@/lib/nav";
import dataApi from "@/data/data-api.json";
import { SITE_URL } from "@/lib/site";

/** 분류별 목록(/skills/category/reports/) — 스킬 라이브러리와 같은 화면에 분류가 미리 골라져 있다. */
const filters = () => navData(dataApi.nav).filters;

export const dynamicParams = false;
export function generateStaticParams() {
  return filters().filter((f) => JOB_SLUG[f.name]).map((f) => ({ slug: JOB_SLUG[f.name] }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const name = JOB_BY_SLUG[params.slug];
  const f = filters().find((x) => x.name === name);
  return {
    title: `${name} 스킬 · 스킬 라이브러리 · ListeningMind DaaS`,
    description: `ListeningMind DaaS 검색 행동 데이터로 일하는 ${name} 스킬 ${f?.count ?? ""}개 — 결과 예시 · 설치 방법 · 명세`,
    alternates: { canonical: `${SITE_URL}/skills/category/${params.slug}/` },
  };
}

export default function SkillCategoryPage({ params }: { params: { slug: string } }) {
  return <Library cards={libraryCards()} filters={filters()} job={JOB_BY_SLUG[params.slug]} />;
}
