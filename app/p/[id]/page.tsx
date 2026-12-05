import { Suspense } from "react";
import PlaceBrickClient from "./place-brick-client";

export default function PlaceBrickPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center p-6">
          <p role="status" className="text-center text-lg">Loading tower…</p>
        </main>
      }
    >
      <PlaceBrickRoute params={params} />
    </Suspense>
  );
}

async function PlaceBrickRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PlaceBrickClient id={id} />;
}
