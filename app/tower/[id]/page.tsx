import TowerRenderer from "@/components/tower-renderer";

export default async function TowerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const towerId = Number(id);
  if (!Number.isSafeInteger(towerId) || towerId <= 0) {
    return <main className="flex min-h-screen items-center justify-center bg-[#080b10] text-white">Invalid tower.</main>;
  }
  return <TowerRenderer towerId={towerId} />;
}
