"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-white">
      <div className="max-w-md rounded-lg border border-white/10 bg-white/10 p-6 text-center backdrop-blur">
        <p className="text-sm uppercase tracking-[0.28em] text-rose-200">Arena fault</p>
        <h1 className="mt-3 font-display text-3xl font-bold">The feed desynced.</h1>
        <p className="mt-3 text-sm text-white/65">{error.message || "Something unexpected happened."}</p>
        <Button className="mt-5" onClick={reset}>
          <RotateCcw className="h-4 w-4" />
          Reboot arena
        </Button>
      </div>
    </main>
  );
}
