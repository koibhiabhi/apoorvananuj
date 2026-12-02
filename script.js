(() => {
  "use strict";

  const INTERVAL = 6000; // milliseconds per photo
  const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif)$/i;
  const AUDIO_EXTENSIONS = /\.(mp3|m4a|aac|wav|ogg|flac)$/i;

  const imageA = document.getElementById("imageA");
  const imageB = document.getElementById("imageB");
  const stage = document.getElementById("photoStage");
  const counter = document.getElementById("counter");
  const loadingMessage = document.getElementById("loadingMessage");
  const music = document.getElementById("backgroundMusic");

  let photos = [];
  let current = 0;
  let showingA = true;

  function getRepositoryDetails() {
    const host = window.location.hostname;
    const pathParts = window.location.pathname.split("/").filter(Boolean).map(decodeURIComponent);

    // Standard GitHub Pages URL: https://OWNER.github.io/REPOSITORY/
    if (host.endsWith(".github.io")) {
      const owner = host.split(".")[0];
      const repo = pathParts.length ? pathParts[0] : `${owner}.github.io`;
      return { owner, repo };
    }

    // Optional support for a custom domain if repo details are set in the query string:
    // https://your-domain/?owner=USERNAME&repo=REPOSITORY
    const params = new URLSearchParams(window.location.search);
    if (params.get("owner") && params.get("repo")) {
      return { owner: params.get("owner"), repo: params.get("repo") };
    }
    throw new Error("Could not identify the GitHub repository from this website address.");
  }

  async function getFolderFiles(owner, repo, folder) {
    const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${folder}?ref=main&per_page=1000`;
    const response = await fetch(url, {
      headers: { "Accept": "application/vnd.github+json" },
      cache: "no-store"
    });
    if (!response.ok) {
      if (response.status === 404) return [];
      if (response.status === 403) throw new Error("GitHub's public API rate limit was reached. Please wait a minute and refresh.");
      throw new Error(`Could not read the "${folder}" folder (HTTP ${response.status}).`);
    }
    const entries = await response.json();
    if (!Array.isArray(entries)) return [];
    return entries.filter(entry => entry.type === "file" && entry.download_url);
  }

  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showPhoto(index) {
    if (!photos.length) return;
    current = (index + photos.length) % photos.length;

    const incoming = showingA ? imageA : imageB;
    const outgoing = showingA ? imageB : imageA;
    const src = photos[current];

    incoming.onload = () => {
      incoming.classList.add("active");
      outgoing.classList.remove("active");
    };
    incoming.onerror = () => {
      console.warn("Could not load image:", src);
      if (photos.length > 1) showPhoto(current + 1);
    };
    incoming.src = src;
    stage.style.setProperty("--slide-backdrop", `url("${src}")`);

    if (incoming.complete && incoming.naturalWidth > 0) {
      incoming.classList.add("active");
      outgoing.classList.remove("active");
    }

    showingA = !showingA;
    counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
  }

  function showError(message) {
    loadingMessage.textContent = message;
    loadingMessage.classList.add("error");
  }

  async function start() {
    try {
      const { owner, repo } = getRepositoryDetails();
      const [imageFiles, audioFiles] = await Promise.all([
        getFolderFiles(owner, repo, "photos"),
        getFolderFiles(owner, repo, "music")
      ]);

      const imageUrls = imageFiles
        .filter(file => IMAGE_EXTENSIONS.test(file.name))
        .map(file => file.download_url);

      if (!imageUrls.length) {
        throw new Error('No photos found. Upload JPG, JPEG, PNG or WEBP images into the repository’s "photos" folder, then refresh this page.');
      }

      photos = shuffle(imageUrls);
      loadingMessage.classList.add("hidden");
      showPhoto(0);
      window.setInterval(() => showPhoto(current + 1), INTERVAL);

      // Attempt automatic background music. Browsers may block autoplay with sound.
      const audioFile = audioFiles.find(file => AUDIO_EXTENSIONS.test(file.name));
      if (audioFile) {
        music.src = audioFile.download_url;
        music.volume = 0.72;
        const playAttempt = music.play();
        if (playAttempt && typeof playAttempt.catch === "function") {
          playAttempt.catch(() => {
            // Autoplay restrictions are imposed by the browser; photos still play automatically.
            console.info("The browser blocked autoplay audio. The photo slideshow is running.");
          });
        }
      }
    } catch (error) {
      console.error(error);
      showError(error.message || "Something went wrong while loading the wedding memories.");
    }
  }

  start();
})();
