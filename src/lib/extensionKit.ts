// Real downloadable Chrome / Edge / Brave Manifest V3 extension kit + Bookmarklet
// so SCRIPTA works across Google Docs, Word Online, Gmail, Notion, Overleaf, and
// any web editor or text field.

import { buildZipBlob, triggerBlobDownload } from "./zip";

export function buildBookmarklet(appUrl: string): string {
  const cleanUrl = (appUrl || window.location.origin).replace(/\/$/, "");
  const code = `(()=>{const t=String(window.getSelection?.()||"").trim()||prompt("Paste text to inspect in SCRIPTA:","");if(!t)return;try{navigator.clipboard?.writeText(t)}catch{}window.open("${cleanUrl}/#capture="+encodeURIComponent(t.slice(0,4000)),"_blank","noopener")})();`;
  return "javascript:" + code;
}

export function downloadBrowserExtensionZip(appUrl: string): void {
  const origin = (appUrl || window.location.origin).replace(/\/$/, "");

  const manifest = JSON.stringify(
    {
      manifest_version: 3,
      name: "SCRIPTA Anywhere",
      version: "1.0.0",
      description:
        "Writing intelligence, spell check, grammar, readability, AI-risk signals, and humanize helper across every web editor.",
      permissions: ["activeTab", "contextMenus", "clipboardWrite", "storage"],
      action: {
        default_title: "SCRIPTA Anywhere",
        default_popup: "popup.html",
      },
      background: {
        service_worker: "background.js",
      },
      content_scripts: [
        {
          matches: ["<all_urls>"],
          js: ["content.js"],
          css: ["styles.css"],
          run_at: "document_idle",
        },
      ],
    },
    null,
    2,
  );

  const backgroundJs = `const SCRIPTA_URL = ${JSON.stringify(origin)};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "scripta-open",
    title: "Inspect selection in SCRIPTA",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "scripta-open" && info.selectionText) {
    chrome.tabs.create({
      url: SCRIPTA_URL + "/#capture=" + encodeURIComponent(info.selectionText.slice(0, 4000)),
    });
  }
});
`;

  const popupHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { width: 320px; margin: 0; padding: 14px; background: #0b1210; color: #dce7df; font-family: system-ui, -apple-system, sans-serif; }
  h1 { font-size: 14px; margin: 0 0 2px; letter-spacing: .04em; color: #eef4ef; }
  .sub { font-size: 10px; text-transform: uppercase; letter-spacing: .12em; color: #7c9488; margin-bottom: 10px; }
  textarea { width: 100%; box-sizing: border-box; height: 96px; border: 1px solid #263833; background: #0f1815; color: #eef4ef; border-radius: 6px; padding: 8px; font-size: 12px; resize: vertical; }
  .row { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 8px; }
  button { border: 1px solid #263833; background: #131e1a; color: #dce7df; border-radius: 6px; padding: 7px 10px; font-size: 11.5px; font-weight: 600; cursor: pointer; }
  button.primary { background: #34c986; color: #070c0a; border-color: #34c986; }
  button:hover { opacity: .9; }
  #out { margin-top: 10px; font-size: 11.5px; line-height: 1.5; background: #0f1815; border: 1px solid #1b2925; border-radius: 6px; padding: 8px; color: #c0d1c6; display: none; }
</style>
</head>
<body>
  <h1>SCRIPTA Anywhere</h1>
  <div class="sub">on-device quick check</div>
  <textarea id="txt" placeholder="Paste text or highlight on any page..."></textarea>
  <div class="row">
    <button class="primary" id="check">Quick check</button>
    <button id="open">Open in Studio</button>
  </div>
  <div id="out"></div>
  <script src="popup.js"></script>
</body>
</html>`;

  const popupJs = `const SCRIPTA_URL = ${JSON.stringify(origin)};
const txt = document.getElementById("txt");
const out = document.getElementById("out");

const FILLERS = ["in order to","due to the fact that","at this point in time","very unique","leverage","multifaceted"];
const TYPOS = { teh: "the", recieve: "receive", seperate: "separate", definately: "definitely", occured: "occurred", analize: "analyse/analyze" };

function analyzeText(s) {
  const words = (s.match(/[A-Za-z'-]+/g) || []);
  const sents = s.split(/[.!?]+/).map(x => x.trim()).filter(Boolean);
  const lens = sents.map(x => (x.match(/[A-Za-z'-]+/g) || []).length);
  const avg = lens.length ? (lens.reduce((a,b)=>a+b,0) / lens.length) : 0;
  const variance = lens.length > 1 ? lens.reduce((a,b)=>a+Math.pow(b-avg,2),0)/lens.length : 0;
  const burst = Math.min(100, Math.round(Math.sqrt(variance) * 7.5));
  const foundTypos = words.filter(w => TYPOS[w.toLowerCase()]).map(w => w + " → " + TYPOS[w.toLowerCase()]);
  const foundFillers = FILLERS.filter(f => s.toLowerCase().includes(f));
  return { words: words.length, sents: sents.length, avg: avg.toFixed(1), burst, foundTypos, foundFillers };
}

document.getElementById("check").addEventListener("click", () => {
  const t = txt.value.trim();
  if (!t) return;
  const r = analyzeText(t);
  out.style.display = "block";
  out.innerHTML =
    "<strong>" + r.words + " words</strong> · " + r.sents + " sentences · avg " + r.avg + "w · burstiness " + r.burst + "/100" +
    (r.foundTypos.length ? "<br>Typos: " + r.foundTypos.join(", ") : "<br>No common typos flagged.") +
    (r.foundFillers.length ? "<br>Wordy/AI clichés: " + r.foundFillers.join(", ") : "");
});

document.getElementById("open").addEventListener("click", () => {
  const t = txt.value.trim();
  const url = t ? SCRIPTA_URL + "/#capture=" + encodeURIComponent(t.slice(0, 4000)) : SCRIPTA_URL;
  chrome.tabs.create({ url });
});
`;

  const contentJs = `(() => {
  const SCRIPTA_URL = ${JSON.stringify(origin)};
  let pill = null;

  function hidePill() {
    if (pill) { pill.remove(); pill = null; }
  }

  document.addEventListener("mouseup", (e) => {
    if (pill && pill.contains(e.target)) return;
    const sel = String(window.getSelection?.() || "").trim();
    if (sel.length < 18) { hidePill(); return; }
    hidePill();
    pill = document.createElement("button");
    pill.className = "scripta-ext-pill";
    pill.textContent = "Inspect in SCRIPTA";
    pill.style.left = Math.min(window.innerWidth - 170, Math.max(8, e.clientX - 60)) + "px";
    pill.style.top = Math.min(window.innerHeight - 40, Math.max(8, e.clientY + 12)) + "px";
    pill.addEventListener("mousedown", (ev) => ev.preventDefault());
    pill.addEventListener("click", () => {
      window.open(SCRIPTA_URL + "/#capture=" + encodeURIComponent(sel.slice(0, 4000)), "_blank", "noopener");
      hidePill();
    });
    document.body.appendChild(pill);
  });

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hidePill(); });
})();
`;

  const stylesCss = `.scripta-ext-pill {
  position: fixed;
  z-index: 2147483646;
  background: #0b1210;
  color: #57de9f;
  border: 1px solid #34c986;
  border-radius: 999px;
  padding: 5px 12px;
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .03em;
  box-shadow: 0 8px 24px rgba(0,0,0,.45);
  cursor: pointer;
}
.scripta-ext-pill:hover { background: #10201a; color: #8fedc0; }
`;

  const readme = `# SCRIPTA Anywhere — Browser Extension (Manifest V3)

Works in Chrome, Edge, Brave, Arc, Opera, and Chromium browsers across Google Docs, Word Online, Gmail, Notion, Overleaf, Canvas, and any text selection.

## Install in 30 seconds
1. Unzip this folder somewhere permanent (e.g. \`~/scripta-extension\`).
2. Open \`chrome://extensions\` (or \`edge://extensions\`).
3. Toggle **Developer mode** ON (top-right).
4. Click **Load unpacked** and pick this folder.
5. Highlight 18+ characters on any website to trigger the floating **Inspect in SCRIPTA** pill, or right-click → **Inspect selection in SCRIPTA**.

Connected SCRIPTA studio URL: ${origin}
`;

  const blob = buildZipBlob([
    ["manifest.json", manifest],
    ["background.js", backgroundJs],
    ["popup.html", popupHtml],
    ["popup.js", popupJs],
    ["content.js", contentJs],
    ["styles.css", stylesCss],
    ["README.md", readme],
  ]);

  triggerBlobDownload(blob, "scripta-anywhere-extension-mv3.zip");
}
