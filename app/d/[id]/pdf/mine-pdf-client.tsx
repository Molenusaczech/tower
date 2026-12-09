"use client";

import { ReactQRCode } from "@lglab/react-qr-code";
import { useEffect, useState } from "react";

type Props = {
  mineId: number;
  brickColor: string;
  etchColor: string;
};

export default function MinePdfClient({ mineId, brickColor, etchColor }: Props) {
  const [mineUrl, setMineUrl] = useState("");
  const previewColor = brickColor || "#b85c3b";

  useEffect(() => {
    setMineUrl(`${window.location.origin}/d/${mineId}`);
  }, [mineId]);

  return (
    <>
      <div className="print-toolbar fixed inset-x-0 top-0 z-10 flex items-center justify-between bg-[#241f1a] px-5 py-3 text-sm text-white shadow-md">
        <span>Mine {mineId} instruction sheet</span>
        <button className="rounded-md bg-white px-4 py-2 font-semibold text-[#241f1a]" onClick={() => window.print()}>
          Print / Save as PDF
        </button>
      </div>

      <main className="pdf-page mx-auto mt-20 flex h-[297mm] w-[210mm] flex-col overflow-hidden bg-[#fffdf9] px-[14mm] py-[12mm] text-[#241f1a] shadow-xl">
        <header className="border-b-2 border-[#241f1a] pb-3 text-center">
          <h1 className="text-4xl font-black tracking-tight">Tower of Eternity</h1>
        </header>

        <section className="mt-4 flex flex-col gap-4" aria-label="Mine brick and QR code">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#75695d]">Your brick color</p>
            <svg className="brick-preview block h-20 w-full overflow-hidden rounded-lg border-2 border-black/10 shadow-md" viewBox="0 0 100 20" preserveAspectRatio="none" role="img" aria-label={`Brick color ${previewColor}`}>
              <rect width="100" height="20" fill={previewColor} />
              <rect y="18" width="100" height="2" fill="#000000" fillOpacity="0.1" />
              <path d="M25 0V20M50 0V20M75 0V20" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="0.4" />
            </svg>
            <p className="mt-2 font-mono text-sm uppercase">{brickColor}</p>
            <p className="text-[10px] text-[#75695d]">Etching color: <span className="font-mono uppercase">{etchColor}</span></p>
          </div>
          <div className="w-full text-center">
            <div className="flex w-full justify-center rounded-lg border border-[#d8cfc1] bg-white p-2">
              <div className="h-[105mm] w-[105mm] max-h-[105mm] max-w-full [&_svg]:block [&_svg]:h-full [&_svg]:w-full">
                {mineUrl && <ReactQRCode value={mineUrl} size={430} background="#ffffff" />}
              </div>
            </div>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#75695d]">Scan to draw</p>
          </div>
        </section>

        <section className="mt-5 flex-1 border-t border-[#d8cfc1] pt-4">
          <h2 className="mb-3 text-xl font-bold">How to add your brick</h2>
          <ol className="list-decimal space-y-2 pl-6 text-sm leading-6 marker:font-bold marker:text-[#75695d]">
            <li>Scan the QR code above with your phone.</li>
            <li>Etch something into the brick</li>
            <li>Click <strong>Place etching</strong> and scan the QR code next to the tower.</li>
            <li>Done</li>
          </ol>
        </section>
      </main>

      <style jsx global>{`
        @page { size: A4 portrait; margin: 0; }
        @media print {
          html, body { background: #fffdf9 !important; }
          .print-toolbar { display: none !important; }
          .pdf-page { margin: 0 !important; box-shadow: none !important; }
        }
      `}</style>
    </>
  );
}
