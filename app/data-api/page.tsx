import { rebaseHtml } from "@/lib/site";
import Link from "next/link";
import dataApi from "@/data/data-api.json";

export const metadata = {
  title: "데이터 API · ListeningMind DaaS",
  description: dataApi.lead,
};

const TOC = [
  { id: "api-start", label: "시작하기" },
  { id: "api-endpoints", label: "엔드포인트" },
  { id: "api-common", label: "공통 규격" },
  { id: "api-cost", label: "비용" },
  { id: "api-errors", label: "오류" },
];

/** 데이터 API 문서 — 본문은 공개 OpenAPI 를 정리한 편집 데이터(data/data-api.json). 머리의 명세 판·확인일이 본문 기준이다 */
export default function DataApiPage() {
  return (
    <>
      <main className="wrap compact-detail api-document">
        <div className="breadcrumb">
          <Link href="/">스킬 라이브러리</Link> / 데이터 API
        </div>
        <div className="compact-heading">
          <div>
            <span className="tag">API 레퍼런스</span>
            <h1>데이터 API</h1>
            <p className="muted">{dataApi.lead}</p>
            <div className="metadata">{dataApi.meta}</div>
            <a className="text-link api-reference-index" href="https://kr.listeningmind.com/data-api/api-reference/" target="_blank" rel="noopener">공식 API 레퍼런스 문서</a>
          </div>
        </div>
        <div dangerouslySetInnerHTML={{ __html: rebaseHtml(dataApi.html) }} />
        <div className="back-library">
          <Link className="btn" href="/">스킬 라이브러리로 돌아가기</Link>
        </div>
      </main>
      <aside className="docs-toc">
        <b>이 페이지에서</b>
        {TOC.map((t) => <a key={t.id} href={`#${t.id}`}>{t.label}</a>)}
      </aside>
    </>
  );
}
