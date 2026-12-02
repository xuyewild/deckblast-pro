(function () {
  "use strict";
  const { presets, slideTypes, createSlide } = window.DECKBLAST_PRESETS;
  const { themes } = window.DECKBLAST_THEMES;
  const { buildHtml, normalizeDeck, escapeHtml: e } = window.DECKBLAST_ENGINE;
  const find = (id) => document.getElementById(id);
  const preview = find("preview");
  const editor = find("editor");
  const presetPicker = find("preset");
  const list = find("slide-list");
  const themePicker = find("themes");
  const query = new URLSearchParams(location.search);
  const demo = query.get("demo") === "1" || location.hostname.endsWith("github.io");
  const sales = location.protocol.startsWith("http") ? new URL("index.html#pricing", location.href).href : "";
  const storeKey = "deckblast-pro-v1:" + (demo ? "trial" : "studio");
  const labels = Object.fromEntries(slideTypes);
  const askedTheme = themes.find(({ id }) => id === query.get("theme"));
  const askedPreset = presets.find(({ id }) => id === (query.get("preset") || askedTheme?.preset));
  let deck = normalizeDeck({ ...(askedPreset ?? presets.find(({ id }) => id === "launch")), ...(askedTheme ? { theme: askedTheme.id } : {}) });
  let active = 0;
  let ready = false;
  let editTimer = 0;
  let toastTimer = 0;
  let revision = 0;
  const saved = find("saved");

  try {
    const value = localStorage.getItem(storeKey);
    if (value && !askedPreset && !askedTheme) {
      const restored = JSON.parse(value);
      deck = normalizeDeck(restored.deck);
      active = Math.max(0, Math.min(deck.slides.length - 1, Math.floor(Number(restored.active) || 0)));
    }
  } catch { /* The editor still works if storage is restricted. */ }
  function saveDraft() {
    try {
      localStorage.setItem(storeKey, JSON.stringify({ deck: normalizeDeck(deck), active }));
      saved.removeAttribute("data-error");
      saved.textContent = "已自动保存";
    } catch {
      saved.setAttribute("data-error", "");
      saved.textContent = "草稿未保存，请导出 JSON";
    }
  }
  function notice(message) {
    const toast = find("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3800);
  }
  function previewUpdate() {
    if (ready) preview.contentWindow.postMessage({ type: "deckblast-update", deck: normalizeDeck(deck), index: active }, "*");
  }
  function commit(delayed = false) {
    clearTimeout(editTimer);
    if (delayed) {
      saved.textContent = "保存中…";
      editTimer = setTimeout(() => { saveDraft(); previewUpdate(); }, 190);
    } else {
      saveDraft();
      previewUpdate();
    }
  }
  function renderList() {
    find("page-count").textContent = deck.slides.length + " 页";
    list.innerHTML = deck.slides.map((slide, index) => '<li><button class="slide-row" data-index="' + index + '" aria-current="' +
      (index === active) + '"><span>' + String(index + 1).padStart(2, "0") + '</span><span><strong>' + e(slide.title || labels[slide.type]) +
      '</strong><small>' + e(labels[slide.type]) + '</small></span></button></li>').join("");
  }
  function field(key, label, value, options = {}) {
    const { lines, numeric, max = 200, index, cell } = options;
    const id = key + (index === undefined ? "" : "-" + index + "-" + (cell ?? "tag"));
    const attributes = 'id="field-' + id + '" data-key="' + key + '"' +
      (index === undefined ? "" : ' data-index="' + index + '"') + (cell === undefined ? "" : ' data-cell="' + cell + '"');
    return '<div class="field"><label for="field-' + id + '">' + e(label) + '</label>' +
      (lines ? '<textarea rows="' + lines + '" maxlength="' + max + '" ' + attributes + '>' + e(value) + '</textarea>' :
        '<input ' + (numeric ? 'type="number" step="any"' : 'maxlength="' + max + '"') + ' value="' + e(value) + '" ' + attributes + '>') + '</div>';
  }
  const collections = {
    metrics: { label: "核心指标", add: "添加指标", max: 6, empty: ["", 0, "", "", ""], fields: [["指标名称", 34], ["指标数字", 0], ["数字前缀", 6], ["数字后缀", 8], ["统计说明", 58]] },
    points: { label: "图表数据", add: "添加数据点", max: 12, empty: ["", 0], fields: [["横轴标签", 16], ["数值", 0]] },
    rows: { label: "对比项目", add: "添加对比行", max: 6, empty: ["", ""], fields: [["左侧内容", 89], ["右侧内容", 89]] },
    milestones: { label: "阶段与行动", add: "添加阶段", max: 5, empty: ["", "", ""], fields: [["时间", 19], ["阶段名称", 28], ["阶段目标", 76]] },
    tags: { label: "卖点标签", add: "添加标签", max: 6, empty: "", fields: [["标签", 22]] }
  };
  function collection(key, values) {
    const config = collections[key];
    return '<fieldset class="collection"><legend>' + config.label + '</legend>' + values.map((row, index) =>
      '<div class="row-editor"><div class="row-top"><span>' + (index + 1) + '</span><button type="button" class="small-action" data-remove="' + key +
      '" data-index="' + index + '" aria-label="删除第 ' + (index + 1) + ' 项">移除</button></div>' +
      config.fields.map(([label, max], cell) => field(key, label, key === "tags" ? row : row[cell],
        { index, cell: key === "tags" ? undefined : cell, max, numeric: max === 0 })).join("") + '</div>').join("") +
      '<button type="button" class="small-action" data-add="' + key + '"' + (values.length >= config.max ? " disabled" : "") + '>＋ ' + config.add + '</button></fieldset>';
  }
  function uploader(key, label, src) {
    return '<div class="field"><label for="file-' + key + '">' + label + '</label><div class="image-tools"><input id="file-' + key +
      '" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" data-image="' + key + '">' +
      (src ? '<img src="' + e(src) + '" alt="已上传图片"><button type="button" class="small-action" data-clear="' + key + '">移除图片</button>' : '') + '</div></div>';
  }
  function renderInspector() {
    const slide = deck.slides[active];
    find("slide-kicker").textContent = "第 " + (active + 1) + " 页";
    find("slide-heading").textContent = labels[slide.type];
    find("live-label").textContent = labels[slide.type];
    find("position").textContent = String(active + 1).padStart(2, "0") + " / " + String(deck.slides.length).padStart(2, "0");
    find("up").disabled = find("prev").disabled = active === 0;
    find("down").disabled = find("next").disabled = active === deck.slides.length - 1;
    find("remove").disabled = deck.slides.length === 1;
    find("add").disabled = deck.slides.length >= 30;
    let fields = field("title", "标题", slide.title, { lines: 2, max: 100 }) +
      field("subtitle", "副标题", slide.subtitle, { lines: 2, max: 145 });
    switch (slide.type) {
      case "cover": fields += field("signal", "开场短标", slide.signal, { max: 72 }) + uploader("image", "开场配图", slide.image); break;
      case "kpis": fields += collection("metrics", slide.metrics); break;
      case "chart": fields += '<div class="field"><label for="field-chartType">图表类型</label><select id="field-chartType" data-key="chartType">' +
        '<option value="bar">柱状图</option><option value="line"' + (slide.chartType === "line" ? " selected" : "") + '>折线图</option></select></div>' +
        field("unit", "图表单位", slide.unit, { max: 18 }) + collection("points", slide.points) + field("insight", "趋势亮点", slide.insight, { max: 38 }) +
        field("detail", "趋势说明", slide.detail, { lines: 2, max: 140 }); break;
      case "compare": fields += field("leftTitle", "左栏标题", slide.leftTitle, { max: 36 }) + field("rightTitle", "右栏标题", slide.rightTitle, { max: 36 }) +
        collection("rows", slide.rows); break;
      case "timeline": fields += collection("milestones", slide.milestones); break;
      case "showcase": fields += uploader("image", "展示配图", slide.image) + field("imageAlt", "图片说明", slide.imageAlt, { max: 100 }) + collection("tags", slide.tags); break;
      case "cta": fields += field("contact", "联系方式", slide.contact, { max: 130 }) + uploader("qrImage", "合作二维码", slide.qrImage) +
        field("qrLabel", "二维码或微信号说明", slide.qrLabel, { max: 35 }); break;
    }
    editor.innerHTML = fields + field("notes", "演讲备注", slide.notes, { lines: 3, max: 2000 });
  }
  function renderThemes() {
    const selected = themes.find(({ id }) => id === deck.theme);
    find("theme-detail").textContent = selected.label;
    themePicker.innerHTML = themes.map(({ id, name, label }) => '<button class="theme" data-theme="' + id + '" aria-label="' + label + '" aria-pressed="' +
      (id === selected.id) + '"><span class="swatch ' + id + '"></span>' + name + '</button>').join("");
  }
  function selectSlide(index) {
    const next = Math.min(deck.slides.length - 1, Math.max(index, 0));
    if (next === active) return;
    active = next;
    renderList();
    renderInspector();
    editor.scrollTop = 0;
    commit();
  }
  function refresh() {
    find("brand").value = deck.brand;
    renderList();
    renderInspector();
    renderThemes();
    editor.scrollTop = 0;
    commit();
  }
  function replace(data) {
    revision += 1;
    deck = normalizeDeck(data);
    active = 0;
    refresh();
  }
  function move(offset) {
    const next = active + offset;
    if (next < 0 || next >= deck.slides.length) return;
    [deck.slides[active], deck.slides[next]] = [deck.slides[next], deck.slides[active]];
    active = next;
    refresh();
  }
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15_000);
  }
  function openDeck(print) {
    const tab = window.open("", "_blank");
    if (!tab) { notice("浏览器拦截了新窗口，请允许弹出窗口后重试。"); return; }
    tab.opener = null;
    tab.document.open();
    tab.document.write(buildHtml(deck, { demo, sales, print, start: print ? 0 : active }));
    tab.document.close();
  }
  async function compress(file, qr) {
    if (!file || !/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type) || file.size > 32_000_000) throw new Error("请选择 32 MB 内的 PNG、JPEG、WebP、GIF 或 AVIF 图片。");
    const bitmap = await createImageBitmap(file);
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const max = qr ? 720 : 1800;
      let scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
      let output = "";
      for (let pass = 0; pass < 8; pass += 1) {
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        output = canvas.toDataURL("image/webp", qr ? .94 : .84);
        if (output.length < 135_000) break;
        scale *= .78;
      }
      return output;
    } finally { bitmap.close(); }
  }

  presetPicker.innerHTML = presets.map(({ id, name }) => '<option value="' + id + '">' + name + '</option>').join("");
  presetPicker.value = (askedPreset || presets.find(({ theme }) => theme === deck.theme) || presets[2]).id;
  const showPreset = () => { find("preset-hint").textContent = presets.find(({ id }) => id === presetPicker.value).description; };
  presetPicker.addEventListener("change", showPreset);
  showPreset();
  const newType = find("new-type");
  newType.innerHTML = slideTypes.map(([id, label]) => '<option value="' + id + '">' + label + '</option>').join("");
  find("demo-chip").hidden = !demo;
  find("apply-preset").addEventListener("click", () => {
    replace(presets.find(({ id }) => id === presetPicker.value));
    notice("已套用当前场景的 7 页样稿。");
  });
  find("brand").addEventListener("input", (event) => { deck.brand = event.target.value; commit(true); });
  find("prev").addEventListener("click", () => selectSlide(active - 1));
  find("next").addEventListener("click", () => selectSlide(active + 1));
  find("up").addEventListener("click", () => move(-1));
  find("down").addEventListener("click", () => move(1));
  find("remove").addEventListener("click", () => {
    if (deck.slides.length <= 1) return;
    deck.slides.splice(active, 1);
    active = Math.min(active, deck.slides.length - 1);
    refresh();
  });
  find("add").addEventListener("click", () => {
    if (deck.slides.length >= 30) return;
    deck.slides.splice(active + 1, 0, createSlide(newType.value));
    active += 1;
    refresh();
  });
  themePicker.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-theme]");
    if (!target) return;
    deck.theme = target.dataset.theme;
    renderThemes();
    themePicker.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    commit();
  });
  list.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-index]");
    if (target) selectSlide(Number(target.dataset.index));
  });
  editor.addEventListener("submit", (event) => event.preventDefault());
  editor.addEventListener("input", (event) => {
    const { key, index, cell } = event.target.dataset;
    if (!key) return;
    const slide = deck.slides[active];
    const value = event.target.type === "number" ? event.target.valueAsNumber : event.target.value;
    if (index === undefined) slide[key] = value;
    else if (cell === undefined) slide[key][Number(index)] = value;
    else slide[key][Number(index)][Number(cell)] = value;
    if (key === "title") renderList();
    commit(true);
  });
  editor.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const slide = deck.slides[active];
    const { add, remove, clear, index } = button.dataset;
    if (add) slide[add].push(Array.isArray(collections[add].empty) ? [...collections[add].empty] : collections[add].empty);
    if (remove) slide[remove].splice(Number(index), 1);
    if (clear) slide[clear] = "";
    renderInspector();
    commit();
  });
  editor.addEventListener("change", async (event) => {
    const key = event.target.dataset.image;
    const file = event.target.files?.[0];
    if (!key || !file) return;
    const slide = deck.slides[active];
    const input = event.target;
    const started = revision;
    try {
      const output = await compress(file, key === "qrImage");
      if (started !== revision || !deck.slides.includes(slide) || input.files[0] !== file) return;
      slide[key] = output;
      if (deck.slides[active] === slide) renderInspector();
      commit();
      notice("配图已压缩并嵌入演示。");
    } catch (error) { notice(error.message || "无法读取该图片。"); }
  });
  find("json-file").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > 100_000_000) throw new Error("JSON 文件过大。");
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data?.slides) || !data.slides.length || !data.slides.some((slide) => slideTypes.some(([id]) => id === slide?.type))) {
        throw new Error("JSON 缺少有效的 DeckBlast 幻灯片。");
      }
      replace(data);
      notice("已导入草稿。");
    } catch (error) { notice(error.message || "无法导入 JSON。"); }
  });
  find("import").addEventListener("click", () => find("json-file").click());
  find("save").addEventListener("click", () => download("deckblast-project.json", JSON.stringify(normalizeDeck(deck), null, 2), "application/json"));
  find("export").addEventListener("click", () => {
    download("deck.html", buildHtml(deck, { demo, sales }), "text/html;charset=utf-8");
    notice("已导出独立演示 deck.html");
  });
  find("pdf").addEventListener("click", () => openDeck(true));
  find("play").addEventListener("click", () => openDeck(false));
  addEventListener("pagehide", saveDraft);
  addEventListener("message", (event) => {
    if (event.source !== preview.contentWindow) return;
    if (event.data?.type === "deckblast-ready") {
      ready = true;
      previewUpdate();
    } else if (event.data?.type === "deckblast-slide" && Number.isInteger(event.data.index)) {
      active = Math.min(deck.slides.length - 1, Math.max(0, event.data.index));
      renderList();
      renderInspector();
      editor.scrollTop = 0;
      saveDraft();
    }
  });
  refresh();
  preview.srcdoc = buildHtml(deck, { demo, sales, embedded: true, start: active });
})();
