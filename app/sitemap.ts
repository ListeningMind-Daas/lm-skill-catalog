import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog";
import { navData } from "@/lib/library";
import { JOB_SLUG } from "@/lib/nav";
import dataApi from "@/data/data-api.json";
import { SITE_URL } from "@/lib/site";
import { GUIDE_SLUG } from "@/lib/usage-guide";

// 검색엔진에 알릴 주소 목록(/sitemap.xml). 본문이 같은 엔드포인트별 주소(/api/path-finder 등)와 결과 예시(/examples/)는 넣지 않는다.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const categories = navData(dataApi.nav).filters.filter((f) => JOB_SLUG[f.name] && f.count > 1) // 카드가 1장뿐인 분류는 색인 제외라 넣지 않는다
    .map((f) => `/skills/category/${JOB_SLUG[f.name]}`);
  const pages = ["/skills", `/skills/${GUIDE_SLUG}`, ...categories, ...catalog.skills.map((s) => `/skills/${s.folder}`), "/api"];
  return pages.map((p) => ({ url: `${SITE_URL}${p}` }));
}
