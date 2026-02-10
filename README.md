# Valentine Proposal Site

This is a single-page Valentine proposal website (HTML/CSS/JS) designed to be hosted on **GitHub Pages** so you can share a link.

## Run locally

Option A: Open `index.html` directly in your browser.

Option B (recommended): run a tiny server:

```bash
python -m http.server 5173
```

Then open:

- `http://localhost:5173`

## Deploy to GitHub Pages

1. Create a new repository on GitHub (example: `valentine-proposal`).
2. Upload these files to the repo root:

- `index.html`
- `styles.css`
- `script.js`
- `README.md`

3. Go to:

- **Settings**
- **Pages**

4. Under **Build and deployment**:

- **Source**: `Deploy from a branch`
- **Branch**: `main` (or `master`)
- **Folder**: `/ (root)`

5. Save. Wait a minute for GitHub Pages to publish.

Your link will look like:

- `https://<your-username>.github.io/<repo-name>/`

## Notes

- No external frameworks are used.
- Works on mobile (touch-friendly NO button dodge + emoji popups).
