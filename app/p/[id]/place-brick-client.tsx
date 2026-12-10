"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { submitBrick } from "@/app/d/[id]/actions";

export default function PlaceBrickClient({ id }: { id: string }) {
  const router = useRouter();
  const [placed, setPlaced] = useState(false);
  const started = useRef(false);
  const [status, setStatus] = useState("Checking for an etching to place…");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const storedEtching = localStorage.getItem("brick-etching");
    if (!storedEtching) {
      router.replace("/");
      return;
    }

    let etching: unknown;
    try {
      etching = JSON.parse(storedEtching);
    } catch {
      setStatus("The saved etching is invalid. Please create it again.");
      return;
    }

    const towerId = Number(id);
    if (!Number.isSafeInteger(towerId) || towerId <= 0) {
      setStatus("This tower link is invalid.");
      return;
    }

    const username = localStorage.getItem("username") || "Anonymous";
    void submitBrick(etching, towerId, username).then((result) => {
      if ("error" in result) throw new Error(result.error);
      if (localStorage.getItem("brick-etching") === storedEtching) {
        localStorage.removeItem("brick-etching");
      }
      setStatus("Etching placed successfully.");
      setPlaced(true);
    }).catch((error: unknown) => {
      setStatus(error instanceof Error ? error.message : "Could not place the etching.");
    });
  }, [id, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
      <p role="status" className="text-center text-lg">{status}</p>
      {placed && (
        <Link href="/" className="rounded border border-current px-4 py-2 hover:underline">
          Return to homepage
        </Link>
      )}
    </main>
  );
}
