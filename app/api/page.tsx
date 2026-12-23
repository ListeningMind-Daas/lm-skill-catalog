import DataApiDoc from "@/components/DataApiDoc";
import dataApi from "@/data/data-api.json";
import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: "데이터 API · ListeningMind DaaS",
  description: dataApi.lead,
  alternates: { canonical: `${SITE_URL}/api` },
  openGraph: { title: "데이터 API · ListeningMind DaaS", description: dataApi.lead, url: `${SITE_URL}/api` },
};

export default function DataApiPage() {
  return <DataApiDoc />;
}
