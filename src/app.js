const main = document.querySelector("main");
let session, stopReading;
let recentOpeners = [];
try {
  const saved = JSON.parse(
    localStorage.getItem("atlas-recent-openers") || "[]",
  );
  if (Array.isArray(saved))
    recentOpeners = saved.filter((id) => typeof id === "string").slice(-15);
} catch {}
const rules =
  '<section id="rules"><h2>The rules of the spin</h2><div class="steps"><article><span aria-hidden="true">' +
  uiIcon("spin") +
  '</span><h3>Think sideways</h3><p>We give a country a spin. Name it from its outline for a full point.</p></article><article><span aria-hidden="true">◐</span><h3>Take another peek</h3><p>Miss once? Its continent pops up. Your next guess is worth half a point.</p></article><article><span aria-hidden="true">' +
  uiIcon("flag") +
  "</span><h3>Keep on rolling</h3><p>Two misses on one country end the run. See how far around the world you get.</p></article></div></section>";
function library() {
  main.innerHTML =
    '<div class="shelf"><section class="hero"><div class="hero-copy"><div class="label">Country guessing game</div><h1>Which Way,<br><em>World?</em></h1><p>A country piece takes a tumble. Can you recognise it upside down?</p><a class="primary" href="#play">Let’s play <span>' +
    uiIcon("play") +
    '</span></a></div><img src="assets/images/globe.png" alt="A wooden globe with chunky continents and a paper plane looping around it"></section><section class="hero flag-box"><div class="hero-copy"><div class="label">Flag assembly puzzle</div><h1>Flag <em>Fix-Up</em></h1><p>The country is right. Its flag is in pieces. Swap stripes and slide symbols back where they belong.</p><a class="primary" href="#flags">Fix a flag <span>' +
    uiIcon("flag") +
    '</span></a></div><div class="flag-art" role="img" aria-label="Wooden flag tiles showing France, Ghana and Japan"><div class="mini tile-fr"></div><div class="mini tile-jp"><i></i></div><div class="mini tile-gh"><i></i></div></div></section>' +
    wordsCard +
    numberCard +
    "</div>" +
    rules +
    flagRules +
    wordsRules +
    numberRules;
}
function distance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  rows[0] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  return rows[a.length][b.length];
}

const tiers = ["Explorer", "Challenger", "Expert", "Master"];
const scenes = ["IND", "ITA", "JPN", "MEX", "ISL", "HRV"];
const normalize = (value) =>
  value
    .normalize("NFD")
    .toLowerCase()
    .replace(/^the\s+/, "")
    .replace(/[^a-z]/g, "");
let names, otherNames;
function prepareNames() {
  if (names) return;
  names = new Map(countries.map((c) => [normalize(c.name), c]));
  const aliases = {
    USA: ["USA", "US", "United States of America"],
    GBR: ["UK", "Great Britain"],
    ARE: ["UAE"],
    COD: ["DR Congo", "DRC", "Congo Kinshasa"],
    COG: ["Congo Brazzaville"],
    TUR: ["Turkey"],
    CIV: ["Ivory Coast"],
    CPV: ["Cape Verde"],
    TLS: ["East Timor"],
    CZE: ["Czech Republic"],
    SWZ: ["Swaziland"],
    FSM: ["Federated States of Micronesia"],
    VAT: ["Holy See"],
    RUS: ["Russian Federation"],
    MMR: ["Burma"],
    TTO: ["Trinidad & Tobago"],
    BIH: ["Bosnia & Herzegovina"],
  };
  for (const [id, alts] of Object.entries(aliases))
    for (const name of alts)
      names.set(
        normalize(name),
        countries.find((c) => c.id === id),
      );
  const regions = new Intl.DisplayNames(["en"], {
    type: "region",
    fallback: "none",
  });
  otherNames = new Set();
  for (let i = 0; i < 676; i++) {
    const n = regions.of(
      String.fromCharCode(65 + Math.floor(i / 26), 65 + (i % 26)),
    );
    if (n) otherNames.add(normalize(n));
  }
}
function resolveGuess(raw) {
  const key = normalize(raw);
  if (names.has(key)) return names.get(key);
  if (otherNames.has(key) || key.length < 3) return null;
  let best = key.length >= 7 ? 2 : 1,
    matches = new Set();
  for (const [word, country] of names) {
    if (word.length < 4 || Math.abs(word.length - key.length) > best) continue;
    const d = distance(key, word);
    if (d < best) {
      best = d;
      matches.clear();
    }
    if (d === best) matches.add(country);
  }
  return matches.size === 1 ? [...matches][0] : null;
}
function start() {
  prepareNames();
  const rounds = tiers.flatMap((_, level) => {
    const pool = countries.filter((c) => c.tier === level);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.map((c) => ({
      ...c,
      angle:
        (Math.random() < 0.5 ? -1 : 1) *
        (25 + Math.random() * (85 + level * 22)),
      scale: 1 - Math.random() * (0.1 + level * 0.04),
    }));
  });
  // Prefer unfamiliar opening pieces while preserving the difficulty tiers.
  const fresh = rounds
    .filter((r) => r.tier === 0 && !recentOpeners.includes(r.id))
    .slice(0, 5);
  const initialIds = new Set(fresh.map((r) => r.id));
  const rest = rounds.filter((r) => !initialIds.has(r.id));
  rounds.splice(0, rounds.length, ...fresh, ...rest);
  recentOpeners = [...recentOpeners, ...initialIds].slice(-15);
  try {
    localStorage.setItem("atlas-recent-openers", JSON.stringify(recentOpeners));
  } catch {}
  session = {
    run: String(Math.random()),
    rounds,
    index: 0,
    score: 0,
    state: "guess",
    previous: "",
  };
}
function backdrop(r) {
  const frame = scenes.indexOf(r.id);
  if (frame >= 0)
    return (
      "background-image:url(assets/images/landscapes.png);background-size:300% 200%;background-position:" +
      (frame % 3) * 50 +
      "% " +
      Math.floor(frame / 3) * 100 +
      "%"
    );
  const x = (r.lon + 180) / 360,
    y = (90 - r.lat) / 180;
  return (
    "background-image:url(assets/images/earth.jpg);background-size:2400% 2400%;background-position:" +
    ((24 * x - 0.5) / 23) * 100 +
    "% " +
    ((24 * y - 0.5) / 23) * 100 +
    "%"
  );
}

function mapView(r) {
  return (
    '<svg viewBox="-128 -128 256 256" role="img" aria-label="Country puzzle piece"><defs><linearGradient id="land" x2=".8" y2="1"><stop stop-color="#ffdf78"/><stop offset="1" stop-color="#ff986d"/></linearGradient><path id="shape" fill-rule="evenodd" d="' +
    r.path +
    '"/><mask id="nearby" maskUnits="userSpaceOnUse" x="-128" y="-128" width="256" height="256"><use href="#shape" fill="white" stroke="white" stroke-width="30"/></mask></defs><g class="piece" style="--angle:' +
    r.angle +
    "deg;--scale:" +
    r.scale +
    '">' +
    (r.edges
      ? '<g mask="url(#nearby)"><path d="' +
        r.edges +
        '" fill="#87bba8" fill-opacity=".48" fill-rule="evenodd" stroke="#e7efe3" stroke-width="1" stroke-dasharray="2 1"/></g>'
      : "") +
    '<use href="#shape" fill="#b96548" transform="translate(0 3.5)"/><use href="#shape" fill="url(#land)" stroke="#ffebaa" stroke-width="1"/></g></svg>'
  );
}
function mountBoard() {
  main.innerHTML =
    '<section class="field"><div class="fieldtop"><a href="#" class="back" aria-label="Back to game shelf">' +
    uiIcon("back") +
    ' <span>Shelf</span></a><h1>Which Way, <em>World?</em></h1><div class="hud"><span>Round <b id="round"></b></span><span>Score <b id="score"></b></span></div></div>' +
    strikeBar(0, 2) +
    '<div class="window"><div class="scenery" aria-hidden="true"></div><div class="veil"></div><span class="tier"></span><div class="scope"><div class="ticks"></div><span class="north">N</span><div class="map"></div></div><div class="value"></div></div><div class="dock"></div></section>';
}
function changeRound(r) {
  const layer = document.createElement("div");
  layer.className = "scene";
  layer.innerHTML =
    '<div class="environment"></div><div class="glimpse"></div>';
  for (const el of layer.children) el.style.cssText = backdrop(r);
  const stack = main.querySelector(".scenery"),
    previous = stack.lastElementChild;
  stack.append(layer);
  if (previous) {
    const fade = layer.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 1000,
      easing: "ease-in-out",
    });
    fade.finished.then(() => previous.remove()).catch(() => {});
  }
  main.querySelector(".map").innerHTML = mapView(r);
  main.querySelector(".tier").textContent = tiers[r.tier];
  main.querySelector("#round").textContent =
    session.index + 1 + " / " + session.rounds.length;
}
function readPostcard(field, next) {
  const duration = 3500,
    controller = new AbortController(),
    opts = { signal: controller.signal },
    holds = new Set();
  let remaining = duration,
    began = performance.now(),
    clock = setTimeout(next, remaining);
  const bar = field.querySelector(".countdown i"),
    status = field.querySelector(".hold-note");
  const progress = bar.animate(
    [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
    { duration, fill: "forwards" },
  );
  function hold(key) {
    if (holds.has(key)) return;
    if (!holds.size) {
      remaining = Math.max(0, remaining - (performance.now() - began));
      clearTimeout(clock);
      progress.pause();
      status.textContent = "Paused · let go to keep going";
    }
    holds.add(key);
  }
  function release(key) {
    if (!holds.delete(key) || holds.size) return;
    began = performance.now();
    progress.play();
    clock = setTimeout(next, remaining);
    status.textContent = "Hold the board to linger";
  }
  field.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0 || e.target.closest("a,button")) return;
      e.preventDefault();
      if (e.isTrusted) field.setPointerCapture(e.pointerId);
      hold(e.pointerId);
    },
    opts,
  );
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    field.addEventListener(type, (e) => release(e.pointerId), opts);
  field.tabIndex = 0;
  field.focus({ preventScroll: true });
  field.addEventListener(
    "keydown",
    (e) => {
      if (e.code === "Space" && !e.target.closest("a,button")) {
        e.preventDefault();
        hold("space");
      }
    },
    opts,
  );
  window.addEventListener(
    "keyup",
    (e) => {
      if (e.code === "Space") release("space");
    },
    opts,
  );
  window.addEventListener(
    "blur",
    () => {
      for (const key of [...holds]) release(key);
    },
    opts,
  );
  stopReading = () => {
    controller.abort();
    clearTimeout(clock);
    progress.cancel();
    field.removeAttribute("tabindex");
    stopReading = null;
  };
}
function game(burst = false) {
  stopReading?.();
  const s = session,
    r = s.rounds[s.index],
    total = s.rounds.length,
    hint = s.state === "hint",
    playing = hint || s.state === "guess",
    ended = ["lost", "won"].includes(s.state),
    points = hint ? 0.5 : 1;
  if (!main.querySelector(".scope")) mountBoard();
  const field = main.querySelector(".field");
  if (field.dataset.id !== r.id || field.dataset.run !== s.run) {
    field.querySelector(".final-scene")?.remove();
    changeRound(r);
    field.dataset.id = r.id;
    field.dataset.run = s.run;
  }
  const misses =
    s.state === "lost" ? 2 : hint || (!playing && s.earned === 0.5) ? 1 : 0;
  const bar = field.querySelector(".strike-bar");
  if (bar.querySelectorAll(".filled").length !== misses) {
    bar.outerHTML = strikeBar(misses, 2);
    if (hint || s.state === "lost") markMiss(misses);
  }
  field.classList.toggle("revealed", !playing);
  main.querySelector("#score").textContent = s.score;
  const value = main.querySelector(".value");
  value.innerHTML = playing
    ? '<div class="digit"><b>' +
      points +
      '</b><canvas width="160" height="82" aria-hidden="true"></canvas></div><small>pt</small>'
    : '<span aria-hidden="true">↑</span> North up';
  const dock = main.querySelector(".dock");
  if (playing) {
    dock.innerHTML =
      '<div class="attempt" aria-live="polite">' +
      (hint
        ? "One more shot! <b>" + r.continent + "</b>"
        : "First spin <b>1 of 2</b>") +
      '</div><form><div class="entry"><input id="answer" aria-label="Country name" placeholder="Which country?" maxlength="80" required autocomplete="off" spellcheck="false"><canvas aria-hidden="true"></canvas></div><button class="primary">Lock it in <span>↗</span></button></form><span class="sr-only" role="status" id="correction"></span>';
  } else {
    const right = s.state !== "lost";
    dock.innerHTML =
      '<div class="result" role="status"><div class="stamp">' +
      (right ? uiIcon("star") + "<b>+" + s.earned + "</b>" : uiIcon("flag")) +
      "</div><div><small>" +
      (ended ? "Final score · " + s.score : "You found it!") +
      "</small><h2>" +
      r.name +
      "</h2></div></div>" +
      (right
        ? '<p class="fact"></p>'
        : '<p class="fact">That one was ' +
          r.name +
          ", in " +
          r.continent +
          ".</p>") +
      (ended
        ? '<button id="again" class="primary">Another spin ' +
          uiIcon("spin") +
          "</button>"
        : '<div class="hold-note">Hold the board to linger</div><div class="countdown"><i></i></div>');
    if (right) dock.querySelector(".fact").textContent = facts[r.id];
  }
  if (burst) animatePoints(main.querySelector(".digit"));
  if (playing) {
    const form = main.querySelector("form"),
      input = form.querySelector("input");
    input.focus({ preventScroll: true });
    input.oninput = () => input.setCustomValidity("");
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (input.readOnly) return;
      const raw = input.value.trim(),
        matched = resolveGuess(raw),
        key = matched?.id || normalize(raw);
      if (!key || key === s.previous) {
        input.setCustomValidity(
          key ? "Try a different country." : "Enter a country name.",
        );
        input.reportValidity();
        return;
      }
      input.readOnly = true;
      form.querySelector("button").disabled = true;
      if (matched && normalize(raw) !== normalize(matched.name)) {
        await correctSpelling(input, matched.name);
        if (!form.isConnected || location.hash !== "#play") return;
      }
      if (matched?.id === r.id) {
        rewardSound();
        s.earned = points;
        s.score += points;
        s.state = s.index + 1 === total ? "won" : "correct";
      } else {
        s.previous = key;
        s.state = hint ? "lost" : "hint";
      }
      game(s.state === "hint");
    };
  } else if (ended) {
    showFinale(field.querySelector(".window"), "globe", s);
    main.querySelector("#again").onclick = () => {
      start();
      game();
    };
  } else {
    readPostcard(field, () => {
      s.index++;
      s.previous = "";
      s.state = "guess";
      game();
    });
  }
}

const gameFiles = new Map([
  ["#play", ["data/countries.js", "data/facts.js"]],
  ["#numbers", ["data/countries.js", "data/number-data.js", "data/atlas.js"]],
  ["#words", ["data/atlas.js", "data/word-deck.js"]],
]);
const datasets = new Map();
function loadData(file) {
  if (!datasets.has(file)) {
    const pending = new Promise((resolve, reject) => {
      const tag = document.createElement("script");
      tag.src = file;
      tag.onload = resolve;
      tag.onerror = () => {
        datasets.delete(file);
        tag.remove();
        reject(new Error("Could not load " + file));
      };
      document.head.append(tag);
    });
    datasets.set(file, pending);
  }
  return datasets.get(file);
}
let routeId = 0;
async function route() {
  const request = ++routeId,
    hash = location.hash;
  const titles = new Map([
    ["#play", "Which Way, World?"],
    ["#numbers", "Count Me In!"],
    ["#flags", "Flag Fix-Up"],
    ["#words", "World of Words"],
    ["#rules", "How to play"],
  ]);
  document.title = (titles.get(hash) || "Game shelf") + " · Atlas Arcade";
  leaveWords();
  stopReading?.();
  clearTimeout(flagTimer);
  clearTimeout(countTimer);
  if (gameFiles.has(hash)) {
    main.innerHTML =
      '<p class="loading-game" role="status">Unfolding the map…</p>';
    try {
      await Promise.all(gameFiles.get(hash).map(loadData));
    } catch (error) {
      if (request !== routeId) return;
      console.error(error);
      main.innerHTML =
        '<div class="loading-game"><p>The game data couldn’t load.</p><button class="back">Try again</button></div>';
      main.querySelector("button").onclick = route;
      return;
    }
    if (request !== routeId || location.hash !== hash) return;
  }
  if (location.hash === "#numbers") {
    openNumbers();
  } else if (location.hash === "#words") {
    openWords();
  } else if (location.hash === "#flags") {
    openFlags();
  } else if (location.hash === "#play") {
    if (!session || ["lost", "won"].includes(session.state)) start();
    game();
  } else {
    library();
    if (location.hash === "#rules") {
      document.querySelector("#rules").scrollIntoView();
      return;
    }
  }
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
route();
