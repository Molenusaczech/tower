"use client";

import { Suspense, use, useEffect, useState } from "react";
import { getMine } from "./actions";
import { BrickEtcher } from "@/components/brick-etcher";
import { Mine } from "@/types/mine";
import { UsernamePopup } from "@/components/username-popup";
import Link from "next/link";

export default function DPage({
    params,
}: {
    params: Promise<{ id: number }>;
}) {
    return (
        <Suspense fallback={<p>Loading…</p>}>
            <MinePage params={params} />
        </Suspense>
    );
}

function MinePage({ params }: { params: Promise<{ id: number }> }) {
    const { id } = use(params);
    const [mine, setMine] = useState<Mine | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        let cancelled = false;

        getMine(String(id)).then(({ data, error: fetchError }) => {
            if (cancelled) return;
            setMine(data);
            setError(fetchError);
            setLoading(false);
        });

        return () => {
            cancelled = true;
        };
    }, [id]);

    if (error) return <p>Could not load mine: {error}</p>;
    if (loading) return <p>Loading…</p>;

    if (mine == null) return <p>Mine does not exist</p>

    //return <pre>{JSON.stringify(mine, null, 2)}</pre>;

    return (
        <div className="min-h-full w-full min-w-0 justify-center px-3 py-4 sm:px-6">
            <UsernamePopup />
            <BrickEtcher brickColor={mine.color} etchColor={mine.etch_color} id={id} />
        </div>
    )
}
