# BL_ADAM_07 — Creative Portfolio

Static portfolio website for **BL_ADAM_07** showcasing 3D modelling (Blender), video editing (Adobe Premiere Pro), and digital content creation. Built with semantic HTML5, modern CSS, and vanilla JavaScript — zero build tools or dependencies required.

## Project Structure

```text
D:\website
├─ .github/workflows/deploy.yml   GitHub Pages deployment workflow
├─ .gitignore                     OS & log exclusions
├─ .nojekyll                      Bypass Jekyll processing on GitHub Pages
├─ 404.html                       Custom fallback page for GitHub Pages
├─ favicon.png                    Browser tab icon
├─ index.html                     Main semantic document & structured metadata
├─ README.md                      Documentation
├─ start.bat                      One-click local preview server (Windows)
├─ assets/
│  ├─ css/
│  │  └─ styles.css               Design tokens, layout, modals & responsive rules
│  ├─ js/
│  │  └─ main.js                  Scroll-spy, reveal, lightbox, video modal & filters
│  └─ img/
│     ├─ 3d/
│     │  ├─ home/                 Environment renders & gallery thumbnails (.webp)
│     │  └─ ice-dagger/           Prop renders & gallery thumbnails (.webp)
│     ├─ brand/                   Channel logo (.webp)
│     └─ video-posters/           Video card poster frames (.jpg)
└─ media/
   ├─ creative/                   Creative edits (.mp4, web-optimized)
   ├─ freelance/                  Freelance client edits (.mp4, web-optimized)
   └─ gaming/                     Gaming & channel motion graphics (.mp4, web-optimized)
```

## Local Development

Run `start.bat` on Windows, or start any static HTTP server from the project root (recommended so video range requests and seeking work properly):

```powershell
cd D:\website
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploying to GitHub Pages

1. Create a new repository on GitHub (for example, `portfolio` or `<username>.github.io`).
2. Initialize Git and push this folder to the `main` branch:

   ```powershell
   cd D:\website
   git init -b main
   git add .
   git commit -m "Initial portfolio release"
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```

3. On GitHub, open **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions** (the included `.github/workflows/deploy.yml` workflow deploys automatically on every push to `main`), or choose **Deploy from a branch (`main` / `(root)`)**.

## Updating Content

- **Theme & Typography**: Edit CSS variables in `assets/css/styles.css` under `:root`.
- **3D Projects**: Add full-resolution WebP renders and `-thumb.webp` thumbnails under `assets/img/3d/<project>/`, then add `<button data-full="..." data-group="...">` items in `index.html`.
- **Videos**: Place web-optimized `.mp4` files in `media/<category>/` and poster images in `assets/img/video-posters/`, then add `<button class="video-card" ...>` entries inside `#videoGrid` in `index.html`. Filter counts and the hero counter update automatically.
