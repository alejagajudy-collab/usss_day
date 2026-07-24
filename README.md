# Love Chronicles 💌

An interactive romantic love-letter website — a nine-chapter journey from a
loading screen to a wax-sealed envelope, a typewritten letter, a memory
gallery, a live relationship counter, flip-card "reasons I love you," and a
fireworks-filled final surprise.

Pure **HTML, CSS, and vanilla JavaScript** — no build step, no framework, no
backend. Open `index.html` in a browser and it runs.

## Folder structure

```
Love-Chronicles/
├── index.html      the page and all nine chapters
├── style.css        theme, layout, and animation
├── script.js        chapter navigation and all interactivity
├── images/           drop your 10 photos here (1.jpg … 10.jpg)
├── music/            drop your song here (song.mp3)
├── assets/           optional extra assets
└── README.md
```

## 1. Add your photos

Put ten images in `images/` named exactly:

```
1.jpg  2.jpg  3.jpg  4.jpg  5.jpg  6.jpg  7.jpg  8.jpg  9.jpg  10.jpg
```

Any aspect ratio works — the gallery crops to a square. If a file is
missing, that tile shows a soft placeholder instead of breaking the layout,
so you can add photos gradually.

To change the number of photos or the captions, edit the `photos` array
near the top of the gallery section in `script.js`:

```js
const photos = Array.from({ length: 10 }, (_, i) => ({
  src: `images/${i + 1}.jpg`,
  caption: `Memory ${i + 1}`
}));
```

Replace the generated captions with real ones if you'd like, e.g.
`{ src: 'images/1.jpg', caption: 'Our first date' }`.

## 2. Add your music

Add a song file at:

```
music/song.mp3
```

The player is already wired to this path, with the title "Sining" and
artist "Dionela" shown in the widget — edit the `.music-title` /
`.music-artist` text in `index.html` if you'd like to use a different song.
**Only use music you have the rights to use** on your own site.

## 3. Customize the text

- **Names / date**: search `index.html` for "Hubby" and "Wifey" and the date
  "July 24, 2025" (also set as `RELATIONSHIP_START` in `script.js`) and
  replace with your own.
- **The letter**: each paragraph lives in its own `<p class="letter-line" data-text="...">`
  inside `#letterScreen` in `index.html`. Edit the `data-text` attributes.
- **Reasons I love you**: edit the `reasons` array in `script.js` — 20 pairs
  of `[front title, back explanation]`.
- **Final message**: edit the `.finale-line` elements inside `#finaleOverlay`.
- **Closing quote**: edit `.ending-quote` in `#endingScreen`.

## 4. Preview locally

Any static file server works, for example:

```bash
python3 -m http.server 8000
```

then open `http://localhost:8000`.

(Opening `index.html` directly by double-clicking also works in most
browsers, though some browsers restrict local audio/autoplay — a local
server avoids that.)

## 5. Deploy to GitHub Pages

1. Create a new GitHub repository and push this folder's contents to it:
   ```bash
   git init
   git add .
   git commit -m "Love Chronicles"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to `Deploy from a branch`,
   branch `main`, folder `/ (root)`.
4. Save. Your site will be live at
   `https://<your-username>.github.io/<repo-name>/` within a minute or two.

## Notes

- Respects `prefers-reduced-motion` — animations shorten automatically for
  visitors who have that setting on.
- Fully keyboard-navigable (envelope, gallery, lightbox, flip cards, and
  music player are all reachable and operable by keyboard).
- No external dependencies besides Google Fonts and Font Awesome, both
  loaded from CDN in `index.html`.
