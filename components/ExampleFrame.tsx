import fs from "node:fs";
import { withBase } from "@/lib/site";
import path from "node:path";
import examples from "@/data/examples.json";

type Meta = { seed: string; gl: string; date: string; server: string; credits: number; calls: string; request?: string; offline?: string; synthetic?: string };

/**
 * public/examples/<스킬>/index.html 이 있으면 그 스킬의 산출물 예시를 보인다 (빌드 시점 확인).
 * 주소는 /examples/<스킬>/index.html 로 파일 이름까지 적는다 — 폴더 주소(/examples/x/)는 호스팅마다 끝 / 처리가 달라
 * (운영 사이트는 /x/ 를 /x 로 넘기고, 정적 서버는 /x 를 /x/ 로 넘긴다) 넘김이 생기거나 예시 안의 상대 경로가 깨진다. 색인 제외 화면이라 주소 모양은 상관없다.
 */
export function exampleOf(folder: string): { src: string; meta: Meta | null } | null {
  const file = path.join(process.cwd(), "public", "examples", folder, "index.html");
  if (!fs.existsSync(file)) return null;
  const meta = (examples as Record<string, unknown>)[folder] as Meta | undefined;
  return { src: withBase(`/examples/${folder}/index.html`), meta: meta ?? null };
}
