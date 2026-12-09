# 0002: Structured fields on the Get a Quote form (form version 2)

- **Status:** Draft. The error format in section 4 extends spec 0001 and needs Yaniss's agreement.
- **Date:** 2026-12-09
- **Depends on:** PR #5 (RLP-99), which this work is built on. Spec 0001 (RLP-102, forms delivered by e-mail), whose forms API must run the checks below.

## 1. Goal

Five answers on `/[locale]/quote` used to be free text, which the ERP could not store without someone cleaning them up by hand. They are now separate fields, each with a fixed format. Every other field keeps its name, its option codes and its behaviour.

## 2. Fields

| Version 1 (removed) | Version 2 | Type | Required | Rule (`FieldError` when broken) |
|---|---|---|---|---|
| `website` ("Website or NIF") | `website` | text, `type=url` | no | A web address, with or without `http://` or `https://` (`url`) |
| | `nif` | text, numeric keyboard | no | Digits only (`digits`) |
| `location` ("Wilaya, city and site location") | `wilaya` | select | **yes** | One of the 69 codes `01`–`69` in `web/src/content/data/wilayas.json` (`wilaya`; empty: `required`) |
| | `city` | text | **yes** | Not empty (`required`) |
| | `place` | text | no | Free text: site location or plant address |
| `maker` ("Manufacturer, model and year of commissioning") | `manufacturer` | text | no | Free text |
| | `model` | text | no | Free text |
| | `year` | number | no | 4 digits, from 1950 to the current year (`year`) |
| `temperature` (free text) | `temperature` | number, shown with °C | no | Whole number, 0 to 2000 (`temperature`) |
| `maxTemperature` (free text) | `maxTemperature` | number, shown with °C | no | Whole number, 0 to 2000 (`temperature`) |
| `replyDate` (readable date) | `replyDate` | calendar | no | `YYYY-MM-DD`, a real day (`date`), not before today (`pastDate`) |
| `shutdownDate` (readable date) | `shutdownDate` | calendar | no | Same as `replyDate` |

`siteAddress` ("Plant address, if different") is unchanged.

**Equipment list:** part 02 used to describe one piece of equipment, with `units` ("Number of pieces of equipment concerned") for the count. It now holds a list of up to 5 equipment cards (`MAX_EQUIPMENT` in `contact-form.ts`). `plant` stays once for the request, and `units` is gone: the count is the number of cards sent.

- Each card has, in this order: `equipType` (first), `tag`, `manufacturer`, `model`, `year`, `lining`, `temperature`, `maxTemperature`, `shape`, `dimensions`, `steel`, `zone`, `fuel`, `conditions`; then the request for that equipment, which used to be part 03 "Your request": `purpose`, `need`, `situation`, `replyDate`, `shutdownDate`, and the problem subsection (`symptoms`, `since`, `trend`, `state`, `priority`, `history`), opened by that card's own purpose; then its own upload slots `photos`, `plans`, `specs` and `datasheet`.
- The request questions keep their "required" in every card. Only the upload slots are required in the first card alone (below).
- Every answer in a card is sent as `equipment[i][field]`, with `i` from 0, e.g. `equipment[0][equipType]`, `equipment[1][year]` or `equipment[0][photos]` for files. "Other" boxes follow the same pattern: `equipment[0][equipTypeOther]`.
- The page renders the first card. "Add equipment" opens another, and "Remove this equipment" empties and closes it. A removed card sends nothing, so the indexes can skip (`equipment[0]`, `equipment[2]`); the API must not expect them to be consecutive.
- The upload minimums (4 photos, 1 plan, a specification and a data sheet) apply to the first card only. In the other cards the slots are optional, so the 10-file limit for the whole request still works with several cards.
- Part 03 "Your request" is gone, since its questions are in the cards, so the parts are now numbered 01 to 05. "Expected result" (`results`, `meeting`, `visitContact`...) is still asked once for the whole request.
- The last part (now 04) is "Other documents". It keeps `other` (files about the whole request) and `filesNote`.
- In the e-mail-app fallback, each card's answers come under their own heading ("-- Equipment 2 --"). The subject gives the first card's purpose.

**Lining:** `lining` ("Current refractory lining") was one free-text box. It is now a multiple choice, because one piece of equipment often mixes materials. The codes are `castable`, `brick`, `fibre` and `other`. "Other" opens a required `liningOther` text box, like the other choice questions.

**Shape:** `shape` ("Shape") was a free-text box. It is now a single choice with the codes `cylindrical`, `rectangular`, `square`, `conical` and `other`. "Other" opens a required `shapeOther` text box.

**Since when:** `since` (when the problem started) was free text. It is now a date picker sent as `YYYY-MM-DD`, with days from 1950 up to today; the rule `since` refuses a later day with the new `FieldError` code `futureDate`, and a malformed or earlier one with `date`.

**Purpose:** the `training` answer is removed from `purpose`.

**Visit:** `meeting` keeps two answers, `site` (site visit) and `company` (visit our company); `appointment` ("Set an appointment") is gone. Either answer opens the required date picker `meetingDate` ("Date of the visit", from tomorrow on), sent as before.

**Dimensions:** `dimensions` was free text. It now takes length × width × height followed by one unit: `mm`, `cm`, `dm` or `m` (`1200 × 800 × 600 mm`, `120x80x60 cm`, `4,5 x 2 x 3 m`). The sign between the numbers may be `×`, `x` or `*`, and a number may have a decimal point or comma. Anything else is refused with the new `FieldError` code `dimensions`. A helper line under the box gives the format.

**Structure:** `structure` (free text) is gone. "Structure" is now a small title over `steel` ("Steel type"), a multiple choice because one structure can mix steels. The codes are `carbon`, `stainless`, `heat` (heat-resistant), `alloy` (low-alloy), `other` (opens a required `steelOther` box) and `unknown`.

**Wilaya:** the form sends the code (`31`). The page shows `31 - Oran`, with the Arabic name on `/ar` and the French name on `/fr` and `/en`, the same as the CV page. The e-mail shows the same text as the page.

**Dates:** the calendar offers days from tomorrow onwards, as it already did. The rule accepts today as well, so a request sent just before midnight, or checked by a server whose clock is a little off, is not refused. The visitor still sees the date written out in their language. A hidden input carries `YYYY-MM-DD` under the field's name.

## 3. Form version

Every submission now carries `formVersion: "2"` (a hidden input, and a last line in the e-mail-app fallback: "Form version: 2"). Version 1 sent no such field, so a submission without it is version 1: it has `location` and `maker` in place of the new fields, and `units` plus one equipment's answers at the top level (`equipType`, `photos`...) instead of the `equipment[i][...]` cards.

## 4. Server checks (forms API, spec 0001 section 5.3, step 4)

The rules live in `web/src/content/quote-rules.ts`: pure functions with no browser or Next.js import, so the API can import or copy the file. The browser runs the same functions.

- `checkQuoteFields(fields, today, wilayaCodes)` returns `{ [sentName]: FieldError }` and is empty when every structured answer is fine. `today` is the current date in Africa/Algiers. It checks each equipment card's answers under their sent names (`equipment[1][year]`); `fieldKey()` gives the field a sent name stands for.
- The API answers a non-empty result with **422**, using spec 0001's error body plus one key:

  ```json
  { "error": "invalid_fields", "fields": { "nif": "digits", "year": "year", "replyDate": "pastDate" } }
  ```

  `fields` is new, in the same way `fileId` is for file errors. The website shows the translated message for each code under the field, as it already does for browser checks.
- `FieldError` codes: `required`, `url`, `digits`, `year`, `temperature`, `date`, `pastDate`, `futureDate`, `wilaya`, `dimensions`.
- The test in spec 0001 section 11 that compares `rules.ts` with `contact-form.ts` also covers `QUOTE_RULES` and `FORM_VERSION`.

## 5. Tests

- `web/tests/quote/quote-rules.test.ts` covers every rule above (letters in the NIF, the year 3000, a past date, an unknown wilaya, decimals and units in temperatures) and the whole-submission check. It runs as part of `npm test`.
- Checked by hand in the browser, in FR, AR and EN: the new labels, hints and errors; the RTL layout; and one full submission per language, with the values sent and the e-mail-app body.

## 6. Not done here

- The API itself (RLP-104). Until it exists, only the browser runs these checks, and the e-mail-app fallback is the only payload.
- Spec 0001 section 7 should point to this spec once both are on `main`.
