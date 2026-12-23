import Link from "next/link";

export const metadata = { title: "페이지를 찾을 수 없습니다 · ListeningMind DaaS", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="library-page">
      <section className="section">
        <div className="wrap">
          <div className="doc-path">DaaS / 스킬 라이브러리</div>
          <h1>페이지를 찾을 수 없습니다</h1>
          <p>주소가 바뀌었거나 없는 페이지입니다. 스킬 라이브러리에서 필요한 스킬을 찾아보세요.</p>
          <p><Link className="btn" href="/skills">스킬 라이브러리로 가기</Link></p>
        </div>
      </section>
    </main>
  );
}
