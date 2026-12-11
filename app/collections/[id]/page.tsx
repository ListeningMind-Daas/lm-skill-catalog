import Link from "next/link";
import { notFound } from "next/navigation";
import { catalog, groupById } from "@/lib/catalog";
import { libraryCards } from "@/lib/library";

export function generateStaticParams() {
  return catalog.groups.map((g) => ({ id: g.id }));
}

export function generateMetadata({ params }: { params: { id: string } }) {
  const g = groupById(params.id);
  return g ? { title: `${g.title} · ListeningMind DaaS 스킬`, description: g.sub } : {};
}

export default function CollectionPage({ params }: { params: { id: string } }) {
  const g = groupById(params.id);
  if (!g) notFound();
  const cards = libraryCards().filter((c) => g.skills.includes(c.folder));
  return (
    <main className="wrap compact-detail">
      <div className="breadcrumb">
        <Link href="/">스킬 라이브러리</Link> / <Link href="/collections/">컬렉션</Link> / {g.title}
      </div>
      <div className="compact-heading">
        <div>
          <span className="tag">출처별 묶음</span>
          <h1>{g.title}</h1>
          <p className="muted">{g.sub}</p>
          <div className="metadata">
            {g.source.url ? <a className="text-link" href={g.source.url} target="_blank" rel="noopener">{g.source.repo}</a> : g.source.repo}
            {g.source.version && <> · v{g.source.version}</>}
            {g.installNote && <> · {g.installNote}</>}
          </div>
        </div>
      </div>
      <div className="grid">
        {cards.map((c) => (
          <article key={c.folder} className="card">
            <div className="eyebrow">{c.primary}</div>
            <h3>
              <Link href={`/skills/${c.folder}/`}>{c.title}</Link>
            </h3>
            <p>{c.summary}</p>
            <div className="card-bottom">
              <span className="id">{c.folder}</span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
