// node --test tests/cv/birth-range.test.ts — CV birth date limits (ages 16 to 75), in Algeria's time zone
process.env.TZ = "Africa/Algiers";   // UTC+1: a UTC-based date would come out a day early here (RLP-100)

import assert from "node:assert/strict";
import { test } from "node:test";
import { birthRange } from "../../src/lib/birth-range.ts";

test("someone turning 16 or 75 today can pick their birthday", () => {
  assert.deepEqual(birthRange(new Date(2026, 11, 9)), { min: "1951-12-09", max: "2010-12-09" });
});

test("month and year boundaries", () => {
  assert.deepEqual(birthRange(new Date(2026, 0, 1)), { min: "1951-01-01", max: "2010-01-01" });
});
