import { getDb } from "./db";
import { getItemsWithStatus, getRsvps, isItemTaken, type List } from "./repo";
import { matchInvitees } from "./guests";
import type { SummaryInput } from "./summaryText";

/** Stand einer Boxx für die Inhaberin (Push/E-Mail). Beachtet, was sie über Reservierungen sehen möchte. */
export function ownerSummary(listId: number): SummaryInput {
  const list = getDb().prepare("SELECT * FROM lists WHERE id = ?").get(listId) as List;
  const items = getItemsWithStatus(listId);
  const rsvps = getRsvps(listId);
  const by = (status: "yes" | "no") => rsvps.filter((r) => r.status === status).map((r) => r.guest_name);
  const chosen = items.filter((i) => i.reservations.length > 0);
  const gifts = chosen.map((i) => {
    const state = isItemTaken(i) ? "" : i.is_group_gift ? "wird gesammelt" : `${i.reserved_count} von ${i.quantity}`;
    // Wer was schenkt, nur wenn die Inhaberin alles sehen möchte
    const who = list.reveal_mode === "full" ? [...new Set(i.reservations.map((r) => r.guest_name))].join(" & ") : "";
    const extra = [who && `von ${who}`, state].filter(Boolean).join(", ");
    return extra ? `${i.title} (${extra})` : i.title;
  });
  return {
    yes: by("yes"),
    no: by("no"),
    open: list.invitees ? matchInvitees(list.invitees, rsvps.map((r) => r.guest_name)).filter((g) => !g.answered).map((g) => g.name) : [],
    wishes: items.length,
    taken: items.filter((i) => isItemTaken(i)).length,
    gifts: list.reveal_mode === "surprise" ? null : gifts,
  };
}
