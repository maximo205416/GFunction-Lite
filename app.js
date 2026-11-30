const GFUNCTION_CONFIG = {
  github: {
    owner: "maximo205416",
    repo: "GFunction-Lite",
    defaultBranch: "main",
    versionsPath: "",
    eegPath: "",
    betaPath: ""
  }
};

// ELEMENTOS HTML
const stableContainer = document.getElementById("stable-container");
const betaContainer = document.getElementById("beta-container");
const eegContainer = document.getElementById("eeg-container");
const downloadModal = document.getElementById("download-modal");
const downloadModalMessage = document.getElementById("download-modal-message");
const downloadModalConfirm = document.getElementById("download-modal-confirm");
const downloadModalCancel = document.getElementById("download-modal-cancel");
const downloadModalOffline = document.getElementById("download-modal-offline");

let pendingDownloadAction = null;

const screens = {
  home: document.getElementById("home-screen"),
  downloads: document.getElementById("downloads-screen"),
  beta: document.getElementById("beta-screen"),
  eeg: document.getElementById("eeg-screen")
};

// CONFIGURACIÓN DE GITHUB
function getGithubConfig() {
  return GFUNCTION_CONFIG.github;
}

function isRepoConfigured() {
  const { owner, repo } = getGithubConfig();
  return Boolean(owner && repo && owner !== "YOUR_GITHUB_USER_OR_ORG");
}

function getRepoApiUrl() {
  const { owner, repo } = getGithubConfig();
  return `https://api.github.com/repos/${owner}/${repo}`;
}

function getRawUrl(filePath) {
  const { owner, repo, defaultBranch } = getGithubConfig();
  return `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${filePath}`;
}

// NAVEGACIÓN
function setScreen(name) {
  Object.entries(screens).forEach(([key, element]) => {
    if (element) element.classList.toggle("active", key === name);
  });
}

// DESCARGAS
function triggerForcedDownload(url, fileName) {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener noreferrer";
  link.style.display = "none";
  link.download = fileName || "download";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function directDownload(url, fileName) {
  if (!url) return;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "*/*" },
      cache: "no-store"
    });

    if (!response.ok) throw new Error(`Error al descargar: ${response.status}`);

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    triggerForcedDownload(objectUrl, fileName);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
  } catch (error) {
    console.warn("No se pudo descargar como archivo; se usará el enlace directo:", error);
    const link = document.createElement("a");
    link.href = url;
    link.rel = "noopener noreferrer";
    link.style.display = "none";
    link.download = fileName || "download";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}

async function downloadSelectedFile(file) {
  if (!file) return;
  const url = file.download_url || getRawUrl(file.path);
  await directDownload(url, file.name || "GFunction-Lite.txt");
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// MENSAJES Y TARJETAS VACÍAS
function renderEmpty(container, message) {
  if (!container) return;
  const empty = document.createElement("div");
  empty.className = "empty-card";
  empty.textContent = message;
  container.innerHTML = "";
  container.appendChild(empty);
}

// CAMBIAR TEXTO DE UN BOTÓN SIN ALTERAR SU DISEÑO
function setButtonLabel(button, label) {
  if (!button) return;
  const textElement = button.querySelector(".text") || button.querySelector("span");
  if (textElement) {
    textElement.textContent = label;
    return;
  }
  button.textContent = label;
}

// MODAL DE DESCARGA
function openDownloadModal(file) {
  if (!file || !downloadModal) return;

  const isVersionGroup = Object.prototype.hasOwnProperty.call(file, "online") ||
    Object.prototype.hasOwnProperty.call(file, "offline");

  const onlineFile = isVersionGroup ? file.online : file;
  const offlineFile = isVersionGroup ? file.offline : null;

  pendingDownloadAction = {
    online: onlineFile || null,
    offline: offlineFile || null,
    single: isVersionGroup ? null : file
  };

  const title = file.title || file.name || "GFunction Lite";
  if (downloadModalMessage) {
    downloadModalMessage.textContent = `Selecciona cómo quieres descargar ${title}.`;
  }

  if (downloadModalConfirm) {
    downloadModalConfirm.style.display = onlineFile || (!isVersionGroup && file) ? "" : "none";
    setButtonLabel(downloadModalConfirm, isVersionGroup ? "Con conexión" : "Descargar");
  }

  if (downloadModalOffline) {
    downloadModalOffline.style.display = offlineFile ? "" : "none";
    setButtonLabel(downloadModalOffline, "Paquete sin conexión");
  }

  downloadModal.classList.remove("hidden");
  downloadModal.setAttribute("aria-hidden", "false");
}

function closeDownloadModal() {
  pendingDownloadAction = null;
  if (!downloadModal) return;
  downloadModal.classList.add("hidden");
  downloadModal.setAttribute("aria-hidden", "true");
}

// BOTONES DE DESCARGA
function createDownloadButton(file) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "box start-btn fx-layer download-button";
  button.style.setProperty("--w", "100%");
  button.style.setProperty("--h", "52px");
  button.style.setProperty("--tr", "18%");

  const text = document.createElement("span");
  text.className = "text";
  text.textContent = "Descargar";

  const btnIcon = document.createElement("span");
  btnIcon.className = "btn-icon";
  btnIcon.setAttribute("aria-hidden", "true");

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "svg");
  svg.setAttribute("viewBox", "0 0 1024 1024");
  svg.setAttribute("version", "1.1");

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M779.180132 473.232045 322.354755 16.406668c-21.413706-21.413706-56.121182-21.413706-77.534887 0-21.413706 21.413706-21.413706 56.122205 0 77.534887l418.057421 418.057421L244.819868 930.057421c-21.413706 21.413706-21.413706 56.122205 0 77.534887 10.706853 10.706853 24.759917 16.059767 38.767955 16.059767s28.061103-5.353938 38.767955-16.059767L779.180132 550.767955C800.593837 529.35425 800.593837 494.64575 779.180132 473.232045z");
  svg.appendChild(path);
  btnIcon.appendChild(svg);

  const circle = document.createElement("span");
  circle.className = "circle-overlay";
  circle.setAttribute("aria-hidden", "true");

  button.appendChild(text);
  button.appendChild(btnIcon);
  button.appendChild(circle);
  button.addEventListener("click", () => openDownloadModal(file));
  return button;
}

// IDENTIFICACIÓN DE VERSIONES
function parseVersionFile(fileName) {
  const cleaned = String(fileName || "").replace(/\.(txt|zip)$/i, "");
  const normalized = cleaned
    .replace(/_ni$/i, "")
    .replace(/^GFunction-Lite(?:-Offline)?[-_\s]*/i, "");

  const match = normalized.match(/^V?(\d+\.\d+)(?:[-_\s]*Beta(?:[-_\s]*(\d+))?)?/i);
  if (!match) {
    return {
      kind: /beta/i.test(cleaned) ? "beta" : "stable",
      title: cleaned || "Versión",
      key: cleaned.toLowerCase()
    };
  }

  const [, version, betaNumber] = match;
  const isBeta = /beta/i.test(normalized);
  return {
    kind: isBeta ? "beta" : "stable",
    title: isBeta ? `V${version} Beta${betaNumber ? ` ${betaNumber}` : ""}` : `V${version}`,
    key: `${version.toLowerCase()}-${isBeta ? `beta-${betaNumber || "0"}` : "stable"}`
  };
}

function getVersionNumber(fileName) {
  const match = String(fileName || "").match(/V?(\d+)\.(\d+)/i);
  if (!match) return -1;
  return Number(match[1]) * 100000 + Number(match[2]);
}

// DETECTAR TXT, ZIP Y ANTIGUOS ARCHIVOS _ni.txt
function classifyVersionFiles(files) {
  return files.filter((file) => /\.(txt|zip)$/i.test(file.name));
}

function groupVersionFiles(files) {
  const groups = new Map();

  files.forEach((file) => {
    const name = String(file.name || "");
    const isOfflinePackage = /-Offline-.*\.zip$/i.test(name) || /-Offline-V?\d/i.test(name) && /\.zip$/i.test(name);
    const isLegacyOffline = /_ni\.txt$/i.test(name);
    const isOnlineDictionary = /\.txt$/i.test(name) && !isLegacyOffline;

    if (!isOfflinePackage && !isLegacyOffline && !isOnlineDictionary) return;

    const parsed = parseVersionFile(name);
    const key = parsed.key;

    if (!groups.has(key)) {
      groups.set(key, {
        name,
        title: parsed.title,
        online: null,
        offline: null,
        offlineDictionary: null
      });
    }

    const group = groups.get(key);
    if (isOfflinePackage) {
      group.offline = file;
    } else if (isLegacyOffline) {
      group.offlineDictionary = file;
      if (!group.offline) group.offline = file;
    } else if (isOnlineDictionary) {
      group.online = file;
      group.name = file.name;
    }
  });

  return Array.from(groups.values());
}

function getLatestStableFile(files) {
  if (!files.length) return null;
  return [...files].sort((a, b) => getVersionNumber(b.name) - getVersionNumber(a.name))[0];
}

// DESCARGA DE LA ÚLTIMA VERSIÓN ESTABLE
async function downloadLatestStable(downloadAll = false) {
  try {
    const rootFiles = await fetchRepoFiles(getGithubConfig().versionsPath || "");
    const stableFiles = groupVersionFiles(classifyVersionFiles(rootFiles))
      .filter((file) => !/beta/i.test(file.title))
      .sort((a, b) => getVersionNumber(b.name) - getVersionNumber(a.name));

    if (!stableFiles.length) {
      setScreen("downloads");
      return;
    }

    const filesToDownload = downloadAll ? stableFiles : [getLatestStableFile(stableFiles)];
    for (const file of filesToDownload) {
      if (!file) continue;

      // La descarga rápida siempre instala el diccionario TXT, nunca el ZIP.
      const selectedFile = file.online || file.offlineDictionary;
      if (!selectedFile) continue;

      const link = selectedFile.download_url || getRawUrl(selectedFile.path);
      await directDownload(link, selectedFile.name);
      await wait(400);
    }
  } catch (error) {
    console.warn("No se pudo descargar la versión solicitada:", error);
    setScreen("downloads");
  }
}

// TARJETAS DE VERSIONES ESTABLES Y BETA
function renderVersionCards(container, files, badgeText, emptyMessage) {
  if (!container) return;
  container.innerHTML = "";

  if (!files.length) {
    renderEmpty(container, emptyMessage);
    return;
  }

  files.forEach((file) => {
    const card = document.createElement("article");
    card.className = "version-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const badge = document.createElement("span");
    badge.className = badgeText === "Beta" ? "badge beta" : "badge";
    badge.textContent = badgeText;

    const title = document.createElement("span");
    title.className = "card-title";
    title.textContent = file.title;

    top.appendChild(badge);
    top.appendChild(title);

    const meta = document.createElement("p");
    meta.className = "card-meta";
    if (file.offline && file.online) {
      meta.textContent = "Diccionario con conexión y paquete Offline disponibles";
    } else if (file.offline) {
      meta.textContent = "Paquete Offline disponible";
    } else if (file.online) {
      meta.textContent = "Diccionario con conexión";
    } else {
      meta.textContent = "Archivo disponible";
    }

    card.appendChild(top);
    card.appendChild(meta);
    card.appendChild(createDownloadButton(file));
    container.appendChild(card);
  });
}

function renderStableCards(files) {
  renderVersionCards(stableContainer, files, "Estable", "No hay versiones publicadas oficialmente en GitHub.");
}

function renderBetaCards(files) {
  renderVersionCards(betaContainer, files, "Beta", "No hay Betas publicadas en GitHub.");
}

// TARJETAS EEG
function renderEegCards(files) {
  if (!eegContainer) return;
  eegContainer.innerHTML = "";

  if (!files.length) {
    renderEmpty(eegContainer, "No hay archivos EEG publicados oficialmente en GitHub.");
    return;
  }

  files.forEach((file) => {
    const card = document.createElement("article");
    card.className = "eeg-card";

    const title = document.createElement("div");
    title.className = "card-title";
    title.textContent = file.name || "EEG";

    const meta = document.createElement("p");
    meta.className = "card-meta";
    meta.textContent = file.path || "Archivo EEG oficial";

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(createDownloadButton(file));
    eegContainer.appendChild(card);
  });
}

// CONEXIÓN CON GITHUB
async function fetchJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    }
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

async function fetchRepoFiles(path = "") {
  if (!isRepoConfigured()) return [];
  const { defaultBranch } = getGithubConfig();
  const url = `${getRepoApiUrl()}/contents/${path || ""}?ref=${defaultBranch}`;

  try {
    const items = await fetchJson(url);
    if (!Array.isArray(items)) return [];

    return items
      .filter((item) => item.type === "file")
      .map((item) => ({
        ...item,
        download_url: item.download_url || getRawUrl(item.path),
        path: item.path,
        name: item.name
      }));
  } catch (error) {
    console.warn("No se pudieron cargar los archivos del repositorio:", error);
    return [];
  }
}

// CARGAR DATOS DE GITHUB
async function loadGitHubData() {
  if (!isRepoConfigured()) {
    renderEmpty(stableContainer, "Configura owner y repo en app.js para cargar las versiones reales de GitHub.");
    renderEmpty(betaContainer, "Configura el repositorio real para mostrar las Betas disponibles.");
    renderEmpty(eegContainer, "Configura el repositorio real para listar los EEG oficiales.");
    return;
  }

  try {
    const rootFiles = await fetchRepoFiles(getGithubConfig().versionsPath || "");
    const eegFiles = await fetchRepoFiles(getGithubConfig().eegPath || "");
    const groupedFiles = groupVersionFiles(classifyVersionFiles(rootFiles));

    const stable = groupedFiles
      .filter((file) => !/beta/i.test(file.title))
      .sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }));

    const beta = groupedFiles
      .filter((file) => /beta/i.test(file.title))
      .sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }));

    renderStableCards(stable);
    renderBetaCards(beta);
    renderEegCards(eegFiles);
  } catch (error) {
    console.error(error);
    renderEmpty(stableContainer, "No se pudieron cargar las versiones desde GitHub.");
    renderEmpty(betaContainer, "No se pudieron cargar las Betas desde GitHub.");
    renderEmpty(eegContainer, "No se pudieron cargar los EEG desde GitHub.");
  }
}

// NAVEGACIÓN ENTRE PANTALLAS
function bindNavigation() {
  document.querySelectorAll("[data-screen]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.screen;
      if (target && screens[target]) setScreen(target);
    });
  });

  const startButton = document.getElementById("start-download-button");
  if (startButton) {
    startButton.addEventListener("click", () => setScreen("downloads"));
  }
}

// EVENTOS DEL MODAL
if (downloadModalCancel) {
  downloadModalCancel.addEventListener("click", closeDownloadModal);
}

if (downloadModal) {
  downloadModal.addEventListener("click", (event) => {
    if (event.target === downloadModal) closeDownloadModal();
  });
}

if (downloadModalConfirm) {
  downloadModalConfirm.addEventListener("click", async () => {
    const file = pendingDownloadAction?.online || pendingDownloadAction?.single;
    if (!file) return;
    closeDownloadModal();
    await downloadSelectedFile(file);
  });
}

if (downloadModalOffline) {
  downloadModalOffline.addEventListener("click", async () => {
    const file = pendingDownloadAction?.offline;
    if (!file) return;
    closeDownloadModal();
    await downloadSelectedFile(file);
  });
}

// INICIALIZACIÓN
document.addEventListener("DOMContentLoaded", () => {
  bindNavigation();
  setScreen("home");
  loadGitHubData();
});
