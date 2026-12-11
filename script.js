// Java / Bedrock tabs
const tabs = [...document.querySelectorAll('[role="tab"]')];

function pick(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => pick(tab));
  tab.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const other = tabs.find(t => t !== tab);
    pick(other);
    other.focus();
  });
});

// Copy buttons
const toast = document.getElementById("toast");
let timer;

function say(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

document.querySelectorAll(".copy").forEach(button => {
  button.addEventListener("click", async () => {
    const text = button.dataset.copy;
    const bedrock = text.startsWith("bedrock.");
    try {
      await navigator.clipboard.writeText(text);
      say(bedrock ? "Bedrock IP copied. Port is 19132." : "Java IP copied");
    } catch {
      say("Copy this address: " + text);
    }
  });
});

// Screenshot viewer
const viewer = document.getElementById("viewer");

document.querySelectorAll(".shot").forEach(link => {
  link.addEventListener("click", e => {
    if (!viewer.showModal) return;
    e.preventDefault();
    const image = viewer.querySelector("img");
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    viewer.querySelector("p").textContent = link.dataset.caption;
    viewer.showModal();
  });
});

viewer.addEventListener("click", e => {
  if (e.target === viewer) viewer.close();
});

// Live player count
const status = document.getElementById("status");
const statusText = document.getElementById("status-text");

async function updateStatus() {
  try {
    const response = await fetch("https://api.mcsrvstat.us/3/play.oceansurvival.net");
    const data = await response.json();
    status.classList.toggle("online", data.online);
    status.classList.toggle("offline", !data.online);
    statusText.textContent = data.online
      ? `Online now: ${data.players?.online ?? 0} / ${data.players?.max ?? 0} players`
      : "The server is offline right now";
  } catch {
    status.classList.remove("online", "offline");
    statusText.textContent = "Player count unavailable";
  }
}

updateStatus();
setInterval(updateStatus, 60000);
