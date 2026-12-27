import { test } from "node:test";
import assert from "node:assert/strict";
import { mailText, pushText } from "../src/lib/summaryText.ts";

const s = { yes: ["Ben", "Mia", "Leo", "Ida", "Tom"], no: ["Emil"], open: ["Zoe"], wishes: 6, taken: 2, gifts: ["Springseil", "Puzzle"] };

test("Stand nennt Zusagen, Absagen, offene Antworten und Geschenke", () => {
  assert.equal(pushText(s), "Zugesagt (5): Ben, Mia, Leo +2\nAbgesagt (1): Emil\nOhne Antwort (1): Zoe\nGeschenke: 2 von 6 vergeben – Springseil, Puzzle");
  assert.match(mailText(s), /Ben, Mia, Leo, Ida, Tom/);
});

test("Überraschungsmodus verrät nichts über Geschenke", () => {
  assert.doesNotMatch(pushText({ ...s, gifts: null }), /Geschenke|Springseil/);
});

test("Leere Boxx", () => {
  assert.equal(pushText({ yes: [], no: [], open: [], wishes: 0, taken: 0, gifts: [] }), "Noch keine Zusagen");
});
