(() => {
  "use strict";
  const catalog = document.querySelector(".catalog");
  const pages = Array.from(catalog.querySelectorAll(".sheet"));
  const choices = Array.from(catalog.querySelectorAll(".choice"));
  const switcher = document.createElement("label");
  switcher.className = "switcher";
  const badge = document.createElement("img");
  badge.alt = "";
  badge.width = badge.height = 32;
  const picker = document.createElement("select");
  for (const page of pages) {
    picker.add(new Option(page.querySelector("h2").textContent, page.id));
  }
  switcher.append(badge, picker);
  catalog.prepend(switcher);
  const langBar = document.querySelector(".language");
  const languageButtons = Array.from(langBar.querySelectorAll("[data-lang]"));
  const preview = pages.map(page => page.querySelector(".art img"));
  const feedback = document.getElementById("feedback");
  const mail = document.getElementById("mail");
  const mailbox = mail.getAttribute("href");
  const english = preview.map(img => img.alt);
  const byKey = key => pages.findIndex(page => page.id === key);
  let current = 0;
  let lang = "en";

  function setLanguage() {
    const ask = new URL(location.href).searchParams.get("lang");
    lang = (ask === "zh" || (!ask && navigator.language.toLowerCase().startsWith("zh"))) ? "zh-CN" : "en";
    document.documentElement.lang = lang;
    picker.setAttribute("aria-label", lang === "zh-CN" ? "选择要测试的应用" : "Choose an app to test");
    for (const button of languageButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    }
    preview.forEach((img, i) => {
      img.alt = lang === "zh-CN" ? img.dataset.altZh : english[i];
    });
  }

  function choose(key, focusTitle) {
    const index = byKey(key);
    current = index < 0 ? 0 : index;
    pages.forEach((page, i) => {
      page.hidden = i !== current;
      if (i === current) choices[i].setAttribute("aria-current", "true");
      else choices[i].removeAttribute("aria-current");
    });
    const active = choices[current];
    const heading = pages[current].querySelector("h2");
    picker.value = pages[current].id;
    badge.src = active.querySelector("img").src;
    if (focusTitle) {
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    }
    document.title = heading.textContent + (lang === "zh-CN" ? " · 安卓封闭测试" : " · Android closed test") + " · Arcane Pocket Games";
    mail.href = mailbox + "?subject=" + encodeURIComponent(heading.textContent + " · Android test");
  }

  function sync() {
    setLanguage();
    const key = location.hash.slice(1);
    choose(key === "feedback" ? pages[current].id : key, false);
    if (key === "feedback") feedback.open = true;
  }

  function activate(key, focusTitle) {
    if (location.hash !== "#" + key) history.pushState(null, "", "#" + key);
    choose(key, focusTitle);
  }

  picker.addEventListener("change", () => activate(picker.value, false));
  for (const a of choices) {
    a.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      activate(a.dataset.key, event.detail === 0);
    });
  }
  for (const button of languageButtons) {
    button.addEventListener("click", () => {
      const url = new URL(location.href);
      url.searchParams.set("lang", button.dataset.lang === "en" ? "en" : "zh");
      history.replaceState(null, "", url);
      sync();
    });
  }
  for (const a of catalog.querySelectorAll(".feedback")) {
    a.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      feedback.open = true;
      feedback.querySelector("summary").focus({preventScroll: true});
      feedback.scrollIntoView({block: "center"});
    });
  }
  langBar.hidden = false;
  window.addEventListener("popstate", sync);
  window.addEventListener("hashchange", sync);
  catalog.classList.add("ready");
  sync();
})();
