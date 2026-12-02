(function () {
  "use strict";
  const { themes, paintBackground } = window.DECKBLAST_THEMES;
  const stage = document.getElementById("hero-preview");
  const openDemo = document.getElementById("open-demo");
  const tabs = document.getElementById("theme-tabs");
  tabs.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-theme]");
    const theme = themes.find(({ id }) => id === button?.dataset.theme);
    if (!theme || button.getAttribute("aria-pressed") === "true") return;
    const path = "demos/" + theme.id + ".html";
    stage.src = path + "#preview";
    stage.title = "可操作的 " + theme.name + " 动态封面试映";
    openDemo.href = path;
    for (const tab of tabs.children) tab.setAttribute("aria-pressed", String(tab === button));
  });
  for (const canvas of document.querySelectorAll("[data-paint]")) {
    const context = canvas.getContext("2d");
    if (context) paintBackground(context, canvas.dataset.paint, .9, true);
  }
  document.getElementById("pricing").addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (link?.getAttribute("href").startsWith("[[")) {
      event.preventDefault();
      document.getElementById("sales-status").hidden = false;
    }
  });
})();
