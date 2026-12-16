const iconPaths = {
  play: "M7 4 20 12 7 20Z",
  flag: "M4 21V3m1 1q4-3 8 0t7 0v10q-4 3-8 0t-7 0",
  left: "m15 5-7 7 7 7",
  right: "m9 5 7 7-7 7",
  swap: "M3 7h17m-5-4 5 4-5 4M21 17H4m5-4-5 4 5 4",
  check: "m4 12 5 5L20 6",
  back: "M8 5 3 10l5 5M4 10h10a6 6 0 0 1 0 12",
  spin: "M4 10a8 8 0 1 1 2 8M4 3v7h7",
  star: "m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z",
};
function uiIcon(name) {
  const solid = ["play", "star"].includes(name);
  return (
    '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" fill="' +
    (solid ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    iconPaths[name] +
    '"/></svg>'
  );
}
const flagLevels = [
  [
    "Warm-up",
    [
      "France",
      "Italy",
      "Japan",
      "Germany",
      "Ireland",
      "Netherlands",
      "Poland",
      "Ukraine",
      "Austria",
      "Indonesia",
      "Russia",
      "Nigeria",
    ],
  ],
  [
    "Tricky",
    [
      "Belgium",
      "Vietnam",
      "Romania",
      "Hungary",
      "Ghana",
      "Bangladesh",
      "Madagascar",
      "Colombia",
      "Thailand",
      "Peru",
      "Luxembourg",
      "Yemen",
    ],
  ],
  [
    "Challenging",
    [
      "Senegal",
      "Cameroon",
      "Bulgaria",
      "Lithuania",
      "Estonia",
      "Armenia",
      "Sierra Leone",
      "Bolivia",
      "Latvia",
      "Laos",
      "Burkina Faso",
      "Bahamas",
    ],
  ],
  [
    "Expert",
    [
      "Palau",
      "Niger",
      "Somalia",
      "Gabon",
      "Mali",
      "Côte d’Ivoire",
      "Mauritius",
      "Botswana",
      "Gambia",
      "Costa Rica",
      "Guinea",
      "Myanmar",
    ],
  ],
];
// Band order runs from the hoist or from the top. Emblem positions use flag-relative units.
const flagColors = {
  red: "#ce293a",
  white: "#fff",
  blue: "#173b89",
  green: "#008851",
  orange: "#ff893d",
  black: "#161616",
  yellow: "#ffce34",
  sky: "#4895d7",
};
const flagDeck = [
  ["France", "v", 1.5, ["blue", "white", "red"]],
  ["Italy", "v", 1.5, ["green", "white", "red"]],
  ["Ireland", "v", 2, ["green", "white", "orange"]],
  ["Belgium", "v", 15 / 13, ["black", "yellow", "red"]],
  ["Romania", "v", 1.5, ["blue", "yellow", "red"]],
  ["Côte d’Ivoire", "v", 1.5, ["orange", "white", "green"]],
  ["Mali", "v", 1.5, ["green", "yellow", "red"]],
  ["Germany", "h", 5 / 3, ["black", "red", "yellow"]],
  ["Netherlands", "h", 1.5, ["red", "white", "blue"]],
  ["Hungary", "h", 2, ["red", "white", "green"]],
  ["Bulgaria", "h", 5 / 3, ["white", "green", "red"]],
  ["Lithuania", "h", 5 / 3, ["yellow", "green", "red"]],
  ["Estonia", "h", 11 / 7, ["sky", "black", "white"]],
  ["Armenia", "h", 2, ["red", "blue", "orange"]],
  ["Gabon", "h", 4 / 3, ["green", "yellow", "blue"]],
  [
    "Ghana",
    "h",
    1.5,
    ["red", "yellow", "green"],
    ["star", "black", 0.5, 1 / 3],
  ],
  [
    "Senegal",
    "v",
    1.5,
    ["green", "yellow", "red"],
    ["star", "green", 0.5, 0.31],
  ],
  [
    "Cameroon",
    "v",
    1.5,
    ["green", "red", "yellow"],
    ["star", "yellow", 0.5, 0.33],
  ],
  [
    "Niger",
    "h",
    7 / 6,
    ["orange", "white", "green"],
    ["disc", "orange", 0.5, 0.28],
  ],
  ["Japan", "h", 1.5, ["white"], ["disc", "#bc002d", 0.5, 0.6]],
  ["Bangladesh", "h", 5 / 3, ["#006a4e"], ["disc", "#f42a41", 0.45, 2 / 3]],
  ["Palau", "h", 1.6, ["#4aadd6"], ["disc", "#ffdf00", 0.4375, 0.6]],
  ["Vietnam", "h", 1.5, ["#da251d"], ["star", "#ff0", 0.5, 0.6]],
  ["Somalia", "h", 1.5, ["#4189dd"], ["star", "white", 0.5, 0.4]],
  ["Poland", "h", 1.6, ["white", "#dc143c"]],
  ["Ukraine", "h", 1.5, ["#0057b7", "#ffd700"]],
  ["Austria", "h", 1.5, ["red", "white", "red"]],
  ["Indonesia", "h", 1.5, ["red", "white"]],
  ["Russia", "h", 1.5, ["white", "blue", "red"]],
  ["Nigeria", "v", 2, ["green", "white", "green"]],
  ["Madagascar", "h", 1.5, ["red", "green"], null, null, "hoist"],
  ["Colombia", "h", 1.5, ["yellow", "blue", "red"], null, [2, 1, 1]],
  [
    "Thailand",
    "h",
    1.5,
    ["red", "white", "#292648", "white", "red"],
    null,
    [1, 1, 2, 1, 1],
  ],
  ["Peru", "v", 1.5, ["red", "white", "red"]],
  ["Luxembourg", "h", 1.6666666666666667, ["#ef3340", "white", "#00a3e0"]],
  ["Yemen", "h", 1.5, ["red", "white", "black"]],
  ["Sierra Leone", "h", 1.5, ["#1eb53a", "white", "#0072c6"]],
  ["Bolivia", "h", 1.4666666666666666, ["red", "yellow", "green"]],
  ["Latvia", "h", 2, ["#9e3039", "white", "#9e3039"], null, [2, 1, 2]],
  [
    "Laos",
    "h",
    1.5,
    ["#ce1126", "#002868", "#ce1126"],
    ["disc", "white", 0.5, 0.375],
    [1, 2, 1],
  ],
  [
    "Burkina Faso",
    "h",
    1.5,
    ["red", "green"],
    ["star", "yellow", 0.5, 0.3333333333333333],
  ],
  [
    "Bahamas",
    "h",
    2,
    ["#00778b", "#ffc72c", "#00778b"],
    null,
    null,
    "triangle",
  ],
  ["Mauritius", "h", 1.5, ["red", "blue", "yellow", "green"]],
  [
    "Botswana",
    "h",
    1.5,
    ["#75aadb", "white", "black", "white", "#75aadb"],
    null,
    [9, 1, 4, 1, 9],
  ],
  [
    "Gambia",
    "h",
    1.5,
    ["#ce1126", "white", "#0c1c8c", "white", "#3a7728"],
    null,
    [6, 1, 4, 1, 6],
  ],
  [
    "Costa Rica",
    "h",
    1.6666666666666667,
    ["blue", "white", "red", "white", "blue"],
    null,
    [1, 1, 2, 1, 1],
  ],
  ["Guinea", "v", 1.5, ["red", "yellow", "green"]],
  [
    "Myanmar",
    "h",
    1.5,
    ["yellow", "green", "red"],
    ["star", "white", 0.5, 0.7],
  ],
].map(([name, axis, ratio, bands, emblem, weights, overlay]) => ({
  name,
  axis,
  ratio,
  bands,
  emblem,
  weights,
  overlay,
}));
const flagRules =
  '<section id="flag-rules"><h2>Inside the flag workshop</h2><div class="steps"><article><span>' +
  uiIcon("swap") +
  "</span><h3>Trade places</h3><p>Drag a stripe onto another to swap them. Slide the emblem until it snaps into place.</p></article><article><span>" +
  uiIcon("check") +
  "</span><h3>Check your work</h3><p>A perfect flag earns one point. Keep tinkering for free until it fits.</p></article><article><span>" +
  uiIcon("flag") +
  "</span><h3>Take a pass</h3><p>Pass to see the solution and keep your points. Your fourth pass ends the run.</p></article></div></section>";
let flagSession, flagTimer;
function mixed(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const flagHistoryKey = "atlas-flag-history-v1";
let flagHistory = [];
try {
  const stored = JSON.parse(localStorage.getItem(flagHistoryKey) || "[]");
  if (Array.isArray(stored))
    flagHistory = stored.filter((name) =>
      flagDeck.some((f) => f.name === name),
    );
} catch {}
function buildFlagDeck() {
  // Shuffle ties, then give the least recently played flags priority within each tier.
  return flagLevels.flatMap(([level, names]) => {
    const recent = flagHistory
      .filter((name) => names.includes(name))
      .slice(-Math.ceil(names.length / 2));
    const bag = mixed(names);
    const ordered = [
      ...bag.filter((name) => !flagHistory.includes(name)),
      ...bag.filter(
        (name) => flagHistory.includes(name) && !recent.includes(name),
      ),
      ...bag.filter((name) => recent.includes(name)),
    ];
    return ordered.map((name) => ({
      ...flagDeck.find((f) => f.name === name),
      level,
    }));
  });
}
function startFlags() {
  flagSession = {
    deck: buildFlagDeck(),
    round: 0,
    turn: 1,
    score: 0,
    fixed: 0,
    passed: 0,
  };
  scrambleFlag();
}
function scrambleFlag() {
  const s = flagSession,
    f = s.deck[s.round];
  flagHistory = flagHistory.filter((name) => name !== f.name).concat(f.name);
  try {
    localStorage.setItem(flagHistoryKey, JSON.stringify(flagHistory));
  } catch {}
  s.order = mixed(f.bands);
  if (s.order.length > 1 && s.order.every((color, i) => color === f.bands[i]))
    s.order.push(s.order.shift());
  s.slots = f.emblem
    ? [...new Set([0.28, f.emblem[2], 0.5, 0.72])].sort((a, b) => a - b)
    : [];
  s.correctSlot = f.emblem ? s.slots.indexOf(f.emblem[2]) : 0;
  s.shift = f.emblem
    ? mixed(s.slots.map((_, i) => i).filter((i) => i !== s.correctSlot))[0]
    : 0;
  s.pick = null;
  s.phase = "build";
  s.message = "";
}
function openFlags() {
  if (!flagSession || flagSession.phase === "done") startFlags();
  renderFlags();
}
function settleFlag(pass) {
  const s = flagSession,
    f = s.deck[s.round];
  if (s.phase !== "build") return;
  if (
    !pass &&
    (s.shift !== s.correctSlot || s.order.some((v, i) => v !== f.bands[i]))
  ) {
    s.message = "A little more tinkering…";
    renderFlags();
    return;
  }
  if (!pass) s.score++;
  if (pass) s.passed++;
  else {
    s.fixed++;
    rewardSound();
  }
  if (s.passed >= 4) finishScore("flags", s);
  s.phase = pass ? "passed" : "fixed";
  s.order = [...f.bands];
  s.shift = s.correctSlot;
  s.pick = null;
  renderFlags();
  if (pass && s.passed <= 3) markMiss(s.passed, "passes");
}
function nextFlag() {
  const s = flagSession;
  if (s.phase !== "fixed" && s.phase !== "passed") return;
  clearTimeout(flagTimer);
  if (s.passed >= 4) s.phase = "done";
  else {
    s.turn++;
    s.round++;
    if (s.round === s.deck.length) {
      s.deck = buildFlagDeck();
      s.round = 0;
    }
    scrambleFlag();
  }
  renderFlags();
}
function renderFlags() {
  clearTimeout(flagTimer);
  const s = flagSession,
    f = s.deck[s.round],
    build = s.phase === "build",
    done = s.phase === "done";
  const bands = s.order
    .map(
      (c, i) =>
        '<button type="button" data-band="' +
        i +
        '" aria-label="' +
        c +
        " stripe, position " +
        (i + 1) +
        '" aria-pressed="' +
        (s.pick === i) +
        '" ' +
        (!build || s.order.length === 1 ? "disabled" : "") +
        ' style="flex:' +
        (f.weights?.[i] || 1) +
        ";background:" +
        (flagColors[c] || c) +
        '"></button>',
    )
    .join("");
  let symbol = "";
  if (f.emblem) {
    const [kind, color, x, size] = f.emblem;
    symbol =
      '<i aria-hidden="true" class="flag-mark ' +
      kind +
      '" style="background:' +
      (flagColors[color] || color) +
      ";height:" +
      size * 100 +
      "%;left:" +
      s.slots[s.shift] * 100 +
      '%"></i>';
  }
  const hint =
    f.bands.length === 1
      ? "Drag the emblem into place."
      : f.emblem
        ? "Drag stripes to swap. Drag the emblem to slide."
        : "Drag one stripe onto another.";
  const status = build
    ? s.message || (s.passed === 3 ? "Next pass ends the run." : hint)
    : s.phase === "passed"
      ? s.passed >= 4
        ? "Fourth pass · final solution"
        : "Solution · score unchanged"
      : "Fixed! +1 point";
  const arrows =
    build && f.emblem
      ? '<div class="slide"><button data-move="-1" aria-label="Move emblem left" ' +
        (s.shift === 0 ? "disabled" : "") +
        ">" +
        uiIcon("left") +
        '</button><span>Emblem</span><button data-move="1" aria-label="Move emblem right" ' +
        (s.shift === s.slots.length - 1 ? "disabled" : "") +
        ">" +
        uiIcon("right") +
        "</button></div>"
      : "";
  const statusBar = done
    ? '<button class="primary" data-again>Another batch ' +
      uiIcon("spin") +
      "</button>"
    : build
      ? '<button class="back flag-pass" data-pass>Pass</button><button class="primary" data-check>Check flag ' +
        uiIcon("check") +
        "</button>"
      : s.phase === "passed"
        ? '<button class="primary" data-next>' +
          (s.passed >= 4 ? "See score" : "Next flag") +
          " →</button>"
        : "";
  main.innerHTML =
    '<section class="field flag-game"><div class="fieldtop"><a href="#" class="back" aria-label="Back to game shelf">' +
    uiIcon("back") +
    ' <span>Shelf</span></a><h1>Flag <em>Fix-Up</em></h1><div class="hud"><span>Flag <b>' +
    s.turn +
    "</b></span><span>Passes <b>" +
    s.passed +
    " / 4</b></span><span>Score <b>" +
    s.score +
    "</b></span></div></div>" +
    strikeBar(Math.min(3, s.passed), 3, "passes") +
    '<div class="bench">' +
    (done
      ? ""
      : '<small class="level">' +
        f.level +
        "</small><h2>" +
        f.name +
        '</h2><div class="flag-stage"><div class="flag-frame" style="--ratio:' +
        f.ratio +
        '"><div class="flag-cloth ' +
        f.axis +
        " " +
        (f.overlay || "") +
        '">' +
        bands +
        symbol +
        "</div></div></div>" +
        arrows) +
    '</div><div class="dock">' +
    (!done ? '<p aria-live="polite">' + status + "</p>" : "") +
    statusBar +
    "</div></section>";
  if (done) showFinale(main.querySelector(".bench"), "flags", s);
  if (build) wireFlagDrag(main.querySelector(".flag-cloth"), s, f);
  const on = (query, handler) =>
    main.querySelector(query)?.addEventListener("click", handler);
  main.querySelectorAll("[data-band]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const i = Number(btn.dataset.band);
        if (s.pick === null) s.pick = i;
        else {
          [s.order[i], s.order[s.pick]] = [s.order[s.pick], s.order[i]];
          s.pick = null;
        }
        s.message = s.pick === null ? "" : "Now tap its swap partner.";
        renderFlags();
        main
          .querySelector('[data-band="' + i + '"]')
          .focus({ preventScroll: true });
      }),
  );
  main.querySelectorAll("[data-move]").forEach(
    (btn) =>
      (btn.onclick = () => {
        s.shift += Number(btn.dataset.move);
        s.message = "";
        renderFlags();
      }),
  );
  on("[data-pass]", () => settleFlag(true));
  on("[data-check]", () => settleFlag(false));
  on("[data-next]", nextFlag);
  on("[data-again]", () => {
    startFlags();
    renderFlags();
  });
  if (s.phase === "fixed") flagTimer = setTimeout(nextFlag, 950);
}

function wireFlagDrag(board, state, flag) {
  const bands = [...board.querySelectorAll("[data-band]")];
  let drag = null;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  function position(event) {
    const r = drag.bounds;
    const x = event.clientX - r.left,
      y = event.clientY - r.top;
    const inside = x >= 0 && x <= r.width && y >= 0 && y <= r.height;
    if (drag.emblem) {
      const fraction = clamp(
        state.slots[state.shift] + (event.clientX - drag.startX) / r.width,
        state.slots[0],
        state.slots.at(-1),
      );
      drag.piece.style.left = fraction * 100 + "%";
      drag.target = state.slots.reduce(
        (best, value, i) =>
          Math.abs(value - fraction) < Math.abs(state.slots[best] - fraction)
            ? i
            : best,
        0,
      );
    } else {
      const vertical = flag.axis === "v";
      const coord = vertical ? event.clientX : event.clientY;
      const origin = vertical ? drag.startX : drag.startY;
      const centers = drag.centers;
      const delta = clamp(
        coord - origin,
        centers[0] - centers[drag.source],
        centers.at(-1) - centers[drag.source],
      );
      drag.piece.style.translate = vertical
        ? delta + "px 0"
        : "0 " + delta + "px";
      const slot = drag.ends.findIndex((end) => coord < end);
      drag.target = slot < 0 ? bands.length - 1 : slot;
      bands.forEach((b, i) =>
        b.classList.toggle(
          "drop-slot",
          inside && i === drag.target && i !== drag.source,
        ),
      );
    }
    return inside;
  }
  board.onpointerdown = (event) => {
    if (drag || event.button !== 0) return;
    const piece = event.target.closest(".flag-mark,[data-band]:enabled");
    if (!piece) return;
    drag = {
      id: event.pointerId,
      piece,
      emblem: piece.classList.contains("flag-mark"),
      source: Number(piece.dataset.band),
      startX: event.clientX,
      startY: event.clientY,
      bounds: board.getBoundingClientRect(),
      moving: false,
    };
    const rects = bands.map((b) => b.getBoundingClientRect());
    drag.centers = rects.map((r) =>
      flag.axis === "v" ? r.left + r.width / 2 : r.top + r.height / 2,
    );
    drag.ends = rects.map((r) => (flag.axis === "v" ? r.right : r.bottom));
    if (event.isTrusted) piece.setPointerCapture(event.pointerId);
  };
  board.onpointermove = (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    if (
      !drag.moving &&
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 4
    )
      return;
    if (!drag.moving && drag.emblem) {
      for (const slot of state.slots) {
        const guide = document.createElement("i");
        guide.className = "snap-guide";
        guide.style.left = slot * 100 + "%";
        board.append(guide);
      }
    }
    drag.moving = true;
    drag.piece.classList.add("lifted");
    position(event);
  };
  function finish(event, cancel) {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.moving) {
      drag = null;
      return;
    }
    const commit = !cancel && position(event);
    const { piece, emblem, source, target } = drag;
    const before = piece.getBoundingClientRect();
    const other =
      !emblem && commit && target !== source
        ? bands[target].getBoundingClientRect()
        : null;
    drag = null;
    if (commit) {
      if (emblem) state.shift = target;
      else
        [state.order[source], state.order[target]] = [
          state.order[target],
          state.order[source],
        ];
    }
    state.pick = null;
    state.message = "";
    renderFlags();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const newBoard = main.querySelector(".flag-cloth");
    function settle(el, from) {
      const to = el.getBoundingClientRect(),
        x = from.left - to.left,
        y = from.top - to.top;
      el.animate(
        [
          { translate: x + "px " + y + "px", scale: 1.035 },
          { translate: "0px 0px", scale: 0.975, offset: 0.72 },
          { translate: "0px 0px", scale: 1 },
        ],
        { duration: 235, easing: "ease-out" },
      );
    }
    settle(
      emblem
        ? newBoard.querySelector(".flag-mark")
        : newBoard.querySelector(
            '[data-band="' + (commit ? target : source) + '"]',
          ),
      before,
    );
    if (other)
      settle(newBoard.querySelector('[data-band="' + source + '"]'), other);
  }
  board.onpointerup = (e) => finish(e, false);
  board.onpointercancel = (e) => finish(e, true);
  board.onlostpointercapture = (e) => finish(e, true);
}
