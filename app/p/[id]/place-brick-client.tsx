"use client";

import { useEffect, useRef, useState } from "react";
import { submitBrick } from "@/app/d/[id]/actions";

export default function PlaceBrickClient({ id }: { id: string }) {
  const started = useRef(false);
  const [status, setStatus] = useState("Checking for an etching to place…");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const storedEtching = localStorage.getItem("brick-etching");
    if (!storedEtching) {
      setStatus("No etching is waiting to be placed.");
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
    }).catch((error: unknown) => {
      setStatus(error instanceof Error ? error.message : "Could not place the etching.");
    });
  }, [id]);

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <p role="status" className="text-center text-lg">{status}</p>
    </main>
  );
}
