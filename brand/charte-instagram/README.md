# Refratech — Charte graphique Instagram

| Fichier | Contenu |
|---|---|
| `exports/charte-graphique-refratech-instagram.pdf` | La charte complète (24 pages, A4 paysage) |
| `charte-graphique-refratech-instagram.html` | La charte en HTML **autonome** (toutes les images intégrées) : s’ouvre partout, même copiée ou envoyée seule |
| `_build/charte-source.html` | Source modifiable de la charte (images liées). Lancer l’export après modification |
| `templates/01…07-*.html` | 7 gabarits de post 1080 × 1080 modifiables, **style flyer**, bilingues anglais + arabe |
| `posts/` | Posts finis (ex. `2026-10-28_inspection.html`) → PNG dans `exports/posts/` |
| `templates/post.css` | Variables partagées : couleurs, typographies, grille. Modifier ici, jamais post par post |
| `exports/templates-png/` | Rendus PNG des gabarits |
| `exports/templates-html-autonomes/` | Gabarits HTML autonomes, à ouvrir seuls dans n’importe quel navigateur |
| `logos/officiels/` | Fichiers SVG d’origine (ZIP « Refratech Logo »), non modifiés |
| `logos/*.svg` | Variantes de couleur (couleur, dark, mono, mono-dark) générées à partir des thèmes déclarés dans les SVG officiels |
| `references/` | Captures d’inspiration analysées |

## Créer un post
1. Copier le gabarit voulu dans `templates/` (ex. `03-projet.html` → `2026-11-05_T3_projet-x.html`).
2. Remplacer les textes anglais **et** arabes (les champs entre `[ ]`) et l’image (`background-image` dans le `<style>` du fichier).
3. Placer le fichier dans `posts/`, puis exporter : `python -I _build/export.py . posts` → PNG dans `exports/posts/`.

Les gabarits peuvent aussi servir de maquettes de référence à reproduire dans Canva, Figma, Illustrator ou Photoshop : les valeurs (px, couleurs, polices) sont dans la charte, section F et G.

## Régénérer
- Gabarits (cadre identique partout) : `python -I _build/gen_templates.py .` — écrase `templates/0*.html` et le post Inspection
- Variantes de logo : `python -I _build/make_logo_variants.py .`
- Gabarits + PDF : `python -I _build/export.py . all` (nécessite Chrome ou Edge, et une connexion pour Google Fonts)

Polices (gratuites, Google Fonts) : Barlow Condensed, Inter, IBM Plex Sans Arabic. À installer localement pour les logiciels de PAO.

## Images vides ?
Les fichiers de `templates/` et `_build/charte-source.html` chargent leurs images depuis les dossiers voisins. S’ils sont ouverts hors de ce dossier (ou dans un aperçu qui isole le fichier), les images apparaissent vides. Utilisez alors le PDF, `charte-graphique-refratech-instagram.html` ou `exports/templates-html-autonomes/`.
