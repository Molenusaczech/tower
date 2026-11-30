import { BrickEtcher } from "@/components/brick-etcher";

export default function DrawPage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-12 text-stone-900 sm:px-8 sm:py-20">
      <div className="mx-auto flex max-w-5xl flex-col items-center">
        <BrickEtcher brickColor="#b85c3b" etchColor="#f5e6ca" id={67} />
      </div>
    </main>
  );
}
