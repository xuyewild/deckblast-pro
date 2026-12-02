(function (root) {
  "use strict";
  const presetApi = root ? root.DECKBLAST_PRESETS : require("./presets.js");
  const themeApi = root ? root.DECKBLAST_THEMES : require("./themes.js");
  const themeIds = themeApi.themes.map((theme) => theme.id);
  const types = presetApi.slideTypes.map(([id]) => id);

  function escapeHtml(value) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);
  }

  function safeJsonForScript(value) {
    return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (character) => "\\u" + character.charCodeAt(0).toString(16).padStart(4, "0"));
  }

  function normalizeDeck(input) {
    const data = input && typeof input === "object" ? input : {};
    const str = (value, max = 200) => typeof value === "string" ? value.slice(0, max) : "";
    const number = (value) => {
      const parsed = typeof value === "number" || typeof value === "string" ? Number(value) : 0;
      return Number.isFinite(parsed) ? Math.min(1e12, Math.max(-1e12, parsed)) : 0;
    };
    const image = (value) => typeof value === "string" && value.length <= 8_000_000 &&
      /^data:image\/(?:png|jpeg|webp|gif);base64,[\w+/]+={0,2}$/i.test(value) ? value : "";
    const rows = (value, max, map) => Array.isArray(value) ? value.slice(0, max).filter(Array.isArray).map(map) : [];
    const slides = Array.isArray(data.slides) ? data.slides.slice(0, 30) : [];
    return {
      version: 1,
      theme: themeIds.includes(data.theme) ? data.theme : themeIds[0],
      brand: str(data.brand, 72),
      slides: (slides.length ? slides : [presetApi.createSlide("cover")]).map((slide) => {
        const source = slide && typeof slide === "object" ? slide : {};
        const type = types.includes(source.type) ? source.type : "cover";
        const base = { type, title: str(source.title, 100), subtitle: str(source.subtitle, 145), notes: str(source.notes, 2000) };
        switch (type) {
          case "cover": return { ...base, signal: str(source.signal, 72), image: image(source.image) };
          case "kpis": return { ...base, metrics: rows(source.metrics, 6, (row) => [str(row[0], 34), number(row[1]), str(row[2], 6), str(row[3], 8), str(row[4], 58)]) };
          case "chart": return { ...base, chartType: source.chartType === "line" ? "line" : "bar", points: rows(source.points, 12, (row) => [str(row[0], 16), number(row[1])]), insight: str(source.insight, 38), detail: str(source.detail, 140), unit: str(source.unit, 18) };
          case "compare": return { ...base, leftTitle: str(source.leftTitle, 36), rightTitle: str(source.rightTitle, 36), rows: rows(source.rows, 6, (row) => [str(row[0], 89), str(row[1], 89)]) };
          case "timeline": return { ...base, milestones: rows(source.milestones, 5, (row) => [str(row[0], 19), str(row[1], 28), str(row[2], 76)]) };
          case "showcase": return { ...base, image: image(source.image), imageAlt: str(source.imageAlt, 100), tags: Array.isArray(source.tags) ? source.tags.slice(0, 6).map((tag) => str(tag, 22)) : [] };
          case "cta": return { ...base, contact: str(source.contact, 130), qrImage: image(source.qrImage), qrLabel: str(source.qrLabel, 35) };
          default: return base;
        }
      })
    };
  }

  function renderSlide(deck, index, printing = false, demo = false, sales = "") {
    const slide = deck.slides[index];
    const e = escapeHtml;
    const pad = (value) => String(value).padStart(2, "0");
    const format = (value) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 }).format(value);
    const delay = (item) => 'style="--order:' + item + '"';
    const cover = slide.type === "cover";
    const image = (src, alt, cssClass = "") => src ? '<img class="' + cssClass + '" src="' + e(src) + '" alt="' + e(alt) + '">' : "";
    const heading = '<header class="page-head"><h1>' + e(slide.title) + '</h1><p>' + e(slide.subtitle) + '</p></header>';
    let content = heading;
    if (cover) {
      content = '<span class="signal">' + e(slide.signal) + '</span><h1>' + e(slide.title) + '</h1><p>' + e(slide.subtitle) + '</p>' +
        (deck.slides.length > 1 ? '<button class="begin" data-action="next">开始放映 <b>→</b></button>' : "");
    } else if (slide.type === "kpis") {
      content += '<div class="metrics' + (slide.metrics.length > 4 ? ' many' : '') + '">' + slide.metrics.map(([label, value, prefix, suffix, detail], i) =>
        '<article class="metric panel entrance" ' + delay(i) + '><h2>' + e(label) + '</h2><strong><small>' + e(prefix) + '</small><span data-count="' + value +
        '">' + format(value) + '</span><small>' + e(suffix) + '</small></strong><p>' + e(detail) + '</p></article>').join("") + '</div>';
    } else if (slide.type === "chart") {
      const values = slide.points.map(([, value]) => value);
      const high = Math.max(0, ...values);
      const low = Math.min(0, ...values);
      const range = high - low || 1;
      const x = (i) => 92 + (i + .5) * 680 / Math.max(1, values.length);
      const y = (value) => 280 - ((value - low) / range) * 228;
      const grid = Array.from({ length: 5 }, (_, i) => {
        const value = low + range * i / 4;
        return '<path class="chart-grid" d="M86 ' + y(value) + 'H780"/><text x="79" y="' + (y(value) + 5) + '" text-anchor="end">' + format(value) + '</text>';
      }).join("");
      const points = slide.points.map(([name, value], i) => {
        const width = Math.min(80, 450 / values.length);
        const mark = slide.chartType === "line" ? '<circle class="chart-dot" cx="' + x(i) + '" cy="' + y(value) + '" r="6"/>' :
          '<rect class="chart-bar" x="' + (x(i) - width / 2) + '" y="' + Math.min(y(value), y(0)) + '" width="' + width + '" height="' + Math.abs(y(value) - y(0)) +
          '" rx="3" style="--wait:' + (i * 52) + 'ms;transform-origin:center ' + (value < 0 ? "top" : "bottom") + '"/>';
        return '<g style="--wait:' + (380 + i * 54) + 'ms">' + mark + '<text class="chart-value" x="' + x(i) + '" y="' + (y(value) + (value < 0 ? 21 : -11)) +
          '" text-anchor="middle">' + format(value) + '</text><text x="' + x(i) + '" y="321" text-anchor="middle">' + e(name) + '</text></g>';
      }).join("");
      const line = slide.chartType === "line" && values.length ?
        '<polyline class="chart-line" pathLength="1" points="' + values.map((value, i) => x(i) + "," + y(value)).join(" ") + '"/>' : "";
      content += '<div class="chart-layout"><div class="chart-box panel entrance"><svg viewBox="0 0 810 340" role="img" aria-label="' + e(slide.subtitle || "数据图表") +
        '"><text x="86" y="23">' + e(slide.unit) + '</text>' + grid + line + points + '</svg></div><aside class="insight panel entrance" ' + delay(2) +
        '><small>趋势亮点</small><h2>' + e(slide.insight) + '</h2><p>' + e(slide.detail) + '</p></aside></div>';
    } else if (slide.type === "compare") {
      content += '<div class="comparison' + (slide.rows.length > 4 ? ' compact' : '') + '"><h2>' + e(slide.leftTitle) + '</h2><h2>' + e(slide.rightTitle) + '</h2>' +
        slide.rows.map(([left, right], i) => '<p class="panel entrance" ' + delay(i) + '><b>−</b><span>' + e(left) + '</span></p>' +
          '<p class="panel entrance" ' + delay(i + 1) + '><b>↗</b><span>' + e(right) + '</span></p>').join("") + '</div>';
    } else if (slide.type === "timeline") {
      content += '<div class="timeline-grid" style="--items:' + Math.max(1, slide.milestones.length) + '">' + slide.milestones.map(([time, title, detail], i) =>
        '<article class="milestone panel entrance" ' + delay(i) + '><time>' + e(time) + '</time><h2>' + e(title) + '</h2><p>' + e(detail) + '</p></article>').join("") + '</div>';
    } else if (slide.type === "showcase") {
      const id = "showcase-" + index + (printing ? "-print" : "");
      const gallery = deck.theme === "gala-2026" ?
        [225, 525, 825].map((cx, i) => '<g transform="translate(' + cx + ' 178)"><circle r="96" fill="none" stroke="currentColor" stroke-opacity=".4"/><circle r="76" fill="url(#' + id +
          ')" stroke="currentColor"/><path d="M0-41 12-12 43-10 19 10 25 41 0 24-25 41-19 10-43-10-12-12Z" fill="currentColor"/><text y="132" fill="currentColor" font-family="monospace" font-size="15" text-anchor="middle">' +
          e(slide.tags[i] || "") + '</text></g>').join("") :
        '<g transform="translate(525 180) rotate(-14)" fill="none" stroke="currentColor">' + Array.from({ length: 25 }, (_, i) =>
          '<rect x="' + (-235 + i * 7) + '" y="' + (-111 + i * 2) + '" width="' + (470 - i * 14) + '" height="' + (222 - i * 4) + '" rx="' + (20 + i) + '" opacity="' + (.34 + i * .023) +
          '" transform="rotate(' + (i * 3.5) + ')"/>').join("") + '</g>';
      const art = '<svg viewBox="0 0 1050 365" role="img" aria-label="' + e(slide.imageAlt || slide.title) + '" style="color:var(--accent)"><defs><radialGradient id="' + id +
        '"><stop stop-color="currentColor" stop-opacity=".46"/><stop offset="1" stop-color="currentColor" stop-opacity=".02"/></radialGradient></defs><rect width="1050" height="365" fill="url(#' + id +
        ')"/><path d="M35 34h80m-80 0v61m980-61h-80m80 0v61M35 331h80m-80 0v-61m980 61h-80m80 0v-61" fill="none" stroke="currentColor" stroke-opacity=".55"/>' + gallery + '</svg>';
      content += '<figure class="visual entrance">' + (image(slide.image, slide.imageAlt || slide.title) || art) + '</figure><div class="tags">' +
        slide.tags.map((tag) => '<span>' + e(tag) + '</span>').join("") + '</div>';
    } else if (slide.type === "cta") {
      content = '<div><h1>' + e(slide.title) + '</h1><p class="subtitle">' + e(slide.subtitle) + '</p>' +
        (slide.contact ? '<button class="copy" data-action="copy">' + e(slide.contact) + '<small>复制</small></button>' : "") +
        '</div><aside class="qr panel">' + (image(slide.qrImage, slide.qrLabel) || '<span class="qr-placeholder">合作联系</span>') + '<p>' + e(slide.qrLabel) + '</p></aside>';
    }
    const themeLabel = {
      "apple-obsidian": "OBSIDIAN", "cyber-hud": "CYBER HUD", "cinema-bp": "CINEMA BP",
      "swiss-kinetic": "SWISS KINETIC", "gala-2026": "GALA 2026"
    }[deck.theme];
    const stamp = cover ? '<div class="stamp" aria-hidden="true">' + themeLabel + ' / KEYNOTE</div>' : "";
    const watermark = demo ? (sales && !printing ?
      '<a class="watermark" href="' + e(sales) + '" target="_blank" rel="noopener noreferrer">DeckBlast 试玩 · 查看完整版</a>' :
      '<span class="watermark">DeckBlast 试玩</span>') : "";
    return '<article class="artboard ' + deck.theme + (printing ? "" : " live") + '" data-slide-type="' + slide.type + '">' +
      '<div class="still" aria-hidden="true"></div>' + (printing ? "" : '<canvas aria-hidden="true" width="1440" height="810"></canvas>') +
      '<header class="mast"><span><i></i><span>' + e(deck.brand || "DeckBlast") + '</span></span><span>' + themeLabel + '</span></header>' +
      '<section class="page ' + slide.type + '">' + (cover ? image(slide.image, slide.title, "cover-image") : "") +
      (cover && !slide.image && deck.theme === "gala-2026" ? '<div class="stamp-year" aria-hidden="true"><span>20</span><span>26</span></div>' : "") +
      '<div class="content">' + content + '</div>' + stamp + '</section><span class="wipe" aria-hidden="true"></span>' +
      '<footer class="foot"><span>' + pad(index + 1) + ' / ' + pad(deck.slides.length) + '</span><span class="director-clock">' +
      (deck.theme === "cinema-bp" ? 'TC 00:00:00:00' : '') + '</span></footer>' + watermark + '</article>';
  }

  function runPresentation(initial, options) {
    let deck = normalizeDeck(initial);
    let active = Math.min(deck.slides.length - 1, Math.max(0, Math.floor(options.start || 0)));
    const compact = options.embedded || location.hash === "#preview";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const screen = document.querySelector(".screen");
    const mount = document.querySelector(".mount");
    const rail = document.querySelector(".rail");
    const previous = document.querySelector(".prev");
    const next = document.querySelector(".next");
    const notes = document.querySelector(".notes");
    const notesToggle = document.querySelector('[data-action="notes"]');
    const fullscreen = document.querySelector('[data-action="fullscreen"]');
    const status = document.querySelector(".toast");
    const noteText = notes.querySelector("p");
    const elapsed = notes.querySelector("time");
    const print = document.querySelector(".print-deck");
    let frame = 0;
    let start = performance.now();
    let toastTimer = 0;
    let clockTimer = 0;
    let wheelTime = 0;
    let dustTime = 0;
    let printReady = false;
    let touch;
    const formatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
    const digits = (value) => String(value).padStart(2, "0");
    function fit() {
      const scale = Math.min(screen.clientWidth / 1440, screen.clientHeight / 810);
      mount.style.width = (1440 * scale) + "px";
      mount.style.height = (810 * scale) + "px";
      const board = mount.firstElementChild;
      if (board) board.style.transform = "scale(" + scale + ")";
    }
    function announce(message) {
      status.textContent = message;
      status.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { status.hidden = true; }, 2200);
    }
    function updateTime() {
      const milliseconds = Math.max(0, performance.now() - start);
      const seconds = Math.floor(milliseconds / 1000);
      const time = digits(Math.floor(seconds / 3600)) + ":" + digits(Math.floor(seconds / 60) % 60) + ":" + digits(seconds % 60);
      elapsed.textContent = time;
      const director = mount.querySelector(".director-clock");
      if (director && deck.theme === "cinema-bp") director.textContent = "TC " + time + ":" + digits(Math.floor(milliseconds / (1000 / 24)) % 24);
    }
    function fitContent(board) {
      const content = board.querySelector(".content");
      const page = board.querySelector(".page");
      const computed = getComputedStyle(page);
      const available = page.clientHeight - parseFloat(computed.paddingTop) - parseFloat(computed.paddingBottom);
      const size = content.scrollHeight;
      if (size > available && available > 0) {
        const scale = available / size;
        content.style.zoom = scale;
      }
    }
    function render() {
      cancelAnimationFrame(frame);
      clearInterval(clockTimer);
      mount.innerHTML = renderSlide(deck, active, false, options.demo, options.sales);
      const board = mount.firstElementChild;
      fitContent(board);
      fit();
      previous.disabled = active === 0;
      next.disabled = active === deck.slides.length - 1;
      rail.innerHTML = deck.slides.map((slide, i) => '<button class="dot" data-index="' + i + '" aria-current="' + (active === i) + '" aria-label="' +
        escapeHtml((i + 1) + " · " + slide.title) + '"></button>').join("");
      noteText.textContent = deck.slides[active].notes || "本页暂无备注。";
      updateTime();
      if (!compact || deck.theme === "cinema-bp") clockTimer = setInterval(updateTime, deck.theme === "cinema-bp" ? 42 : 250);
      const context = mount.querySelector("canvas").getContext("2d");
      const counters = Array.from(mount.querySelectorAll("[data-count]"), (node) => ({ node, value: Number(node.dataset.count) }));
      const intro = performance.now();
      const cover = deck.slides[active].type === "cover";
      dustTime = -Infinity;
      if (context) paintBackground(context, deck.theme, 0, cover);
      if (reduced.matches || options.print) return;
      counters.forEach(({ node }) => { node.textContent = "0"; });
      function tick(now) {
        const age = now - intro;
        if (context && !document.hidden && now - dustTime > 32) {
          paintBackground(context, deck.theme, age / 1000, cover);
          dustTime = now;
        }
        if (age <= 1250) {
          const progress = Math.min(1, Math.max(0, (age - 110) / 1050));
          for (const { node, value } of counters) node.textContent = formatter.format(value * (1 - (1 - progress) ** 3));
        } else if (counters.length) {
          for (const { node, value } of counters.splice(0)) node.textContent = formatter.format(value);
        }
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    function go(index) {
      const bounded = Math.max(0, Math.min(deck.slides.length - 1, index));
      if (bounded === active) return;
      active = bounded;
      render();
      if (options.embedded) parent.postMessage({ type: "deckblast-slide", index: active }, "*");
    }
    function toggleNotes() {
      notes.hidden = !notes.hidden;
      notesToggle.setAttribute("aria-pressed", String(!notes.hidden));
      if (!notes.hidden) updateTime();
    }
    async function toggleFull() {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (screen.requestFullscreen) await document.documentElement.requestFullscreen();
        else announce("此浏览器不提供网页全屏，可使用浏览器菜单全屏。");
      } catch {
        announce("全屏未开启，可使用浏览器菜单全屏。");
      }
    }
    async function copyContact() {
      const contact = deck.slides[active].contact;
      if (!contact) return;
      try {
        if (!navigator.clipboard) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(contact);
        announce("联系方式已复制");
      } catch {
        const focused = document.activeElement;
        const field = document.createElement("textarea");
        field.value = contact;
        field.style.cssText = "position:fixed;left:0;bottom:0;opacity:0";
        document.body.append(field);
        field.select();
        let copied = false;
        try { copied = document.execCommand("copy"); } catch { /* Keep text visible in toast. */ }
        field.remove();
        focused?.focus();
        announce(copied ? "联系方式已复制" : contact);
      }
    }
    document.addEventListener("click", (event) => {
      const target = event.target.closest("button[data-action],button[data-index]");
      if (!target) return;
      if (target.dataset.index !== undefined) { go(Number(target.dataset.index)); return; }
      switch (target.dataset.action) {
        case "prev": go(active - 1); break;
        case "next": go(active + 1); break;
        case "notes": toggleNotes(); break;
        case "fullscreen": toggleFull(); break;
        case "copy": copyContact(); break;
        case "reset-time": start = performance.now(); updateTime(); break;
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.repeat || event.metaKey || event.altKey || event.ctrlKey || event.target.matches("input,textarea,select,[contenteditable]")) return;
      const key = event.key;
      if (key === " " && event.target.matches("button,a")) return;
      if (["ArrowRight", "PageDown", " "].includes(key)) { event.preventDefault(); go(active + 1); }
      if (["ArrowLeft", "PageUp"].includes(key)) { event.preventDefault(); go(active - 1); }
      if (key.toLowerCase() === "f" && !compact) toggleFull();
      if (key.toLowerCase() === "n" && !compact) toggleNotes();
    });
    screen.addEventListener("wheel", (event) => {
      const amount = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const now = performance.now();
      if (Math.abs(amount) < 15 || now - wheelTime < 590) return;
      wheelTime = now;
      go(active + Math.sign(amount));
    }, { passive: true });
    screen.addEventListener("touchstart", (event) => {
      if (event.touches.length === 1) touch = [event.touches[0].clientX, event.touches[0].clientY];
      else touch = null;
    }, { passive: true });
    screen.addEventListener("touchend", (event) => {
      if (!touch) return;
      const point = event.changedTouches[0];
      const delta = point.clientX - touch[0];
      if (Math.abs(delta) > 40 && Math.abs(delta) > Math.abs(point.clientY - touch[1]) * 1.4) go(active - Math.sign(delta));
      touch = null;
    }, { passive: true });
    screen.addEventListener("touchcancel", () => { touch = null; }, { passive: true });
    document.addEventListener("fullscreenchange", () => {
      fullscreen.setAttribute("aria-pressed", String(Boolean(document.fullscreenElement)));
      fullscreen.textContent = document.fullscreenElement ? "退出全屏" : "全屏 F";
      fit();
    });
    reduced.addEventListener("change", render);
    addEventListener("resize", fit);
    function preparePrint() {
      if (printReady) return;
      printReady = true;
      const canvas = document.createElement("canvas");
      canvas.width = 1440;
      canvas.height = 810;
      const ctx = canvas.getContext("2d");
      const stills = [false, true].map((cover) => {
        if (!ctx) return "";
        paintBackground(ctx, deck.theme, 0.65, cover);
        return canvas.toDataURL("image/png");
      });
      print.innerHTML = deck.slides.map((slide, i) => renderSlide(deck, i, true, options.demo, "")).join("");
      for (const board of print.children) {
        const url = stills[Number(board.dataset.slideType === "cover")];
        if (!url) continue;
        const visual = document.createElement("img");
        visual.src = url;
        visual.className = "print-visual";
        visual.alt = "";
        board.prepend(visual);
      }
      print.style.cssText = "display:block;position:absolute;visibility:hidden;pointer-events:none;inset:0 auto auto 0";
      for (const board of print.children) fitContent(board);
      print.removeAttribute("style");
    }
    if (!options.embedded) addEventListener("beforeprint", preparePrint);
    if (compact) {
      document.body.classList.add("embedded");
      document.querySelector(".tools").hidden = true;
    }
    if (options.embedded) {
      addEventListener("message", (event) => {
        if (event.source !== parent || event.data?.type !== "deckblast-update") return;
        deck = normalizeDeck(event.data.deck);
        active = Math.min(deck.slides.length - 1, Math.max(0, Math.floor(event.data.index || 0)));
        render();
      });
    }
    render();
    if (options.embedded) parent.postMessage({ type: "deckblast-ready" }, "*");
    if (options.print) {
      preparePrint();
      Promise.all(Array.from(print.querySelectorAll("img"), (image) => image.decode().catch(() => {}))).then(() => window.print());
    }
  }

  function buildHtml(input, settings = {}) {
    const deck = normalizeDeck(input);
    let sales = "";
    try {
      const url = new URL(settings.sales);
      if (["https:", "http:"].includes(url.protocol)) sales = url.href;
    } catch { /* Local exports need no destination. */ }
    const options = {
      sales, demo: Boolean(settings.demo), embedded: Boolean(settings.embedded),
      start: Number.isFinite(settings.start) ? settings.start : 0, print: Boolean(settings.print)
    };
    const source = [
      "const themeIds=" + safeJsonForScript(themeIds) + ";",
      "const types=" + safeJsonForScript(types) + ";",
      "const presetApi={createSlide:()=>({type:'cover',title:'开场封面'})};",
      escapeHtml, normalizeDeck, renderSlide, themeApi.paintBackground, runPresentation,
      "runPresentation(" + safeJsonForScript(deck) + "," + safeJsonForScript(options) + ");"
    ].join("\n");
    return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'">' +
      '<title>' + escapeHtml(deck.slides[0]?.title || "DeckBlast") + '</title><style>' + themeApi.css +
      '.embedded .rail{bottom:4px;padding:0 4px;max-width:72%;left:50%;transform:translateX(-50%)}.embedded .dot{width:18px;height:20px}.embedded .side{top:50%;min-width:27px;font-size:18px}.embedded .prev{left:4px}.embedded .next{right:4px}</style></head><body>' +
      '<main class="screen" aria-label="幻灯片放映"><div class="mount"></div></main>' +
      '<button class="control side prev" data-action="prev" aria-label="上一页">‹</button><button class="control side next" data-action="next" aria-label="下一页">›</button>' +
      '<nav class="rail" aria-label="选页"></nav><div class="tools"><button class="control" data-action="notes" aria-pressed="false">备注 N</button><button class="control" data-action="fullscreen" aria-pressed="false">全屏 F</button></div>' +
      '<aside class="notes" hidden><header><span>演讲者备注</span><time>00:00:00</time></header><p></p><button data-action="reset-time">重置计时</button></aside>' +
      '<div class="toast" role="status" hidden></div><div class="print-deck" aria-hidden="true"></div><script>"use strict";\n' + source + '\n</' + 'script></body></html>';
  }
  const api = { buildHtml, normalizeDeck, escapeHtml, safeJsonForScript, renderSlide };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.DECKBLAST_ENGINE = api;
})(typeof window === "undefined" ? null : window);
