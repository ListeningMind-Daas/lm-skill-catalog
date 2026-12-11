import Library from "@/components/Library";
import { libraryCards, navData } from "@/lib/library";
import dataApi from "@/data/data-api.json";

export default function Home() {
  return <Library cards={libraryCards()} filters={navData(dataApi.nav).filters} />;
}
