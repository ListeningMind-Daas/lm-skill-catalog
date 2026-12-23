import "./catalog.css";
import "./extra.css";
import SiteShell from "@/components/SiteShell";
import { navData } from "@/lib/library";
import dataApi from "@/data/data-api.json";
import { SITE_URL } from "@/lib/site";

export const metadata = {
  metadataBase: new URL(`${SITE_URL}/`), // 대표 주소(canonical)와 공유 미리보기 주소의 기준
  openGraph: { siteName: "ListeningMind DaaS", locale: "ko_KR", type: "website", title: "스킬 라이브러리 · ListeningMind DaaS", description: "ListeningMind DaaS 검색 행동 데이터로 일하는 스킬 — 업무별 결과 예시 · 설치 방법 · 명세" },
  title: "스킬 라이브러리 · ListeningMind DaaS",
  description: "ListeningMind DaaS 검색 행동 데이터로 일하는 스킬 — 업무별 결과 예시 · 설치 방법 · 명세",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const nav = navData(dataApi.nav);
  // 푸터는 엔터프라이즈 DaaS 랜딩(www.listeningmind.com/ko/daas)과 같은 항목 · 같은 순서로 둔다.
  const footer = (
    <>
      <div className="foot-links">
        <a href="https://www.listeningmind.com/ko/notice">공지사항</a>
        <i aria-hidden="true" />
        <a className="strong" href="https://www.listeningmind.com/ko/terms/privacy">개인정보처리방침</a>
        <i aria-hidden="true" />
        <a href="https://www.listeningmind.com/ko/terms/service">이용약관</a>
        <i aria-hidden="true" />
        <a href="https://www.ascentkorea.com/listeningmind-reseller-partner-program/" target="_blank" rel="noopener noreferrer">리셀러 파트너</a>
        <i aria-hidden="true" />
        <a href={SITE_URL}>엔터프라이즈 DaaS</a>
      </div>
      <span className="foot-copy">Copyright © ASCENT AI Corp. All rights reserved.</span>
    </>
  );
  return (
    <html lang="ko">
      <body>
        <SiteShell nav={nav} footer={footer}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
