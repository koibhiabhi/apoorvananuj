# Apoorva & Anuj — GitHub Pages Wedding Slideshow

A fully static wedding-memory website. No Python, Node.js, build tools, terminal commands, upload buttons or photo-selection screen.

## 1. Upload the project

Create a **public** GitHub repository. Upload the contents of this project into the repository root so the structure looks like this:

```text
repository/
├── index.html
├── style.css
├── script.js
├── .nojekyll
├── photos/
│   ├── photo_001.jpg
│   ├── IMG_1234.png
│   └── ... all wedding photographs
└── music/
    └── wedding-song.mp3
```

Keep any photo filenames you already have. The script detects JPG, JPEG, PNG, WEBP and GIF files automatically. It detects the first supported audio file in `music` (MP3, M4A, AAC, WAV, OGG or FLAC).

**Important:** Upload actual images into `photos` and at least one audio file into `music`. GitHub does not keep empty folders, so folders appear only after you upload files into them.

## 2. Turn on GitHub Pages

1. Open your repository on GitHub.
2. Select **Settings**.
3. Select **Pages** in the left menu.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**.
6. Click **Save**.
7. Wait for GitHub Pages to publish, then open the URL shown on the Pages settings screen.

No code/configuration changes are needed. The website identifies the owner and repository from its GitHub Pages address and reads the `photos` and `music` folders.

## How it works

- The page starts automatically when opened.
- It fetches all supported images from the repository's `photos` folder using GitHub's public API.
- It shuffles the photos and advances every 6 seconds.
- It fetches the `music` folder and attempts to start the first supported audio file automatically.
- Images use contain-fit, so the full photograph is visible on phones and desktops; a blurred version fills the surrounding space.
- No manual photo selection or slideshow controls.

## Browser note about music

Browsers often block audio autoplay with sound until the visitor interacts with the page. The website attempts autoplay automatically, but cannot override browser policy. The photo slideshow starts regardless. For a venue display, open the page and tap/click once anywhere if the browser blocks the music.

## Updating the memories

Upload additional images into `photos` or replace the music file in `music`. Refresh the published website after GitHub finishes processing the upload.

Keep the repository public. Do not upload private or sensitive photographs to a public repository.
