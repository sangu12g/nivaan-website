# Website Photos (`images/`)

All main product and hero photos live in this folder and are referenced directly from `index.html`:

- `hero-boxes.jpg` — Hero section showcase
- `3ply-standard.jpg` — 3-Ply Standard (B-Flute) product card
- `5ply-heavy.jpg` — 5-Ply Heavy Duty (BC-Flute) product card
- `ecommerce-mailers.jpg` — E-commerce Mailers (E-Flute) product card
- `pallet-boxes.jpg` — Pallet Boxes (7-Ply Triple Wall) product card
- `cta-box.jpg` — Bottom dark-navy Contact CTA section showcase

To swap any photo later with your own factory/product photography:
1. Save the new image in `images/` (`.jpg`, `.png`, or `.webp`).
2. Update the matching `<img src="images/...">` path in `index.html`.
   *(Use a new filename if replacing an already-deployed photo, since `vercel.json` caches images with `immutable`.)*
