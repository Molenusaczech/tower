"use client";
import { DeployButton } from "@/components/deploy-button";
import { EnvVarWarning } from "@/components/env-var-warning";
import { AuthButton } from "@/components/auth-button";
import { Hero } from "@/components/hero";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ConnectSupabaseSteps } from "@/components/tutorial/connect-supabase-steps";
import { SignUpUserSteps } from "@/components/tutorial/sign-up-user-steps";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";
import QrScanner from "@/components/qr-scan";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [invalidQrOpen, setInvalidQrOpen] = useState(false);

  const handleScan = (data: string): void => {
    if (/^https:\/\/t\.mole\.lol\/d\/[^/?#]+\/?$/i.test(data)) {
      window.location.assign(data);
      return;
    }

    setInvalidQrOpen(true);
  };

  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col gap-4 items-center">
        <p className="max-w-md px-4 pt-6 text-center text-lg">
          Look for QR codes printed on sheets of paper around the exhibition hall.
          Scan one with the camera below to get a stone.
        </p>
        <QrScanner handleScan={handleScan} />
      </div>
      {invalidQrOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section
            aria-labelledby="invalid-qr-title"
            aria-modal="true"
            className="w-full max-w-sm rounded-lg border bg-background p-6 text-foreground shadow-lg"
            role="dialog"
          >
            <h2 className="mb-2 text-lg font-semibold" id="invalid-qr-title">QR code not recognized</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Scan a valid t.mole.lol mine link to continue.
            </p>
            <Button className="w-full" onClick={() => setInvalidQrOpen(false)}>Close</Button>
          </section>
        </div>
      )}
    </main>
  );
}
