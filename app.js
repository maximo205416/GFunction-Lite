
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
    element.classList.toggle("active", key === name);
  });
}

// DESCARGAS

function triggerForcedDownload(url, fileName) {
  const link = document.createElement("a");

  link.href = url;
  link.rel = "noopener noreferrer";
  link.target = "_self";
  link.style.display = "none";
  link.setAttribute("download", fileName || "download");

  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function directDownload(url, fileName) {
  if (!url) return;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "*/*"
      },
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`Error al descargar: ${response.status}`);
    }

    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    triggerForcedDownload(objectUrl, fileName);

    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return;

  } catch (error) {
    console.warn("No se pudo descargar como blob, usando fallback:", error);
  }

  const fallback = document.createElement("a");

  fallback.href = url;
  fallback.rel = "noopener noreferrer";
  fallback.target = "_self";
  fallback.style.display = "none";
  fallback.setAttribute("download", fileName || "download");

  document.body.appendChild(fallback);
  fallback.click();
  fallback.remove();
}

async function downloadSelectedFile(file) {
  if (!file) return;

  const url = file.download_url || getRawUrl(file.path);

  await directDownload(
    url,
    file.name || "GFunction-Lite.txt"
  );
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// MENSAJES Y TARJETAS VACÍAS

function renderEmpty(container, message) {
  const empty = document.createElement("div");

  empty.className = "empty-card";
  empty.textContent = message;

  container.innerHTML = "";
  container.appendChild(empty);
}

// MODAL DE DESCARGA

function openDownloadModal(file) {
  const isVersionGroup =
    Object.prototype.hasOwnProperty.call(file, "online") ||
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
    downloadModalMessage.textContent =
      `Selecciona cómo quieres descargar ${title}.`;
  }

  if (downloadModalConfirm) {
    downloadModalConfirm.style.display =
      onlineFile || (!isVersionGroup && file) ? "" : "none";

    const confirmText = downloadModalConfirm.querySelector("span");

    if (confirmText) {
      confirmText.textContent = isVersionGroup
        ? "Con conexión"
        : "Descargar";
    }
  }

  if (downloadModalOffline) {
    downloadModalOffline.style.display =
      offlineFile ? "" : "none";
  }

  downloadModal.classList.remove("hidden");
  downloadModal.setAttribute("aria-hidden", "false");
}

function closeDownloadModal() {
  pendingDownloadAction = null;

  downloadModal.classList.add("hidden");
  downloadModal.setAttribute("aria-hidden", "true");
}

// BOTÓN DE DESCARGA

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

  const svg = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg"
  );

  svg.setAttribute("class", "svg");
  svg.setAttribute("viewBox", "0 0 1024 1024");
  svg.setAttribute("version", "1.1");

  const path = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );

  path.setAttribute(
    "d",
    "M779.180132 473.232045 322.354755 16.406668c-21.413706-21.413706-56.121182-21.413706-77.534887 0-21.413706 21.413706-21.413706 56.122205 0 77.534887l418.057421 418.057421L244.819868 930.057421c-21.413706 21.413706-21.413706 56.122205 0 77.534887 10.706853 10.706853 24.759917 16.059767 38.767955 16.059767s28.061103-5.353938 38.767955-16.059767L779.180132 550.767955C800.593837 529.35425 800.593837 494.64575 779.180132 473.232045z"
  );

  svg.appendChild(path);
  btnIcon.appendChild(svg);

  const circle = document.createElement("span");

  circle.className = "circle-overlay";
  circle.setAttribute("aria-hidden", "true");

  button.appendChild(text);
  button.appendChild(btnIcon);
  button.appendChild(circle);

  button.addEventListener("click", () => {
    openDownloadModal(file);
  });

  return button;
}

// IDENTIFICACIÓN DE VERSIONES

function parseVersionFile(fileName) {
  const cleaned = fileName.replace(/\.txt$/i, "");

  const match = cleaned.match(
    /GFunction-Lite[_\s]+V?(\d+\.\d+)(?:[_\s]+Beta(?:[_\s]*(\d+))?)?/i
  );

  if (!match) {
    return {
      kind: "stable",
      title: cleaned || "Versión"
    };
  }

  const [, version, betaNumber] = match;

  if (betaNumber) {
    return {
      kind: "beta",
      title: `V${version} Beta ${betaNumber}`
    };
  }

  if (/Beta/i.test(cleaned)) {
    return {
      kind: "beta",
      title: `V${version} Beta`
    };
  }

  return {
    kind: "stable",
    title: `V${version}`
  };
}

function getVersionNumber(fileName) {
  const match = fileName.match(/V?(\d+)\.(\d+)/i);

  if (!match) return -1;

  return Number(match[1]) + Number(match[2]) / 100;
}

// AGRUPACIÓN DE VERSIONES CON Y SIN CONEXIÓN

function classifyVersionFiles(files) {
  return files.filter((file) => /\.txt$/i.test(file.name));
}

function groupVersionFiles(files) {
  const groups = new Map();

  files.forEach((file) => {
    const isOffline = /_ni\.txt$/i.test(file.name);

    const baseName = file.name.replace(/_ni\.txt$/i, ".txt");
    const key = baseName.toLowerCase();

    if (!groups.has(key)) {
      groups.set(key, {
        name: baseName,
        title: parseVersionFile(baseName).title,
        online: null,
        offline: null
      });
    }

    const group = groups.get(key);

    if (isOffline) {
      group.offline = file;
    } else {
      group.online = file;
    }
  });

  return Array.from(groups.values());
}

function getLatestStableFile(files) {
  if (!files.length) return null;

  return [...files].sort(
    (a, b) => getVersionNumber(b.name) - getVersionNumber(a.name)
  )[0];
}

// DESCARGA DE LA ÚLTIMA VERSIÓN ESTABLE

async function downloadLatestStable(downloadAll = false) {
  try {
    const rootFiles = await fetchRepoFiles(
      getGithubConfig().versionsPath || ""
    );

    const stableFiles = groupVersionFiles(
      classifyVersionFiles(rootFiles)
    )
      .filter((file) => !/beta/i.test(file.name))
      .sort(
        (a, b) => getVersionNumber(b.name) - getVersionNumber(a.name)
      );

    if (!stableFiles.length) {
      setScreen("downloads");
      return;
    }

    const filesToDownload = downloadAll
      ? stableFiles
      : [getLatestStableFile(stableFiles)];

    for (const file of filesToDownload) {
      if (!file) continue;

      const selectedFile = file.online || file.offline;

      if (!selectedFile) continue;

      const link =
        selectedFile.download_url || getRawUrl(selectedFile.path);

      await directDownload(link, selectedFile.name);
      await wait(400);
    }

  } catch (error) {
    console.warn(
      "No se pudo descargar la versión solicitada:",
      error
    );

    setScreen("downloads");
  }
}

// TARJETAS DE VERSIONES ESTABLES

function renderStableCards(files) {
  stableContainer.innerHTML = "";

  if (!files.length) {
    renderEmpty(
      stableContainer,
      "No hay versiones publicadas oficialmente en GitHub."
    );
    return;
  }

  files.forEach((file) => {
    const card = document.createElement("article");
    card.className = "version-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "Estable";

    const title = document.createElement("span");
    title.className = "card-title";
    title.textContent = file.title;

    top.appendChild(badge);
    top.appendChild(title);

    const meta = document.createElement("p");
    meta.className = "card-meta";

    if (file.online && file.offline) {
      meta.textContent = "Ediciones con y sin conexión";
    } else if (file.online) {
      meta.textContent = "Edición con conexión";
    } else {
      meta.textContent = "Edición sin conexión";
    }

    card.appendChild(top);
    card.appendChild(meta);
    card.appendChild(createDownloadButton(file));

    stableContainer.appendChild(card);
  });
}

// TARJETAS DE VERSIONES BETA

function renderBetaCards(files) {
  betaContainer.innerHTML = "";

  if (!files.length) {
    renderEmpty(
      betaContainer,
      "No hay Betas publicadas. La Beta 3 no aparecerá hasta que exista oficialmente en GitHub."
    );
    return;
  }

  files.forEach((file) => {
    const card = document.createElement("article");
    card.className = "version-card";

    const top = document.createElement("div");
    top.className = "card-top";

    const badge = document.createElement("span");
    badge.className = "badge beta";
    badge.textContent = "Beta";

    const title = document.createElement("span");
    title.className = "card-title";
    title.textContent = file.title;

    top.appendChild(badge);
    top.appendChild(title);

    const meta = document.createElement("p");
    meta.className = "card-meta";

    if (file.online && file.offline) {
      meta.textContent = "Ediciones con y sin conexión";
    } else if (file.online) {
      meta.textContent = "Edición con conexión";
    } else {
      meta.textContent = "Edición sin conexión";
    }

    card.appendChild(top);
    card.appendChild(meta);
    card.appendChild(createDownloadButton(file));

    betaContainer.appendChild(card);
  });
}

// TARJETAS EEG

function renderEegCards(files) {
  eegContainer.innerHTML = "";

  if (!files.length) {
    renderEmpty(
      eegContainer,
      "No hay archivos EEG publicados oficialmente en GitHub."
    );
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
    throw new Error(
      `GitHub API error: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

async function fetchRepoFiles(path = "") {
  if (!isRepoConfigured()) return [];

  const { owner, repo, defaultBranch } = getGithubConfig();

  const url =
    `${getRepoApiUrl()}/contents/${path || ""}?ref=${defaultBranch}`;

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
    console.warn(
      "No se pudieron cargar los archivos del repositorio:",
      error
    );

    return [];
  }
}

// CARGAR DATOS DE GITHUB

async function loadGitHubData() {
  if (!isRepoConfigured()) {
    renderEmpty(
      stableContainer,
      "Configura real owner y repo en app.js para cargar las versiones reales de GitHub."
    );

    renderEmpty(
      betaContainer,
      "Configura el repositorio real para mostrar las Betas disponibles."
    );

    renderEmpty(
      eegContainer,
      "Configura el repositorio real para listar los EEG oficiales."
    );

    return;
  }

  try {
    const rootFiles = await fetchRepoFiles(
      getGithubConfig().versionsPath || ""
    );

    const eegFiles = await fetchRepoFiles(
      getGithubConfig().eegPath || ""
    );

    // Detectar archivos TXT y agrupar sus ediciones.

    const txtFiles = classifyVersionFiles(rootFiles);
    const groupedFiles = groupVersionFiles(txtFiles);

    // Separar versiones estables y Betas.

    const stable = groupedFiles
      .filter((file) => !/beta/i.test(file.name))
      .sort(
        (a, b) => a.name.localeCompare(
          b.name,
          "es",
          { numeric: true }
        )
      );

    const beta = groupedFiles
      .filter((file) => /beta/i.test(file.name))
      .sort(
        (a, b) => a.name.localeCompare(
          b.name,
          "es",
          { numeric: true }
        )
      );

    renderStableCards(stable);
    renderBetaCards(beta);
    renderEegCards(eegFiles);

  } catch (error) {
    console.error(error);

    renderEmpty(
      stableContainer,
      "No se pudieron cargar las versiones desde GitHub."
    );

    renderEmpty(
      betaContainer,
      "No se pudieron cargar las Betas desde GitHub."
    );

    renderEmpty(
      eegContainer,
      "No se pudieron cargar los EEG desde GitHub."
    );
  }
}

// NAVEGACIÓN ENTRE PANTALLAS

function bindNavigation() {
  document.querySelectorAll("[data-screen]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.screen;

      if (!target || !screens[target]) return;

      setScreen(target);
    });
  });

  const startButton = document.getElementById(
    "start-download-button"
  );

  if (startButton) {
    startButton.addEventListener("click", () => {
      setScreen("downloads");
    });
  }
}

// EVENTOS DEL MODAL

if (downloadModalCancel) {
  downloadModalCancel.addEventListener(
    "click",
    closeDownloadModal
  );
}

if (downloadModal) {
  downloadModal.addEventListener("click", (event) => {
    if (event.target === downloadModal) {
      closeDownloadModal();
    }
  });
}

if (downloadModalConfirm) {
  downloadModalConfirm.addEventListener("click", async () => {
    const file =
      pendingDownloadAction?.online ||
      pendingDownloadAction?.single;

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
