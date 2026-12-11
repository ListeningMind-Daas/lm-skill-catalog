import "./catalog.css";
import "./extra.css";
import SiteShell from "@/components/SiteShell";
import { catalog } from "@/lib/catalog";
import { navData } from "@/lib/library";
import dataApi from "@/data/data-api.json";

export const metadata = {
  title: "스킬 라이브러리 · ListeningMind DaaS",
  description: "ListeningMind DaaS 검색 행동 데이터로 일하는 스킬 — 업무별 결과 예시 · 설치 방법 · 명세",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const kit = catalog.groups.find((g) => g.source.version);
  const nav = navData(dataApi.nav);
  const footer = (
    <>
      <div>
        <b>ListeningMind DaaS</b>
        <br />
        Data for Agent. 검색 행동 데이터를 에이전트의 근거로.
      </div>
      <div>
        <a href="https://kr.listeningmind.com/docs/">공식 DaaS 문서</a>　/　<a href="https://www.listeningmind.com/ko/daas">DaaS 제품 소개</a>　/
        <a href="https://www.listeningmind.com/ko/skills">MCP 전용 스킬</a>
        <br />© Ascent AI{kit ? ` · ${kit.source.repo.split("/").pop()} v${kit.source.version}` : ""} · {catalog.generatedAt.slice(0, 10)}
      </div>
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
