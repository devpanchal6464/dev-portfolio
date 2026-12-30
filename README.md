# Dev Panchal — Rasatal Descent (v72)

Complete static website source exported from the current site version.
No npm install, build process, backend, API keys, or database is required.

## Netlify
1. Extract this ZIP to a folder.
2. In Netlify's manual deploy screen, drag in the extracted folder containing index.html.
3. The website is ready to serve as static files.

## GitHub Pages
1. Create a repository, and upload the extracted contents (not the ZIP itself).
2. In repository Settings > Pages, select Deploy from a branch.
3. Choose the branch containing the files (usually main), select /(root), and save.
4. Open the GitHub Pages URL after deployment completes.

## Test locally
From the extracted folder, run:
    python -m http.server 8000
Open http://localhost:8000 in your browser.

## Source map
- index.html: site sections, navigation, initial layout
- style.css: styling and responsive layout
- app.js: scroll timeline, navigation, scene orchestration
- corridor.js, cellar-motion.js, lift-journey.js, rasatala.js: scene animation
- cases.js: case study content and dialogue interactions
- soundscape.js, narration.js: sound and narration
- assets/: paintings, characters, frames, and audio
- Dev_Panchal_Resume.pdf: résumé

The existing fictional testimonial examples are labelled as such. Replace them
with authentic testimonials before using the portfolio as professional evidence.
Before public deployment, verify permission to publish all audio and artwork.
