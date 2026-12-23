import Link from "next/link";
import { notFound } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import { exampleOf } from "@/components/ExampleFrame";
import { catalog, descriptionParagraphs, groupOf, kitVersionOf, skillByName, testRunOf } from "@/lib/catalog";
import { entryOf, specOf, specVersionGap } from "@/lib/library";
import { renderSkillMarkdown } from "@/lib/markdown";
import cardSamples from "@/data/card-samples.json";
import { SITE_URL, rebaseHtml, skillDocsUrl, withBase } from "@/lib/site";

export function generateStaticParams() {
  // "category" 는 분류별 목록의 경로(/skills/category/<분류>)라 스킬 이름으로 쓸 수 없다
  if (catalog.skills.some((x) => x.folder === "category")) throw new Error('스킬 이름 "category" 는 쓸 수 없습니다 — 분류별 목록 경로와 겹칩니다.');
  return catalog.skills.map((s) => ({ name: s.folder }));
}

export function generateMetadata({ params }: { params: { name: string } }) {
  const s = skillByName(params.name);
  if (!s) return {};
  const e = entryOf(s);
  const title = `${e.title} · ListeningMind DaaS 스킬`;
  const url = `${SITE_URL}/skills/${s.folder}`;
  const img = (cardSamples as Record<string, { img: string }>)[s.folder]?.img;
  return {
    title,
    description: e.summary,
    alternates: { canonical: url },
    openGraph: { title, description: e.summary, url, ...(img ? { images: [`${SITE_URL}${img}`] } : {}) },
  };
}

/** SKILL.md 본문의 제목을 한 단계씩 내린다(h1 → h2 …) — 페이지 제목이 이미 h1 이라 한 페이지에 h1 이 둘이 되지 않게 한다. */
const demoteHeadings = (html: string) => html.replace(/<(\/?)h([1-5])\b/g, (_, slash, n) => `<${slash}h${Number(n) + 1}`);

/** 설명문(SKILL.md description) — 에이전트가 이 스킬을 켜는 조건 */
function Description({ text }: { text: string }) {
  return (
    <>
      {descriptionParagraphs(text).map((parts, i) => (
        <p key={i}>{parts.map((t, j) => (t.code ? <code key={j}>{t.text}</code> : <span key={j}>{t.text}</span>))}</p>
      ))}
    </>
  );
}

export default function SkillPage({ params }: { params: { name: string } }) {
  const s = skillByName(params.name);
  if (!s) notFound();
  const e = entryOf(s);
  const group = groupOf(s);
  const src = group?.source;
  const repoUrl = src?.url ? `${src.url}/tree/${src.tag ?? "main"}${src.layout === "root" ? "" : `/${src.path ?? "skills"}/${s.folder}`}` : null;
  const docsUrl = skillDocsUrl(s.folder);
  const version = s.version ?? kitVersionOf(s);
  const ex = exampleOf(s.folder);
  const m = ex?.meta;
  const test = testRunOf(s);
  const spec = specOf(s);
  const gap = specVersionGap(s);
  const toc = [
    ...(ex ? [{ id: "example", label: "결과 예시" }] : []),
    { id: "download", label: "다운로드" },
    { id: "start", label: "설치 방법" },
    { id: "definition", label: "스킬 명세서" },
  ];

  return (
    <>
      <main className="wrap compact-detail">
        <div className="breadcrumb">
          <Link href="/skills">스킬 라이브러리</Link> / {e.title}
        </div>
        <div className="compact-heading">
          <div>
            <span className="tag">{e.primary}</span>
            <h1>{e.title}</h1>
            <p className="muted">{e.summary}</p>
            <div className="metadata">
              <code>{s.folder}</code>
              {version && <> · v{version}</>}
              {s.license && <> · {s.license}</>}
              {s.updated && <> · {src?.kind === "git" ? "발행" : "변경"} {s.updated}</>}
            </div>
          </div>
        </div>
        <nav className="anchor-nav" aria-label="페이지 목차">
          {toc.map((t) => <a key={t.id} href={`#${t.id}`}>{t.label}</a>)}
        </nav>

        {ex && (
          <section className="content-section" id="example">
            <div className="compact-section-head">
              <h2>결과 예시</h2>
              <a className="text-link" href={ex.src} target="_blank" rel="noopener">전체 결과 보기</a>
            </div>
            {/* 같은 출처 iframe — 불투명 sandbox 는 Claude 앱 브라우저가 막는다. 예시 HTML 은 빌드 검사(check_examples)를 통과한 정적 파일만 싣는다 */}
            <iframe className="skill-example" title={`${e.title} 결과 예시`} loading="lazy" src={ex.src} />
            {m?.synthetic && <p className="spec-footnote">스킬에 동봉된 견본입니다. 합성 데이터라 실제 시장 값이 아닙니다 · {m.synthetic} · 크레딧 0</p>}
            {m && !m.synthetic && (
              <p className="spec-footnote">
                {m.request ? <>질의 «{m.request}» · </> : <>시드 «{m.seed}» · </>}
                {m.offline ? (
                  <>{m.date} · {m.offline} · 크레딧 0</>
                ) : (
                  <>{m.gl.toUpperCase()} · {m.date} · {m.server} 서버 실측 · 이번 생성 크레딧 {m.credits.toLocaleString("ko-KR")} ({m.calls})</>
                )}
              </p>
            )}
          </section>
        )}

        <section className="content-section" id="download">
          <h2>다운로드</h2>
          <div className="download-content">
            <h3>스킬 설치 자산</h3>
            <p>SKILL.md와 필요한 스크립트·참고 파일을 함께 설치합니다. 폴더 구성은 파일 {s.fileCount}개입니다.</p>
            {repoUrl && <a className="btn" href={repoUrl} target="_blank" rel="noopener">저장소에서 보기</a>}{" "}
            {docsUrl && <a className="btn" href={docsUrl} target="_blank" rel="noopener">스킬 문서 보기</a>}{" "}
            <CopyButton className="btn" src={withBase(`/raw/${s.folder}/SKILL.md`)} label="SKILL.md 복사" title="frontmatter 포함 · 변경 이력 제외" />
          </div>
        </section>

        <section className="content-section" id="start">
          <div className="compact-section-head">
            <h2>설치 방법</h2>
            <a className="text-link" href="https://kr.listeningmind.com/data-api/skills/" target="_blank" rel="noopener">공식 설치 가이드</a>
          </div>
          <p>{group?.installNote ?? "실행 환경과 저장소 접근 권한을 확인한 뒤 설치합니다."}</p>
          <div className="code">
            <span id="installText">{s.install}</span>
            <CopyButton text={s.install} label="설치 명령 복사" fallbackTarget="installText" />
          </div>
          {src?.private && <p className="install-note">{src.repo} 저장소는 현재 비공개입니다. 읽기 권한이 있는 계정에서만 받을 수 있습니다.</p>}
          <p className="install-note">
            {s.connectors.length > 0
              ? "API 인증은 실행 환경에 설정합니다. API 키를 채팅이나 이 페이지에 입력하지 않습니다."
              : "이 스킬은 데이터 API를 부르지 않습니다. 크레딧이 들지 않고 API 키도 필요 없습니다."}
          </p>
          <details className="first-prompt">
            <summary>첫 요청 예시</summary>
            <div className="code">
              <span id="prompt">{test.request}</span>
              <CopyButton text={test.request} label="요청 복사" fallbackTarget="prompt" />
            </div>
          </details>
          <details className="first-prompt">
            <summary>Claude 앱에서 테스트 실행</summary>
            <p className="install-note">
              Claude 앱에 붙여 넣으면 이 페이지를 브라우저 패널로 열고 스킬을 실행합니다.
              {s.connectors.length > 0 ? " API를 부르기 전에 예상 크레딧을 먼저 보여 주고 확인을 받습니다." : ""}
            </p>
            <div className="code">
              <span id="test-run-prompt">{test.prompt}</span>
              <CopyButton text={test.prompt} label="실행 지시문 복사" fallbackTarget="test-run-prompt" />
            </div>
            {/* 이 칸만 보면 Claude 앱 전용으로 읽히므로 다른 실행 환경의 길을 적는다 — 환경 이름은 랜딩 "사용 방법" 섹션과 같다 */}
            <p className="install-note">Claude Code는 위 설치 명령으로, Codex · 자체 에이전트는 공식 설치 가이드의 환경별 위치에 설치한 뒤 “첫 요청 예시”로 실행합니다.</p>
          </details>
        </section>

        <section className="content-section definition-doc" id="definition">
          <h2>스킬 명세서</h2>
          {gap && (
            <p className="spec-footnote spec-gap">
              아래 요약과 API 호출 순서는 v{gap.checked} 기준으로 {gap.checkedAt}에 확인했습니다. 지금 발행본은 v{gap.current}입니다. 세부 조건은 지금 발행본의 SKILL.md에서 읽습니다.
            </p>
          )}
          {spec ? (
            <>
              <nav className="spec-index" aria-label="명세서 항목">
                {spec.blocks.map((b) => <a key={b.id} href={`#${b.id}`}>{b.title}</a>)}
              </nav>
              {spec.blocks.map((b) => (
                <section key={b.id} className="spec-block" id={b.id}>
                  <h3>{b.title}</h3>
                  <div dangerouslySetInnerHTML={{ __html: rebaseHtml(b.html) }} />
                  {b.parts.length > 0 && (
                    <details className="spec-technical">
                      <summary>세부 조건·기술 사양</summary>
                      {b.parts.map((p, i) => (
                        <div key={i} className="spec-technical-part">
                          <h4 dangerouslySetInnerHTML={{ __html: rebaseHtml(p.titleHtml) }} />
                          <div className="catalog-md" dangerouslySetInnerHTML={{ __html: rebaseHtml(p.html) }} />
                          {p.frozen && <p className="spec-footnote">이 항목은 {gap ? `v${gap.checked} 명세를` : "명세를"} 정리한 글입니다. 최신 절차는 아래 SKILL.md 전문에서 확인하세요.</p>}
                        </div>
                      ))}
                    </details>
                  )}
                </section>
              ))}
            </>
          ) : null}
          <details className="spec-technical spec-full">
            <summary>SKILL.md 전문 · 에이전트가 따르는 절차</summary>
            <div className="spec-technical-part">
              <h4>설명문 · 에이전트가 이 스킬을 켜는 조건</h4>
              <div className="catalog-md">
                <Description text={s.description} />
              </div>
            </div>
            <div className="spec-technical-part">
              <h4>본문 · 변경 이력 제외</h4>
              <div className="catalog-md" dangerouslySetInnerHTML={{ __html: rebaseHtml(demoteHeadings(renderSkillMarkdown(s.body))) }} />
            </div>
          </details>
        </section>
        <div className="back-library">
          <Link className="btn" href="/skills">스킬 라이브러리로 돌아가기</Link>
        </div>
      </main>
    </>
  );
}
