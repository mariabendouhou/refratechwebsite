# Translation pipeline (EN → FR / AR)

Builds `assets/js/i18n/translations.js` and `translations-data.js` from the live
site refratechalgerie.com, which serves every page in `?lang=en|fr|ar`.

Run from this folder, in this order:

```bash
python -I align.py .        # page texts: pairs EN/FR/AR blocks found at the same place in the 3 versions
python -I records.py        # projects + events: pairs whole cards (same logo/photo/date in each language)
python -I derive.py         # texts the redesign splits differently + NEW wording (see new_wording.json)
python -I build_dict.py "../../assets/js/i18n"
```

- `cache/` holds the downloaded live pages. **Delete it to fetch fresh copies** after the live site changes.
- `report.txt` (written by `align.py`) lists conflicts and pairs flagged by the length check; review it after each run.
- `overrides.json` = reviewed manual decisions + derived splits + new wording. `derive.py` rewrites it.
- `new_wording.json` = interface texts that do not exist on the live site (written for the redesign). Client review needed.
- Safety checks: a pair is only accepted when the block exists in all 3 languages at the same position;
  long texts whose FR/AR length is far off are held back for review; project/event cards must have the
  same logo/photo (and date) in every language.
