import Library from "@/components/Library";
import { libraryCards, navData } from "@/lib/library";
import dataApi from "@/data/data-api.json";
import { SITE_URL } from "@/lib/site";

export const metadata = { alternates: { canonical: `${SITE_URL}/skills` }, openGraph: { url: `${SITE_URL}/skills` } };

export default function SkillLibraryPage() {
  return <Library cards={libraryCards()} filters={navData(dataApi.nav).filters} />;
}
