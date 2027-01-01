import { redirect } from "next/navigation";
import { CityHome } from "@/components/city/CityHome";
import { requireUser } from "@/lib/api-auth";
import { guideOf } from "@/lib/city/find";
import { getProfile } from "@/lib/profile-store";

export default async function CityPage() {
  const authResult = await requireUser();
  if ("error" in authResult) redirect("/login");
  const profile = await getProfile(authResult.userId);
  return (
    <CityHome guide={guideOf(profile)} typed={profile.city} prefecture={profile.prefecture} />
  );
}
