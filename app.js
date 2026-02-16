const $ = (id) => document.getElementById(id);

const STORAGE_KEYS = {
  count: "basic_pwa_count",
  note: "basic_pwa_note",
};
let deferredInstallPrompt = null;

function loadState() {
  const count = Number(localStorage.getItem(STORAGE_KEYS.count) ?? "0");
  const note = localStorage.getItem(STORAGE_KEYS.note) ?? "";
  return { count, note };
}

function saveCount(count) {
  localStorage.setItem(STORAGE_KEYS.count, String(count));
}

function saveNote(note) {
  localStorage.setItem(STORAGE_KEYS.note, note);
}

function render({ count, note }) {
  $("count").textContent = String(count);
  $("note").value = note;
}

function updateNetworkStatus() {
  $("netState").textContent = navigator.onLine ? "online" : "offline";
  $("netState").className = navigator.onLine ? "ok" : "warn";
  $("status").textContent = navigator.onLine
    ? "Online: you can load/update the cache."
    : "Offline: this page is served from cache.";
}

function isStandaloneMode() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function setInstallState(text, className) {
  const installState = $("installState");
  if (!installState) return;
  installState.textContent = text;
  installState.className = className;
}

function updateInstallUI() {
  const installBtn = $("install");
  if (!installBtn) return;

  if (isStandaloneMode()) {
    installBtn.hidden = true;
    setInstallState("installed", "ok");
    return;
  }

  if (deferredInstallPrompt) {
    installBtn.hidden = false;
    installBtn.disabled = false;
    setInstallState("available", "ok");
    return;
  }

  installBtn.hidden = true;
  setInstallState("not available yet", "warn");
}

function setupInstallFlow() {
  const installBtn = $("install");
  if (!installBtn) return;

  installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;

    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    installBtn.disabled = true;

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;

      if (choice?.outcome === "accepted") {
        setInstallState("accepted, installing...", "ok");
      } else {
        setInstallState("dismissed", "warn");
      }
    } catch (e) {
      setInstallState(`error: ${e?.message ?? e}`, "warn");
    }

    updateInstallUI();
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallUI();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    updateInstallUI();
  });

  updateInstallUI();
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    $("swState").textContent = "not supported";
    $("swState").className = "warn";
    return;
  }

  try {
    const reg = await navigator.serviceWorker.register("./sw.js", { scope: "./" });

    // Note: first install may not control the page until reload.
    const controlled = !!navigator.serviceWorker.controller;

    $("swState").textContent = controlled ? "active (controlling)" : "installed (reload once)";
    $("swState").className = "ok";

    reg.addEventListener("updatefound", () => {
      $("swState").textContent = "updating...";
      $("swState").className = "warn";
    });

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      $("swState").textContent = "active (controlling)";
      $("swState").className = "ok";
    });
  } catch (e) {
    $("swState").textContent = "failed";
    $("swState").className = "warn";
    $("status").textContent = `Service worker error: ${e?.message ?? e}`;
  }
}

function main() {
  let state = loadState();
  render(state);

  $("inc").addEventListener("click", () => {
    state.count += 1;
    saveCount(state.count);
    render(state);
  });

  $("dec").addEventListener("click", () => {
    state.count -= 1;
    saveCount(state.count);
    render(state);
  });

  $("reset").addEventListener("click", () => {
    state.count = 0;
    state.note = "";
    saveCount(state.count);
    saveNote(state.note);
    render(state);
  });

  $("note").addEventListener("input", (e) => {
    state.note = e.target.value;
    saveNote(state.note);
  });

  window.addEventListener("online", updateNetworkStatus);
  window.addEventListener("offline", updateNetworkStatus);
  updateNetworkStatus();

  setupInstallFlow();
  registerServiceWorker();
}

main();
