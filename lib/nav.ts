// 클라이언트 컴포넌트가 쓰는 타입 — catalog.json 을 import 하지 않는다 (번들에 전체 본문이 실리지 않게)

export type LibCard = {
  folder: string;
  title: string;
  summary: string;
  primary: string;
  facets: string[];
  rank: number;
  outputs: {
    note: string | null;
    tags: { endpoint: string; href: string; optional: boolean; title: string }[];
    extra: string | null;
  };
  sample: { img: string; caption: string } | null;
  search: string;
};

export type NavData = {
  total: number;
  groups: { name: string; skills: { folder: string; title: string }[] }[];
  filters: { name: string; count: number }[];
  api: { href: string; path: string; label: string }[];
};
