import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

// 검색엔진에 알릴 주소 목록(/sitemap.xml). 본문이 같은 엔드포인트별 주소(/data-api/path-finder/ 등)는 넣지 않고 대표 주소만 넣는다.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/about/", "/data-api/", ...catalog.skills.map((s) => `/skills/${s.folder}/`)];
  return pages.map((p) => ({ url: `${SITE_URL}${p}` }));
}
