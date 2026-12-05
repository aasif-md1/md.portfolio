# Md Aasif — Interactive 3D Portfolio

An interactive 3D web portfolio built to deliver smooth, scroll-driven storytelling and a stylized low-poly aesthetic directly in the browser.

## Tech Stack & Architecture

- **3D Engine:** [Three.js](https://threejs.org/) with WebGL rendering
- **3D Compression:** [Draco](https://github.com/google/draco) compressed `.glb` models (`DRACOLoader` + WebAssembly decoder) for fast asset loading
- **Shading & Performance:** Custom low-poly toon shading and inverted-hull cell outlines instead of heavy post-processing passes, paired with `matrixAutoUpdate = false` on static meshes
- **Animations & Typography:** [Anime.js](https://animejs.com/) timelines synced to a single `requestAnimationFrame` loop, using **Space Grotesk** and the **Movement** variable font
- **UI & Showcase:** Interactive project list with live hover previews, GitHub repository links, and live deployment links
- **Hosting:** Deployed as a zero-build static site on Vercel

## Project Structure

```text
├── index.html          # Entry point, preloader, and interactive project detail handler
├── vercel.json         # Static deployment configuration
├── _nuxt/              # Application bundles and PWA manifest
├── models/draco/       # Draco-compressed 3D GLB scenes and character models
├── fonts/              # Space Grotesk & Movement variable fonts
├── img/                # Preloader animation, icons, and project preview image
└── js/                 # Anime.js and Draco WASM decoder
```

## Local Development

Serve the root directory using any static HTTP server:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173/` in your browser.
