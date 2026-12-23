"use client";
import { useEffect, useRef } from "react";
import { countClaimView } from "@/app/waitlistActions";

/** Meldet einen echten Seitenaufruf (Bots ohne JavaScript und der Health-Check zählen nicht mit). */
export function ClaimView({ claim }: { claim: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    countClaimView(claim).catch(() => {});
  }, [claim]);
  return null;
}
