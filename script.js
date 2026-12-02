
(() => {
  "use strict";

  const INTERVAL = 6000;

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
  let audioReady = false;
  let audioUnlocked = false;

  function getRepositoryDetails() {
    const host = window.location.hostname;
    const parts = window.location.pathname
      .split("/")
      .filter(Boolean)
      .map(decodeURIComponent);

    if (host.endsWith(".github.io")) {
      const owner = host.split(".")[0];
      const repo = parts.length ? parts[0] : `${owner}.github.io`;
      return { owner, repo };
    }

    const params = new URLSearchParams(window.location.search);

    if (params.get("owner") && params.get("repo")) {
      return {
        owner: params.get("owner"),
        repo: params.get("repo")
      };
    }

    throw new Error("Unable to identify GitHub repository.");
  }

  async function getFolderFiles(owner, repo, folder) {
    const url =
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${folder}?ref=main`;

    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json"
      },
      cache: "no-store"
    });

    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error(`Unable to access ${folder} folder.`);
    }

    const files = await response.json();

    return Array.isArray(files)
      ? files.filter(file => file.type === "file")
      : [];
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
      console.error("Image failed:", src);
      if (photos.length > 1) showPhoto(current + 1);
    };

    incoming.src = src;

    stage.style.setProperty(
      "--slide-backdrop",
      `url("${src}")`
    );

    if (incoming.complete && incoming.naturalWidth > 0) {
      incoming.classList.add("active");
      outgoing.classList.remove("active");
    }

    showingA = !showingA;

    counter.textContent =
      `${String(current + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
  }

  async function startMusic() {
    if (!audioReady || !music.src) return;

    try {
      await music.play();
      audioUnlocked = true;
      console.log("Wedding music is playing!");
      removeMusicPrompt();
    } catch (error) {
      console.log("Browser blocked autoplay. Waiting for user interaction.");
      showMusicPrompt();
    }
  }

  function showMusicPrompt() {
    if (document.getElementById("musicPrompt")) return;

    const prompt = document.createElement("div");
    prompt.id = "musicPrompt";
    prompt.textContent = "♫  TAP ANYWHERE TO ENABLE WEDDING MUSIC";

    Object.assign(prompt.style, {
      position: "fixed",
      zIndex: "9999",
      bottom: "22px",
      left: "50%",
      transform: "translateX(-50%)",
      padding: "12px 18px",
      background: "rgba(23,37,31,.85)",
      color: "#fff",
      border: "1px solid rgba(232,203,148,.7)",
      fontSize: "10px",
      letterSpacing: "1.5px",
      textAlign: "center",
      whiteSpace: "nowrap",
      cursor: "pointer"
    });

    document.body.appendChild(prompt);
  }

  function removeMusicPrompt() {
    document.getElementById("musicPrompt")?.remove();
  }

  function unlockMusic() {
    if (audioUnlocked || !audioReady) return;

    startMusic();
  }

  // A single tap/click enables audio if the browser blocks autoplay.
  document.addEventListener("pointerdown", unlockMusic);
  document.addEventListener("keydown", unlockMusic);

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
        .map(file => file.download_url)
        .filter(Boolean);

      if (!imageUrls.length) {
        throw new Error("No photographs found in the photos folder.");
      }

      photos = shuffle(imageUrls);

      loadingMessage.classList.add("hidden");

      // Start slideshow immediately.
      showPhoto(0);

      setInterval(() => {
        showPhoto(current + 1);
      }, INTERVAL);

      // Automatically detect music inside music folder.
      const audioFile = audioFiles.find(file =>
        AUDIO_EXTENSIONS.test(file.name)
      );

      if (audioFile) {
        console.log("Music found:", audioFile.name);

        music.src = audioFile.download_url;
        music.loop = true;
        music.volume = 0.8;
        music.preload = "auto";

        music.addEventListener("canplay", () => {
          audioReady = true;
          startMusic();
        }, { once: true });

        music.addEventListener("error", () => {
          console.error("Unable to load audio:", music.error);
        });

        music.load();

        // Try autoplay immediately.
        startMusic();

      } else {
        console.warn("No supported audio file found in music folder.");
      }

    } catch (error) {
      console.error(error);
      showError(error.message);
    }
  }

  start();
})();
