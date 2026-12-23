import DataApiDoc from "@/components/DataApiDoc";
import dataApi from "@/data/data-api.json";

export const metadata = {
  title: "데이터 API · ListeningMind DaaS",
  description: dataApi.lead,
};

export default function DataApiPage() {
  return <DataApiDoc />;
}
