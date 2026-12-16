const numberCard = `<section class="hero count-box"><div class="hero-copy"><div class="label">Number guessing game</div><h1>Count <em>Me In!</em></h1><p>From mountain peaks to sheep counts, how well do you know the world? You get three tries at each stop.</p><a class="primary" href="#numbers">Take a guess ${uiIcon("play")}</a></div><div class="count-art" aria-hidden="true"><b>1</b><b>2</b><b>3</b><i>?</i></div></section>`;
const numberRules = `<section><h2>How to play Count Me In!</h2><div class="steps"><article><span>1</span><h3>Find your bearings</h3><p>Check the flag and the highlighted country. Each stop brings a new number to guess.</p></article><article><span>±</span><h3>Take a shot</h3><p>Get within one of a count or hit the percentage range shown. Each hit earns one point.</p></article><article><span>×</span><h3>Watch the Xs</h3><p>A miss turns one X red. The warmer the bar, the closer you are. Follow the higher or lower clue. Three misses on the same question end your run.</p></article></div></section>`;
const zoneCounts = {
  IND: 1,
  CHN: 1,
  JPN: 1,
  RUS: 11,
  BRA: 4,
  CAN: 6,
  IDN: 3,
  USA: 6,
  DEU: 1,
  ARG: 1,
  ISL: 1,
  ZAF: 1,
  THA: 1,
  KOR: 1,
  ITA: 1,
  KEN: 1,
  PAK: 1,
  NPL: 1,
  TUR: 1,
  ESP: 2,
};
const unitCountries = new Set(
  "IND USA CAN AUS BRA DEU CHE JPN ARG PAK NPL NGA ZAF KEN MYS AUT NLD SWE CHL COL URY ECU LKA EGY ETH KHM NZL BOL FIN FRA GRC GHA ZMB BEL IRN".split(
    " ",
  ),
);
// Each entry has a corresponding source in numbers-credits.html.
const localTrivia = {
  NZL: [
    "Counting sheep",
    "Can’t sleep? How many sheep were there to count in June 2023?",
    24400000,
    25,
  ],
  NLD: [
    "Pedal power",
    "How many bicycles did the Dutch government estimate in 2021?",
    23000000,
    25,
  ],
  FIN: [
    "Steam room",
    "How many saunas are there in Finland, roughly?",
    3300000,
    25,
  ],
  ISL: [
    "Holiday mischief",
    "How many Yule Lads visit children in Icelandic folklore?",
    13,
  ],
  HUN: [
    "Bridge hopping",
    "How many bridges link Buda and Pest, including rail bridges?",
    15,
  ],
  CAN: [
    "Leaf it to me",
    "How many points are on the maple leaf on the flag?",
    11,
  ],
  AUS: ["Star gazing", "Count the stars on the flag. How many are there?", 6],
  BRA: [
    "Star gazing",
    "How many stars are tucked inside the blue globe on the flag?",
    27,
  ],
  USA: [
    "Seeing stripes",
    "How many stripes are on the flag, red and white combined?",
    13,
  ],
  IND: [
    "Wheel of fortune",
    "How many spokes does the blue wheel on the flag have?",
    24,
  ],
  CHN: [
    "Star gazing",
    "How many small stars orbit the big star on the flag?",
    4,
  ],
  ARG: ["Sunny side up", "How many rays stick out of the sun on the flag?", 32],
  KOR: [
    "Flag detective",
    "How many groups of black bars surround the circle on the flag?",
    4,
  ],
  ZAF: ["Colour splash", "How many different colours are on the flag?", 6],
  JPN: [
    "Fries with that?",
    "How many McDonald’s restaurants were open here at the end of 2023?",
    2982,
    30,
  ],
  ITA: [
    "Pasta or fries?",
    "How many McDonald’s restaurants were open here at the end of 2023?",
    709,
    30,
  ],
  DEU: [
    "Fries with that?",
    "How many McDonald’s restaurants were open here at the end of 2023?",
    1385,
    30,
  ],
  PHL: [
    "Fries with that?",
    "How many McDonald’s restaurants were open here at the end of 2023?",
    740,
    30,
  ],
};
const warmthLabels = ["Freezing", "Cold", "Warm", "Hot", "On fire"];
function countTolerance(q) {
  return q.margin ? Math.floor((q.value * q.margin) / 100) : 1;
}
function warmthLevel(guess, q) {
  // Measure the gap to the accepted range. One away on a small count is still hot.
  const gap = Math.max(0, Math.abs(guess - q.value) - countTolerance(q));
  const ratio = gap / Math.max(5, q.value);
  return ratio <= 0.1
    ? 4
    : ratio <= 0.25
      ? 3
      : ratio <= 0.5
        ? 2
        : ratio <= 0.75
          ? 1
          : 0;
}
function warmthBar() {
  return (
    '<div class="warmth" role="status"><div class="warmth-track">' +
    warmthLabels
      .map((label) => '<span aria-hidden="true">' + label + "</span>")
      .join("") +
    '<i aria-hidden="true"></i></div><b class="sr-only"></b></div>'
  );
}
function paintWarmth(level) {
  if (level == null) return;
  const bar = main.querySelector(".warmth");
  bar.style.setProperty("--position", 10 + 20 * level + "%");
  bar
    .querySelectorAll("span")
    .forEach((el, i) => el.classList.toggle("active", i === level));
  bar.querySelector("b").textContent = "Closeness: " + warmthLabels[level];
  bar.classList.add("measured");
}
function countQuestions(c) {
  const id = c.id,
    { population, area, summit, units } = numberData[id],
    rows = [];
  const add = (kind, text, value, margin = 0) =>
    rows.push({ kind, text, value, margin });
  if (zoneCounts[id])
    add(
      "Clock check",
      "How many official time zones " +
        (id === "USA" ? "span the 50 states?" : "does this country use?"),
      zoneCounts[id],
    );
  if (units && unitCountries.has(id))
    add("Local government", "How many " + units[1] + " are there?", units[0]);
  if (area)
    add("Map scale", "What’s the total area in square kilometres?", area, 25);
  if (summit)
    add(
      "High point",
      "How many metres above sea level is the highest point?",
      summit,
      20,
    );
  if (population)
    add("Head count", "How many people lived here in 2023?", population, 25);
  if (id === "VAT")
    add(
      "Small but mighty",
      "How many countries share a land border with Vatican City?",
      1,
    );
  if (localTrivia[id]) {
    add(...localTrivia[id]);
    rows.at(-1).playful = true;
  }
  return rows;
}
let countRun, countTimer;
function drawNumber() {
  const s = countRun;
  if (!s.deck.length) {
    const pool = mixed(countries),
      starter = pool.find(
        (c) => c.tier === 0 && countQuestions(c).length >= 3 && c !== s.country,
      );
    s.deck = [...pool.filter((c) => c !== starter), starter];
  }
  // Give every third round a local curiosity while keeping the deck unique.
  if (s.round % 3 === 0) {
    const index = s.deck.findIndex(
      (c) => localTrivia[c.id] && localTrivia[c.id][0] !== s.previous,
    );
    if (index >= 0) s.deck.push(s.deck.splice(index, 1)[0]);
  }
  s.country = s.deck.pop();
  s.misses = 0;
  s.clue = "";
  s.warmth = null;
  const choices = countQuestions(s.country);
  let available = choices.filter((q) => q.kind !== s.previous);
  if (!available.length) available = choices;
  s.q =
    (s.round % 3 === 0 && available.find((q) => q.playful)) ||
    mixed(available)[0];
  s.previous = s.q.kind;
  s.round++;
  s.phase = "guess";
}
function countMap(c) {
  const d = numberData[c.id];
  return `<div class="count-map"><svg viewBox="-165 -165 330 330" role="img" aria-label="${c.name} highlighted in orange with surrounding land" stroke-linejoin="round">
 <defs><pattern id="ripples" width="52" height="36" patternUnits="userSpaceOnUse"><path d="M5 8q4 5 8 0q4 5 8 0" fill="none" stroke="#efffffa8" stroke-width="1.8" stroke-linecap="round"/></pattern></defs>
 <rect width="330" height="330" x="-165" y="-165" fill="url(#ripples)"/>
 <path d="${d.edges}" fill="#a6cf8b" stroke="#f9f4c3" stroke-width="1.4"/>
 <path d="${c.path}" fill="#aa542e" stroke="#995a37" stroke-width="4" transform="translate(0 4)"/>
 <path d="${c.path}" fill="#ff9963" stroke="#fff5c9" stroke-width="3"/></svg><canvas width="320" height="160" aria-label="World locator"></canvas></div>`;
}
let locatorMap;
function drawLocator() {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  const { scale, translate } = atlas.transform;
  ctx.fillStyle = "#8bad74";
  for (const feature of atlas.objects.land.geometries) {
    for (const polygon of feature.type === "Polygon"
      ? [feature.arcs]
      : feature.arcs) {
      ctx.beginPath();
      for (const ring of polygon) {
        for (const id of ring) {
          let x = 0,
            y = 0;
          const pts = atlas.arcs[id < 0 ? ~id : id].map(([dx, dy]) => [
            (((x += dx) * scale[0] + translate[0] + 180) * 320) / 360,
            ((90 - (y += dy) * scale[1] - translate[1]) * 160) / 180,
          ]);
          for (const [a, b] of id < 0 ? pts.reverse() : pts) ctx.lineTo(a, b);
        }
      }
      ctx.fill("evenodd");
    }
  }
  return canvas;
}
function locateNumber(c) {
  const ctx = main.querySelector(".count-map canvas").getContext("2d");
  locatorMap ??= drawLocator();
  ctx.drawImage(locatorMap, 0, 0);
  ctx.fillStyle = "#e74536";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(((c.lon + 180) * 320) / 360, ((90 - c.lat) * 160) / 180, 11, 0, 7);
  ctx.fill();
  ctx.stroke();
}
function parseCount(text, kind) {
  const match = text
    .trim()
    .toLowerCase()
    .match(/^((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*(.*?)$/);
  if (!match) return NaN;
  let suffix = match[2];
  const scales = new Map([
    ["", 1],
    ["k", 1e3],
    ["thousand", 1e3],
    ["m", 1e6],
    ["million", 1e6],
    ["b", 1e9],
    ["billion", 1e9],
  ]);
  if (kind === "High point") {
    scales.set("m", 1);
    if (/^met(?:re|er)s?$/.test(suffix)) suffix = "m";
    if (/^(km|kilomet(?:re|er)s?)$/.test(suffix)) suffix = "k";
  } else if (kind === "Map scale") {
    suffix = suffix
      .replace(/(?:km\s*(?:²|2|\^2)|sq\.?\s*km|square kilomet(?:re|er)s?)$/, "")
      .trim();
  } else if (kind === "Head count") {
    suffix = suffix.replace(/\s*people$/, "").trim();
  }
  const value = Number(match[1].replaceAll(",", "")) * scales.get(suffix);
  return Math.abs(value - Math.round(value)) < 0.00001 &&
    Number.isSafeInteger(Math.round(value))
    ? Math.round(value)
    : NaN;
}
function openNumbers() {
  clearTimeout(countTimer);
  if (!countRun || countRun.phase === "done") {
    countRun = { round: 0, score: 0, misses: 0, deck: [] };
    drawNumber();
  }
  const s = countRun,
    c = s.country,
    q = s.q;
  main.innerHTML = `<section class="field count-game"><div class="fieldtop"><a class="back" href="#" aria-label="Game shelf">${uiIcon("back")} <span>Shelf</span></a><h1>Count <em>Me In!</em></h1><div class="hud"><span>Round<b>${s.round}</b></span><span>Score<b id="count-score">${s.score}</b></span></div></div>
 <div class="count-board">${strikeBar(s.misses)}${warmthBar()}<div class="count-stage">${countMap(c)}<article class="count-note">
 <div class="count-place"><img src="assets/pennants/${c.id}.svg" alt="Flag of ${c.name}"><div><small>${c.continent}</small><h2>${c.name}</h2></div></div>
 <small>${q.kind}</small><p>${q.text}</p><b class="count-margin">${q.margin ? "Within ±" + q.margin + "% counts" : "Within ±1 counts"}</b></article></div></div>
 <div class="dock"><form><div class="entry"><input aria-label="Your estimate" placeholder="${q.kind === "Head count" ? "People, e.g. 12M" : q.kind === "High point" ? "Height in metres" : q.kind === "Map scale" ? "Area in km²" : "Your guess"}" maxlength="24" inputmode="decimal" autocomplete="off" required></div><button class="primary">Guess ${uiIcon("check")}</button></form><small role="status"></small></div></section>`;
  locateNumber(c);
  paintWarmth(s.warmth);
  const dock = main.querySelector(".dock"),
    input = dock.querySelector("input");
  if (s.phase === "reveal") {
    showCountAnswer();
    return;
  }
  dock.querySelector("small").textContent = s.clue;
  input.focus({ preventScroll: true });
  dock.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    if (s.phase !== "guess") return;
    const guess = parseCount(input.value, q.kind);
    if (!Number.isFinite(guess)) {
      dock.querySelector("small").textContent =
        q.kind === "High point"
          ? "Try 200 m or 1.5 km."
          : q.kind === "Map scale"
            ? "Enter an area in km²."
            : "Enter a whole number, like 42 or 2M.";
      input.select();
      return;
    }
    s.hit = Math.abs(guess - q.value) <= countTolerance(q);
    s.warmth = warmthLevel(guess, q);
    paintWarmth(s.warmth);

    if (s.hit) {
      s.score++;
      rewardSound();
      main.querySelector("#count-score").textContent = s.score;
    } else {
      s.misses++;
      markMiss(s.misses);
      if (s.misses < 3) {
        s.clue =
          (guess < q.value ? "Go higher" : "Go lower") +
          " than " +
          guess.toLocaleString("en-US") +
          " · " +
          (3 - s.misses) +
          (s.misses === 1 ? " tries left" : " try left");
        dock.querySelector("small").textContent = s.clue;
        input.value = "";
        input.focus({ preventScroll: true });
        return;
      }
    }
    s.phase = "reveal";
    showCountAnswer();
  };
}
function showCountAnswer() {
  const s = countRun,
    dock = main.querySelector(".dock");
  dock.innerHTML =
    '<div class="count-result" role="status"><strong>' +
    (s.hit ? "Spot on! +1" : "Miss " + s.misses + " of 3") +
    "</strong> Answer · " +
    s.q.value.toLocaleString("en-US") +
    "</div>";
  countTimer = setTimeout(
    () => {
      if (s.misses === 3) {
        s.phase = "done";
        const host = main.querySelector(".count-board");
        host.replaceChildren();
        showFinale(host, "numbers", s);
        dock.innerHTML =
          '<button class="primary">Play again ' + uiIcon("spin") + "</button>";
        dock.querySelector("button").onclick = openNumbers;
      } else {
        drawNumber();
        openNumbers();
      }
    },
    s.hit ? 1800 : 2600,
  );
}
