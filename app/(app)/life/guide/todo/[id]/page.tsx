import { notFound } from "next/navigation";
import { SituationView } from "@/components/guide/SituationView";
import { SITUATIONS } from "@/lib/guide/situations";

export default async function SituationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const situation = SITUATIONS.find((s) => s.id === id);
  if (!situation) notFound();
  return <SituationView situation={situation} />;
}
