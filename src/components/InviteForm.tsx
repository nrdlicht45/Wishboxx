"use client";
import { useActionState } from "react";
import { redeemInvite, type InviteState } from "@/app/waitlistActions";
import { SubmitButton } from "./SubmitButton";

export function InviteForm({ code }: { code: string }) {
  const [state, action] = useActionState<InviteState | undefined, FormData>(redeemInvite, undefined);
  return (
    <form action={action} className="space-y-3">
      <div>
        <label className="label" htmlFor="in-code">Dein Einladungscode</label>
        <input className="input" id="in-code" name="code" required defaultValue={code} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="z.B. WBOXX-ABC234" />
      </div>
      {state?.error && <p role="alert" className="text-sm font-semibold" style={{ color: "var(--pink-ink)" }}>{state.error}</p>}
      <SubmitButton className="btn w-full text-lg">Los geht’s</SubmitButton>
    </form>
  );
}
