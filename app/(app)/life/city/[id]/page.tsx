import { notFound } from "next/navigation";
import { CityPageView } from "@/components/city/CityPageView";
import { CITY_GUIDES } from "@/lib/city/cities";

export default async function OneCityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const city = CITY_GUIDES.find((c) => c.id === id);
  if (!city) notFound();
  return <CityPageView city={city} />;
}
