// node --test tests/quote/quote-rules.test.ts — the checks on the quote form's structured answers, in Algeria's time zone
process.env.TZ = "Africa/Algiers";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkQuoteField, checkQuoteFields } from "../../src/content/quote-rules.ts";

const codes: string[] = JSON.parse(readFileSync(new URL("../../src/content/data/wilayas.json", import.meta.url), "utf8")).map((w: { code: string }) => w.code);
const today = new Date(2026, 11, 9);
const check = (name: string, value: string) => checkQuoteField(name, value, today, codes);

test("the wilaya list has the 69 codes, 01 to 69", () => {
  assert.equal(codes.length, 69);
  assert.deepEqual(codes, Array.from({ length: 69 }, (_, i) => String(i + 1).padStart(2, "0")));
});

test("NIF: digits only", () => {
  assert.equal(check("nif", "000216099123456"), "");
  assert.equal(check("nif", "00021609912345A"), "digits");
  assert.equal(check("nif", "0002 1609"), "digits");
  assert.equal(check("nif", "-12"), "digits");
});

test("website: a web address, with or without http(s)", () => {
  for (const ok of ["refratech-spa.com", "www.refratech-spa.com", "https://www.refratech-spa.com/fr/", "http://example.dz:8080/a?b=1"]) assert.equal(check("website", ok), "", ok);
  for (const bad of ["refratech", "not a site", "ftp://example.com", "https://", "example.c"]) assert.equal(check("website", bad), "url", bad);
});

test("year of commissioning: 4 digits from 1950 to this year", () => {
  assert.equal(check("year", "1950"), "");
  assert.equal(check("year", "2026"), "");
  assert.equal(check("year", "3000"), "year");
  assert.equal(check("year", "2027"), "year");
  assert.equal(check("year", "1949"), "year");
  assert.equal(check("year", "95"), "year");
  assert.equal(check("year", "2015.5"), "year");
});

test("temperatures: whole °C from 0 to 2000", () => {
  for (const name of ["temperature", "maxTemperature"]) {
    assert.equal(check(name, "0"), "");
    assert.equal(check(name, "1450"), "");
    assert.equal(check(name, "2000"), "");
    assert.equal(check(name, "2001"), "temperature");
    assert.equal(check(name, "-5"), "temperature");
    assert.equal(check(name, "1450.5"), "temperature");
    assert.equal(check(name, "1450°C"), "temperature");
  }
});

test("dates: YYYY-MM-DD, today or later", () => {
  for (const name of ["replyDate", "shutdownDate"]) {
    assert.equal(check(name, "2026-12-09"), "");
    assert.equal(check(name, "2027-02-28"), "");
    assert.equal(check(name, "2026-12-08"), "pastDate");
    assert.equal(check(name, "2027-02-30"), "date");
    assert.equal(check(name, "10/01/2027"), "date");
    assert.equal(check(name, "mercredi 16 décembre 2026"), "date");
  }
});

test("wilaya: one of the list's codes", () => {
  assert.equal(check("wilaya", "31"), "");
  assert.equal(check("wilaya", "69"), "");
  assert.equal(check("wilaya", "70"), "wilaya");
  assert.equal(check("wilaya", "Oran"), "wilaya");
});

test("empty optional answers and unchecked fields pass", () => {
  for (const name of ["website", "nif", "year", "temperature", "replyDate"]) assert.equal(check(name, "  "), "");
  assert.equal(check("company", "anything"), "");
});

test("server check of a whole submission", () => {
  assert.deepEqual(checkQuoteFields({ wilaya: "31", city: "Oran", nif: "123", year: "2015", replyDate: "2027-01-10" }, today, codes), {});
  assert.deepEqual(checkQuoteFields({ nif: "12AB", year: "3000", replyDate: "2026-12-01", temperature: "abc" }, today, codes),
    { wilaya: "required", city: "required", nif: "digits", year: "year", replyDate: "pastDate", temperature: "temperature" });
  assert.deepEqual(checkQuoteFields({ wilaya: "99", city: " " }, today, codes), { wilaya: "wilaya", city: "required" });
});

test("equipment cards: each card's answers are checked under their sent name", () => {
  assert.equal(check("equipment[0][year]", "3000"), "year");
  assert.equal(check("equipment[2][maxTemperature]", "2001"), "temperature");
  assert.equal(check("equipment[1][tag]", "anything"), "");
  assert.deepEqual(checkQuoteFields({ wilaya: "31", city: "Oran", "equipment[0][year]": "2015", "equipment[1][year]": "3000", "equipment[1][temperature]": "1450.5" }, today, codes),
    { "equipment[1][year]": "year", "equipment[1][temperature]": "temperature" });
});

test("dimensions: length × width × height, then mm, cm, dm or m", () => {
  for (const ok of ["1200 × 800 × 600 mm", "120x80x60 cm", "12*8*6 dm", "4,5 x 2 x 3.5 m", "120 X 80 X 60 CM"]) assert.equal(check("dimensions", ok), "", ok);
  for (const bad of ["120 x 80 cm", "120 x 80 x 60", "120 x 80 x 60 km", "1,2m x 3m x 4m", "grand four", "120 x 80 x 60 x 10 cm", "cm 120 x 80 x 60"]) assert.equal(check("dimensions", bad), "dimensions", bad);
  assert.equal(check("equipment[1][dimensions]", "120 x 80"), "dimensions");
});

test("since when the problem exists: YYYY-MM-DD, from 1950 up to today", () => {
  assert.equal(check("since", "2026-12-09"), "");
  assert.equal(check("equipment[0][since]", "2024-03-15"), "");
  assert.equal(check("since", "2026-12-10"), "futureDate");
  assert.equal(check("since", "1949-12-31"), "date");
  assert.equal(check("since", "3 mois"), "date");
});
