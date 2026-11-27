/* ============================================================
   SHARED ICONS - swaps emoji for Bootstrap Icons everywhere.
   Works for static HTML AND content rendered later by JS.
   Add to every page:  <script src="../shared/icons.js"></script>
   (put it as the LAST script before </body>)
   ============================================================ */
(function () {
  const MAP = {
    '📊':'speedometer2','📈':'graph-up-arrow','📅':'calendar-event','📆':'calendar3',
    '🤝':'hand-thumbs-up','🙋':'person-raised-hand','✋':'hand-index','📝':'card-checklist',
    '💰':'cash-coin','💳':'credit-card','🔔':'bell','👥':'people','👤':'person',
    '⚙️':'gear','⚙':'gear','🚪':'box-arrow-right','🏠':'house-door','💝':'heart',
    '🎁':'gift','📢':'megaphone','✅':'check-circle-fill','✓':'check-lg','✔':'check-lg',
    '✕':'x-lg','❌':'x-circle-fill','📋':'clipboard-check','#️⃣':'hash','✉️':'envelope','📧':'envelope',
    '🔒':'lock','🔓':'unlock','🔑':'key','🗑️':'trash','🗑':'trash','🏷️':'tag','🏷':'tag',
    '🙏':'flower1','🪷':'flower2','📱':'phone','🏛️':'bank','🏛':'bank','📍':'geo-alt',
    '🔍':'search','⚠️':'exclamation-triangle','⚠':'exclamation-triangle','🌙':'moon-stars',
    '☀️':'sun','☀':'sun','🕐':'clock','⏳':'hourglass-split','🚫':'slash-circle',
    '📦':'box-seam','✏️':'pencil','✏':'pencil','⚡':'lightning-charge','📷':'camera',
    '👁️':'eye','👁':'eye','📥':'download','🌐':'globe','🏆':'trophy','⚖️':'sliders',
    '📌':'pin-angle','🟢':'circle-fill text-success','🟡':'circle-fill text-warning',
    '🔴':'circle-fill text-danger','🔗':'link-45deg','🧾':'receipt','🚚':'truck',
    '🧘':'person-arms-up','📿':'record-circle','🎉':'stars'
  };

  // longest keys first so "⚙️" wins over "⚙"
  const keys = Object.keys(MAP).sort((a, b) => b.length - a.length)
    .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RX = new RegExp('(' + keys.join('|') + ')\\uFE0F?', 'g');
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'OPTION', 'TITLE', 'INPUT', 'I']);

  function swap(textNode) {
    const text = textNode.nodeValue;
    RX.lastIndex = 0;
    if (!RX.test(text)) return;
    RX.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0, m;
    while ((m = RX.exec(text))) {
      frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const i = document.createElement('i');
      i.className = 'bi bi-' + MAP[m[1]];
      i.setAttribute('aria-hidden', 'true');
      frag.appendChild(i);
      last = m.index + m[0].length;
    }
    frag.appendChild(document.createTextNode(text.slice(last)));
    textNode.parentNode.replaceChild(frag, textNode);
  }

  function walk(root) {
    if (!root || (root.nodeType === 1 && SKIP.has(root.tagName))) return;
    if (root.nodeType === 3) { if (root.parentNode && !SKIP.has(root.parentNode.tagName)) swap(root); return; }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => SKIP.has(n.parentNode.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(swap);
  }

  function start() {
    // load the icon font even if theme.css is not linked
    if (!document.querySelector('link[href*="bootstrap-icons"]') && !window.__biLoaded) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css';
      document.head.appendChild(l);
      window.__biLoaded = true;
    }
    walk(document.body);
    new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(walk)))
      .observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
