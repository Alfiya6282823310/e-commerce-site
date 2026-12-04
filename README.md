# SOLIS — Static E-Commerce Storefront

A clean, modern, responsive e-commerce website built with **HTML, CSS, and Vanilla JavaScript**, ready to host for free on **GitHub Pages** with zero build tools required.

## Project Structure

```text
solis-ecommerce/
├── index.html          # Semantic storefront markup
├── styles.css          # Warm editorial theme, responsive grids & animations
├── app.js              # Category filtering, live search, & persistent cart drawer
├── assets/             # Local product & hero studio imagery
└── README.md           # GitHub Pages deployment guide
```

## How to Host on GitHub Pages

1. Create a new repository on GitHub (e.g., `solis-store`).
2. Upload or push all files in this folder (`index.html`, `styles.css`, `app.js`, and the `assets/` folder) to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SOLIS e-commerce site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
5. Within 1–2 minutes, your site will be live at `https://<your-username>.github.io/<your-repo>/`.
