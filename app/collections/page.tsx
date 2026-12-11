import Link from "next/link";
import { catalog } from "@/lib/catalog";

export const metadata = { title: "컬렉션 · ListeningMind DaaS 스킬" };

/** 출처 저장소별 묶음 — 예전 주소(/collections/)를 살려 둔다. 업무별 보기는 라이브러리 홈이다 */
export default function CollectionsPage() {
  return (
    <main className="wrap compact-detail">
      <div className="breadcrumb">
        <Link href="/">스킬 라이브러리</Link> / 컬렉션
      </div>
      <div className="compact-heading">
        <div>
          <span className="tag">출처별 묶음</span>
          <h1>컬렉션</h1>
          <p className="muted">스킬을 내려받는 저장소별 묶음입니다. 묶음마다 출처 저장소와 설치 방법이 다릅니다.</p>
        </div>
      </div>
      <div className="grid">
        {catalog.groups.map((g) => (
          <article key={g.id} className="card">
            <div className="eyebrow">스킬 {g.skills.length}개</div>
            <h3>
              <Link href={`/collections/${g.id}/`}>{g.title}</Link>
            </h3>
            <p>{g.sub}</p>
            <div className="card-bottom">
              <span className="id">{g.source.repo}{g.source.version ? ` v${g.source.version}` : ""}</span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
