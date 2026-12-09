import type { Metadata } from "next";
import Link from "next/link";
import { getMine } from "../actions";
import MinePdfClient from "./mine-pdf-client";

type Props = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Tower of Eternity — Mine ${id}`,
    description: `Printable Tower of Eternity instructions for mine ${id}.`,
  };
}

export default async function MinePdfPage({ params }: Props) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return <PdfError message="This mine link is not valid." />;

  const { data: mine, error } = await getMine(id);
  if (error) return <PdfError message={`Could not load this mine: ${error}`} />;
  if (!mine) return <PdfError message="This mine does not exist." />;

  return <MinePdfClient mineId={Number(id)} brickColor={mine.color} etchColor={mine.etch_color} />;
}

function PdfError({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f3eb] p-6 text-[#241f1a]">
      <div className="max-w-md rounded-xl border border-[#d8cfc1] bg-white p-8 text-center shadow-sm">
        <h1 className="mb-3 text-2xl font-bold">Tower of Eternity</h1>
        <p>{message}</p>
        <Link className="mt-6 inline-block underline" href="/">Return home</Link>
      </div>
    </main>
  );
}
