import { Suspense } from "react";
import TowerRenderer from "@/components/tower-renderer";

export default function TowerPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080b10] text-white">
          <p role="status">Loading tower…</p>
        </main>
      }
    >
      <TowerRoute params={params} />
    </Suspense>
  );
}

async function TowerRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const towerId = Number(id);
  if (!Number.isSafeInteger(towerId) || towerId <= 0) {
    return <main className="flex min-h-screen items-center justify-center bg-[#080b10] text-white">Invalid tower.</main>;
  }
  return <TowerRenderer towerId={towerId} />;
}
