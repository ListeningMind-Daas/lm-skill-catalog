import DataApiDoc from "@/components/DataApiDoc";
import dataApi from "@/data/data-api.json";
import { SITE_URL, apiLinks } from "@/lib/site";

/** 엔드포인트별 주소(/data-api/path-finder/) — 본문은 데이터 API 문서 한 장과 같고, 열면 해당 엔드포인트 위치로 옮긴다(SiteShell).
 *  주소에 #을 쓰지 않으려고 둔 경로다. */
const sections = dataApi.nav.map((n) => ({ ...n, section: apiLinks(n.href).split("/").filter(Boolean).pop()! }));

export const dynamicParams = false;
export function generateStaticParams() {
  // /intent_finder 는 문서에 /intent_finder/keyword_list 한 항목으로만 있다. 스킬 상세의 엔드포인트 링크가 깨지지 않게 짧은 주소도 만든다.
  return [...sections.map((s) => ({ section: s.section })), { section: "intent-finder" }];
}

export function generateMetadata({ params }: { params: { section: string } }) {
  const s = sections.find((x) => x.section === params.section);
  return {
    title: `${s ? `${s.label} ${s.path} · ` : params.section === "intent-finder" ? "연관 검색어 /intent_finder · " : ""}데이터 API · ListeningMind DaaS`,
    description: dataApi.lead,
    // 본문이 데이터 API 문서 한 장과 같으므로 검색엔진에는 대표 주소를 알린다
    alternates: { canonical: `${SITE_URL}/data-api/` },
  };
}

export default function DataApiSectionPage() {
  return <DataApiDoc />;
}
