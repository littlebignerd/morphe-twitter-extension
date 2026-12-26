// Popup script for X Bookmarks Exporter

const pageStatusEl = document.getElementById("pageStatus");
const tweetCountEl = document.getElementById("tweetCount");
const scrollBtn = document.getElementById("scrollBtn");
const visibleBtn = document.getElementById("visibleBtn");
const copyAiBtn = document.getElementById("copyAiBtn");
const downloadMdBtn = document.getElementById("downloadMdBtn");
const downloadJsonBtn = document.getElementById("downloadJsonBtn");
const clearBtn = document.getElementById("clearBtn");
const feedbackEl = document.getElementById("feedback");

let isScrolling = false;
let currentTabId = null;

function showFeedback(msg, isError = false) {
  feedbackEl.style.color = isError ? "#f4212e" : "#00ba7c";
  feedbackEl.textContent = msg;
  setTimeout(() => {
    feedbackEl.textContent = "";
  }, 3000);
}

function updateUI(count, scrolling) {
  tweetCountEl.textContent = count;
  isScrolling = scrolling;

  if (isScrolling) {
    scrollBtn.textContent = "Auto-Scroll stoppen";
    scrollBtn.className = "btn-danger";
  } else {
    scrollBtn.textContent = "Auto-Scroll & Sammeln";
    scrollBtn.className = "btn-primary";
  }

  const hasTweets = count > 0;
  copyAiBtn.disabled = !hasTweets;
  downloadMdBtn.disabled = !hasTweets;
  downloadJsonBtn.disabled = !hasTweets;
  clearBtn.disabled = !hasTweets;
}

function formatForAI(tweets) {
  const header = [
    "Hier sind meine gespeicherten X (Twitter) Lesezeichen.",
    "Bitte werte sie aus, fasse die wichtigsten Themen zusammen, kategorisiere sie und hebe die spannendsten Erkenntnisse oder Action-Items hervor:",
    "",
    "---",
    ""
  ].join("\n");

  const body = tweets
    .map((t, idx) => {
      const author = t.authorName ? `${t.authorName} (${t.authorHandle})` : t.authorHandle || "Unbekannt";
      const date = t.timestamp ? t.timestamp.split("T")[0] : "";
      const lines = [
        `### ${idx + 1}. ${author}${date ? ` · ${date}` : ""}`,
        t.text || "(Kein Text)",
        `Link: ${t.url}`
      ];
      if (t.links && t.links.length > 0) {
        lines.push(`Externe Links: ${t.links.join(", ")}`);
      }
      return lines.join("\n");
    })
    .join("\n\n");

  return header + body;
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function sendToTab(message) {
  if (!currentTabId) return null;
  try {
    return await chrome.tabs.sendMessage(currentTabId, message);
  } catch (e) {
    return null;
  }
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  currentTabId = tab.id;

  const isX = tab.url && (tab.url.includes("x.com") || tab.url.includes("twitter.com"));
  if (!isX) {
    pageStatusEl.textContent = "Nicht auf X.com";
    pageStatusEl.className = "badge badge-warn";
    scrollBtn.disabled = true;
    visibleBtn.disabled = true;
    return;
  }

  const status = await sendToTab({ type: "GET_STATUS" });
  if (!status) {
    pageStatusEl.textContent = "Seite neu laden";
    pageStatusEl.className = "badge badge-warn";
    return;
  }

  if (status.isBookmarksPage) {
    pageStatusEl.textContent = "Lesezeichen aktiv";
    pageStatusEl.className = "badge badge-ok";
  } else {
    pageStatusEl.textContent = "Auf X (nicht Lesezeichen)";
    pageStatusEl.className = "badge badge-warn";
  }

  updateUI(status.count, status.isScrolling);
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "COLLECTION_UPDATE") {
    updateUI(msg.count, msg.isScrolling);
  }
});

scrollBtn.addEventListener("click", async () => {
  if (isScrolling) {
    const res = await sendToTab({ type: "STOP_SCROLL" });
    if (res) updateUI(res.count, false);
  } else {
    const res = await sendToTab({ type: "START_SCROLL" });
    if (res) updateUI(res.count, true);
  }
});

visibleBtn.addEventListener("click", async () => {
  const res = await sendToTab({ type: "COLLECT_VISIBLE" });
  if (res) {
    updateUI(res.count, isScrolling);
    showFeedback(`${res.count} Tweets gesammelt`);
  }
});

copyAiBtn.addEventListener("click", async () => {
  const res = await sendToTab({ type: "GET_TWEETS" });
  if (!res || !res.tweets.length) return;
  const formatted = formatForAI(res.tweets);
  await navigator.clipboard.writeText(formatted);
  showFeedback(`${res.tweets.length} Tweets für KI kopiert!`);
});

downloadMdBtn.addEventListener("click", async () => {
  const res = await sendToTab({ type: "GET_TWEETS" });
  if (!res || !res.tweets.length) return;
  const formatted = formatForAI(res.tweets);
  const date = new Date().toISOString().slice(0, 10);
  downloadFile(`x-bookmarks-${date}.md`, formatted, "text/markdown");
  showFeedback("Markdown heruntergeladen!");
});

downloadJsonBtn.addEventListener("click", async () => {
  const res = await sendToTab({ type: "GET_TWEETS" });
  if (!res || !res.tweets.length) return;
  const date = new Date().toISOString().slice(0, 10);
  downloadFile(`x-bookmarks-${date}.json`, JSON.stringify(res.tweets, null, 2), "application/json");
  showFeedback("JSON heruntergeladen!");
});

clearBtn.addEventListener("click", async () => {
  const res = await sendToTab({ type: "CLEAR_TWEETS" });
  if (res) {
    updateUI(0, false);
    showFeedback("Liste geleert");
  }
});

init();
