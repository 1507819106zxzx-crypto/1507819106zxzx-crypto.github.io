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
  const jump = document.createElement("button");
  jump.type = "button";
  jump.className = "jump";
  const mobileBar = document.createElement("div");
  mobileBar.className = "mobile-bar";
  mobileBar.append(switcher, jump);
  catalog.prepend(mobileBar);
  const langBar = document.querySelector(".language");
  const languageButtons = Array.from(langBar.querySelectorAll("[data-lang]"));
  const preview = Array.from(catalog.querySelectorAll(".sheet .art a > img"));
  const localizedNames = pages.flatMap((page, index) => {
    const heading = page.querySelector("h2[data-title-zh]");
    const short = choices[index].querySelector("[data-short-zh]");
    return heading && short ? [{heading, short, option:picker.options[index],
      title:heading.textContent, label:short.textContent}] : [];
  });
  const feedback = document.getElementById("feedback");
  const mail = document.getElementById("mail");
  const mailbox = mail.getAttribute("href");
  const english = preview.map(img => img.alt);
  const byKey = key => pages.findIndex(page => page.id === key);
  let current = 0;
  let lang = "en";
  const locale = {en:"en", zh:"zh-CN", ja:"ja", ru:"ru"};
  const ui = {
    en: {
      choose:"Choose an app to test", language:"Language", apps:"Apps", title:"Android closed test", join:"Join steps",
      qr:"QR code", dismiss:"Close", scan:"Scan with your phone to open this task. To join the test, complete step 2 in Google Play.",
      enlarge:"Open full screenshot", listen:"Try the mix", stop:"Stop audio", loading:"Cancel loading",
      cross:"Crossfader, Solar Drift to Night Bloom", mid:"Centre", watch:"Watch gameplay · 19 s", close:"Close video",
      video:"Pine Drive 101 to the bridge by pickup. In-game music and effects.",
      unavailable:"Preview unavailable. You can still join through Google Play.",
      body:"App version\nAndroid version and device\nWhat I tried\nWhat happened"
    },
    "zh-CN": {
      choose:"选择要测试的应用", language:"页面语言", apps:"应用", title:"安卓封闭测试", join:"报名步骤",
      qr:"二维码", dismiss:"关闭", scan:"用手机扫码打开这个任务。请在第 2 步前往 Google Play 确认报名。",
      enlarge:"查看完整截图", listen:"试听混音", stop:"停止试听", loading:"取消加载",
      cross:"混音推杆，从 Solar Drift 到 Night Bloom", mid:"居中", watch:"看 19 秒游戏录屏", close:"关闭视频",
      video:"从松岭路 101 号开皮卡过桥。含游戏音乐及音效。",
      unavailable:"暂时无法播放，仍可通过 Google Play 报名。",
      body:"应用版本\n安卓版本和机型\n我尝试的操作\n实际结果"
    },
    ja: {
      choose:"テストするアプリを選択", language:"ページの言語", apps:"アプリ", title:"Android クローズドテスト", join:"参加手順",
      qr:"QRコード", dismiss:"閉じる", scan:"スマートフォンで読み取ると、この手順が開きます。テストに参加するには、手順 2 で Google Play の登録を完了してください。",
      enlarge:"スクリーンショットを拡大", listen:"ミックスを試聴", stop:"試聴を停止", loading:"読み込みを中止",
      cross:"クロスフェーダー、Solar Drift から Night Bloom", mid:"中央", watch:"プレイ映像を見る（19秒）", close:"動画を閉じる",
      video:"松嶺通り 101 番地で拠点を作り、車で橋を渡ります。ゲームの音楽と効果音が流れます。",
      unavailable:"プレビューを再生できません。Google Play からご参加いただけます。",
      body:"アプリのバージョン\nAndroid バージョンと端末名\n試した操作\n結果"
    },
    ru: {
      choose:"Выберите приложение для теста", language:"Язык страницы", apps:"Приложения", title:"Закрытый тест Android", join:"Как войти",
      qr:"QR-код", dismiss:"Закрыть", scan:"Отсканируйте код телефоном, чтобы открыть задание. Для участия подтвердите запись в Google Play на шаге 2.",
      enlarge:"Открыть снимок экрана", listen:"Послушать микс", stop:"Остановить", loading:"Отменить загрузку",
      cross:"Кроссфейдер от Solar Drift до Night Bloom", mid:"По центру", watch:"Смотреть игру · 19 с", close:"Закрыть видео",
      video:"На пикапе от дома 101 на Сосновой улице через мост. Музыка и звуки игры.",
      unavailable:"Превью недоступно. Записаться на тест можно в Google Play.",
      body:"Версия приложения\nВерсия Android и модель устройства\nЧто я попробовал(а)\nРезультат"
    }
  };
  const mixer = document.querySelector(".mix");
  const listen = document.getElementById("listen");
  const audioMessage = document.getElementById("audio-message");
  const fader = document.getElementById("crossfader");
  const movie = document.getElementById("gameplay");
  const poster = movie.previousElementSibling;
  const watch = document.getElementById("watch");
  const videoMessage = document.getElementById("video-message");
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let audioBuffer, session = null;

  function mixState(state) {
    listen.querySelector("span").textContent = ui[lang][state];
    listen.classList.toggle("active", state !== "listen");
  }

  function adjustFader() {
    const value = Number(fader.value);
    const angle = value * Math.PI / 200;
    const a = value === 100 ? 0 : Math.cos(angle);
    const b = Math.sin(angle);
    mixer.style.setProperty("--gain-a", (a * 100) + "%");
    mixer.style.setProperty("--gain-b", (b * 100) + "%");
    fader.setAttribute("aria-valuetext", value === 50 ? ui[lang].mid :
      (value < 50 ? "A · Solar Drift " : "B · Night Bloom ") + Math.abs(2 * value - 100) + "%");
    if (session && session.gains) {
      [a, b].forEach((level, i) => {
        const gain = session.gains[i].gain;
        if (session.running) gain.setTargetAtTime(level, session.ctx.currentTime, 0.018);
        else gain.value = level;
      });
    }
  }

  function stopSound() {
    const old = session;
    session = null;
    if (old) {
      old.controller.abort();
      if (old.timer) clearTimeout(old.timer);
      if (old.source) {
        old.source.onended = null;
        if (old.running) old.source.stop();
        old.source.disconnect();
      }
      if (old.ctx) old.ctx.close().catch(() => {});
    }
    mixState("listen");
  }

  // One mono stem per channel, aligned to the same downbeat. No microphone input.
  async function playMix() {
    if (session) return stopSound();
    const s = {controller:new AbortController()};
    session = s;
    audioMessage.textContent = "";
    mixState("loading");
    const fail = () => {
      if (s !== session) return;
      stopSound();
      audioMessage.textContent = ui[lang].unavailable;
    };
    s.timer = setTimeout(fail, 15000);
    try {
      const ctx = s.ctx = new AudioEngine();
      await ctx.resume();
      if (s !== session) return;
      if (!audioBuffer) {
        const response = await fetch("media/aftermix.wav", {signal:s.controller.signal});
        if (!response.ok) throw Error("audio");
        const data = await response.arrayBuffer();
        if (s !== session) return;
        const clip = await ctx.decodeAudioData(data);
        if (s !== session) return;
        if (clip.numberOfChannels !== 2) throw Error("stems");
        audioBuffer = clip;
      }
      const source = s.source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.loop = true;
      const split = ctx.createChannelSplitter(2);
      const master = ctx.createGain();
      source.connect(split);
      s.gains = [ctx.createGain(), ctx.createGain()];
      s.gains.forEach((gain, i) => {
        split.connect(gain, i);
        gain.connect(master);
      });
      master.connect(ctx.destination);
      adjustFader();
      const start = ctx.currentTime + 0.025, end = start + audioBuffer.duration * 3;
      master.gain.setValueAtTime(0, start);
      master.gain.linearRampToValueAtTime(0.78, start + 0.035);
      master.gain.setValueAtTime(0.78, end - 0.18);
      master.gain.linearRampToValueAtTime(0, end);
      source.onended = () => { if (session === s) stopSound(); };
      source.start(start);
      s.running = true;
      source.stop(end);
      clearTimeout(s.timer);
      mixState("stop");
    } catch { fail(); }
  }

  function showFilm(show) {
    poster.hidden = show;
    movie.hidden = !show;
    watch.setAttribute("aria-expanded", String(show));
    watch.classList.toggle("active", show);
    watch.querySelector("span").textContent = show ? ui[lang].close : ui[lang].watch;
    if (show) {
      videoMessage.textContent = "";
      movie.src = "media/deadshore-" + lang.split("-")[0] + ".mp4?v=141";
      movie.play().catch(() => {}); // Native controls remain available if playback needs another tap.
    } else if (movie.hasAttribute("src")) {
      movie.pause();
      movie.removeAttribute("src");
      movie.load();
    }
  }

  function resetMedia() {
    stopSound();
    showFilm(false);
    audioMessage.textContent = videoMessage.textContent = "";
  }

  fader.addEventListener("input", adjustFader);
  listen.addEventListener("click", playMix);
  watch.addEventListener("click", () => showFilm(movie.hidden));
  movie.addEventListener("error", () => {
    if (!movie.hasAttribute("src") || !movie.error) return;
    showFilm(false);
    videoMessage.textContent = ui[lang].unavailable;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopSound();
      if (!movie.hidden) movie.pause();
    }
  });
  window.addEventListener("pagehide", resetMedia);

  // Leave all four captions readable if the guide loads without scripting.
  const stages = document.querySelector(".isle-tabs");
  const stageButtons = Array.from(stages.querySelectorAll("button"));
  function showStage(currentStep) {
    stageButtons.forEach((button, index) => {
      const selected = index === currentStep;
      const figure = document.getElementById(button.getAttribute("aria-controls"));
      figure.setAttribute("aria-hidden", String(!selected));
      figure.inert = !selected;
      button.setAttribute("aria-pressed", String(selected));
    });
  }
  stageButtons.forEach((button, index) => {
    button.addEventListener("click", () => showStage(index));
    button.addEventListener("keydown", event => {
      const count = stageButtons.length;
      let next;
      switch (event.key) {
        case "ArrowLeft": next = (index + count - 1) % count; break;
        case "ArrowRight": next = (index + 1) % count; break;
        case "Home": next = 0; break;
        case "End": next = count - 1; break;
        default: return;
      }
      event.preventDefault();
      stageButtons[next].focus();
      showStage(next);
    });
  });
  showStage(0);
  stages.hidden = false;

  function setLanguage() {
    const ask = new URL(location.href).searchParams.get("lang");
    const key = (ask || navigator.language || "en").toLowerCase().split("-")[0];
    const next = Object.prototype.hasOwnProperty.call(locale, key) ? locale[key] : "en";
    if (lang !== next) resetMedia();
    lang = next;
    document.documentElement.lang = lang;
    for (const {heading, short, option, title, label} of localizedNames) {
      heading.textContent = lang === "zh-CN" ? heading.dataset.titleZh : title;
      short.textContent = lang === "zh-CN" ? short.dataset.shortZh : label;
      option.textContent = short.textContent;
    }
    langBar.setAttribute("aria-label", ui[lang].language);
    picker.setAttribute("aria-label", ui[lang].choose);
    jump.textContent = ui[lang].join;
    document.querySelector(".choices").setAttribute("aria-label", ui[lang].apps);
    fader.setAttribute("aria-label", ui[lang].cross);
    movie.setAttribute("aria-label", document.getElementById("name-deadshore").textContent + " · " + ui[lang].video);
    const code = lang.split("-")[0];
    const still = "media/deadshore-preview" + (code === "en" ? "" : "-" + code) + ".png?v=141";
    if (poster.getAttribute("href") !== still) {
      poster.href = still;
      poster.querySelector("img").src = "media/deadshore-" + code + ".webp?v=141";
    }
    document.getElementById("prologue").href = "./lantern/?lang=" + code;
    if (!session) mixState("listen");
    if (movie.hidden) showFilm(false);
    adjustFader();
    for (const button of languageButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    }
    preview.forEach((img, i) => {
      img.alt = lang === "en" ? english[i] : img.getAttribute("data-alt-" + lang.split("-")[0]);
      img.closest("a").setAttribute("aria-label", ui[lang].enlarge + " · " + img.alt);
    });
  }

  const qr = document.getElementById("test-qr");
  const qrButton = qr && typeof qr.showModal === "function"
    ? document.getElementById("qr-trigger").content.firstElementChild.cloneNode(true)
    : null;
  if (qrButton) {
    qrButton.addEventListener("click", () => {
      resetMedia();
      const app = pages[current];
      const code = lang.split("-")[0];
      const image = qr.querySelector("#qr-image");
      // Only the public app slug and selected language belong in a handoff link.
      qr.querySelector("#qr-name").textContent = app.querySelector("h2").textContent;
      qr.querySelector("#qr-how").textContent = ui[lang].scan;
      qr.querySelector("button").setAttribute("aria-label", ui[lang].dismiss);
      qr.querySelector("#qr-url").textContent =
        "https://1507819106zxzx-crypto.github.io/android-testing/?lang=" + code + "#" + app.id;
      image.hidden = true;
      image.onload = () => { image.hidden = false; };
      image.onerror = () => { image.hidden = true; };
      image.src = "media/qr/" + app.id + "-" + code + ".png";
      qr.showModal();
    });
  }

  function choose(key, focusTitle) {
    const index = byKey(key);
    const next = index < 0 ? 0 : index;
    if (next !== current) resetMedia();
    current = next;
    jump.setAttribute("aria-controls", pages[current].id);
    pages.forEach((page, i) => {
      page.hidden = i !== current;
      if (i === current) choices[i].setAttribute("aria-current", "true");
      else choices[i].removeAttribute("aria-current");
    });
    const active = choices[current];
    const heading = pages[current].querySelector("h2");
    if (qrButton) {
      if (qr.open) qr.close();
      qrButton.querySelector("span").textContent = ui[lang].qr;
      qrButton.setAttribute("aria-label", ui[lang].qr + " · " + heading.textContent);
      const meta = pages[current].querySelector(".meta");
      if (qrButton.parentNode !== meta) meta.append(qrButton);
    }
    picker.value = pages[current].id;
    badge.src = active.querySelector("img").src;
    if (focusTitle) {
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    }
    document.title = heading.textContent + " · " + ui[lang].title + " · Arcane Pocket Games";
    const question = pages[current].querySelector('h3 span[lang="' + lang + '"]').textContent;
    mail.href = mailbox + "?subject=" + encodeURIComponent(heading.textContent + " · " + ui[lang].title) +
      "&body=" + encodeURIComponent([question, "", ...ui[lang].body.split("\n")].join("\r\n"));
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

  jump.addEventListener("click", () => {
    const page = pages[current];
    resetMedia();
    const title = page.querySelector("h2");
    title.tabIndex = -1;
    title.focus({preventScroll:true});
    page.querySelector(".guide").scrollIntoView({block:"start"});
  });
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
      url.searchParams.set("lang", button.dataset.lang.split("-")[0]);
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
  if (AudioEngine && window.AbortController && window.fetch) mixer.hidden = false;
  if (movie.canPlayType("video/mp4")) watch.closest(".film").hidden = false;
  window.addEventListener("popstate", sync);
  window.addEventListener("hashchange", sync);
  catalog.classList.add("ready");
  sync();
})();
