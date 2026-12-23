"use client";
import { useState } from "react";
import { Icon } from "./Icon";

export function WaitlistShare({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Zwischenablage nicht verfügbar – der Link steht sichtbar daneben */
    }
  };
  const text = `Nie wieder doppelte Geschenke beim Kindergeburtstag: Ich stehe auf der Warteliste von Wishboxx. Kommst du mit? ${url}`;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-2xl p-1 pl-4" style={{ background: "var(--field)", border: "1.5px solid var(--line)" }}>
        <span className="min-w-0 flex-1 break-all font-medium">{url.replace(/^https?:\/\//, "")}</span>
        <button type="button" onClick={copy} className="min-h-11 rounded-xl px-4 text-sm font-semibold" style={{ background: "var(--chip-bg)", color: "var(--chip-ink)" }}>
          {copied ? "Kopiert" : "Kopieren"}
        </button>
      </div>
      <a className="btn w-full text-lg" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">
        <Icon name="share" /> Per WhatsApp teilen
      </a>
    </div>
  );
}
