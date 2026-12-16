const runBests = new Map();
const finaleGames = {
  numbers: {
    goal: 5,
    win: "Right on the money!",
    practice: "Another shot?",
    tip: "Start with the size of the country, then check the margin on the card.",
  },
  words: {
    goal: 6,
    win: "Quite the ear!",
    practice: "One more listen?",
    tip: "Listen for the rhythm, then look for a letter or mark you recognise.",
  },
  globe: {
    goal: 5,
    win: "Around the world!",
    practice: "Back to the map table",
    tip: "Try spotting one distinctive coast or border, then imagine turning it north.",
  },
  flags: {
    goal: 10,
    win: "Raise the victory flag!",
    practice: "Back to the workbench",
    tip: "Look at the stripe direction first. Place the emblem last, using the flagpole side as your guide.",
  },
};

function finishScore(game, run) {
  if (run.result) return run.result;
  const key = "atlas-personal-best-" + game;
  let previous = runBests.get(key) ?? 0;
  try {
    const stored = Number(localStorage.getItem(key));
    if (Number.isFinite(stored)) previous = Math.max(previous, stored);
  } catch {}
  const best = Math.max(previous, run.score);
  runBests.set(key, best);
  try {
    localStorage.setItem(key, String(best));
  } catch {}
  run.result = {
    best,
    record: run.score > previous,
    celebrate: run.score >= finaleGames[game].goal,
  };
  return run.result;
}

function finaleToy(game, celebrate) {
  const badge =
    '<path d="M55 75 46 115l20-9 11 14 9-39m0-6 14 39-19-8-7 14-9-39" fill="#d95f54"/><circle cx="75" cy="56" r="42" fill="#ad7229"/><circle cx="75" cy="51" r="41" fill="#ffd45e" stroke="#fff0b2" stroke-width="5"/><circle cx="75" cy="51" r="31" fill="#ffb93e" stroke="#e39936" stroke-width="2"/>';
  const flag =
    '<path d="M61 71V33m1 2c10-8 17 5 28-2v22c-10 7-18-6-28 1" fill="#f27958" stroke="#3c5a51" stroke-width="4" stroke-linejoin="round"/>';
  const globe =
    '<g fill="none" stroke="#346b64" stroke-width="3"><circle cx="75" cy="51" r="21" fill="#90d8bd"/><ellipse cx="75" cy="51" rx="9" ry="21"/><path d="M55 47h40m-38 13h36"/></g>';
  const practice =
    game !== "flags"
      ? '<path d="m16 57 37-12 32 13 41-15v53l-40 15-33-13-37 12z" fill="#a1dbc3" stroke="#48776b" stroke-width="3"/><path d="M53 45v53m32-40v53" fill="none" stroke="#65ab97" stroke-width="3"/><circle cx="78" cy="49" r="33" fill="#ffc96d" stroke="#a36f41" stroke-width="4"/><circle cx="78" cy="49" r="25" fill="#fff7da"/><path d="m94 28-10 26-8-10z" fill="#e56850"/><path d="m76 44 8 10-22 16z" fill="#327d78"/>'
      : '<path d="M19 94h112v10H19z" fill="#a67b54"/><g transform="rotate(-8 78 58)"><rect x="28" y="24" width="90" height="64" rx="5" fill="#f3c48b"/><path d="M34 30h78v17H34z" fill="#2c9290"/><path d="M34 47h78v17H34z" fill="#fff4d6"/><path d="M34 64h78v17H34z" fill="#fa8866"/></g><path d="m92 87 31-36 6 5-31 36-10 5z" fill="#ffca5c" stroke="#8e6940" stroke-width="2"/>';
  return (
    '<svg class="final-toy" viewBox="0 0 150 125" aria-hidden="true">' +
    (celebrate ? badge + (game === "flags" ? flag : globe) : practice) +
    "</svg>"
  );
}

function showFinale(host, game, run) {
  const { goal, win, practice, tip } = finaleGames[game];
  const { best, record, celebrate } = finishScore(game, run);
  const scene = document.createElement("div");
  scene.className =
    "final-scene " + (celebrate ? "parade" : "practice") + " " + game;
  const pieces = Array.from({ length: celebrate ? 38 : 10 }, (_, i) => {
    const x = (i * 29 + 7) % 100,
      delay = (i % 9) * 0.09;
    return (
      '<i style="--x:' +
      x +
      "%;--delay:" +
      delay +
      "s;--angle:" +
      i * 37 +
      "deg;--drift:" +
      ((i % 5) - 2) * 23 +
      "px;--color:" +
      ["#ffbe44", "#ed795e", "#52aa9e", "#fff1ce"][i % 4] +
      '"></i>'
    );
  }).join("");
  scene.innerHTML =
    '<div class="final-record"><span>Your score <b>' +
    run.score +
    "</b></span><span>" +
    (record ? "New personal best" : "Personal best") +
    " <b>" +
    best +
    '</b></span></div><div class="paper-shower" aria-hidden="true">' +
    pieces +
    '</div><div class="final-act">' +
    finaleToy(game, celebrate) +
    "<h2>" +
    (celebrate ? win : practice) +
    "</h2><p>" +
    (celebrate
      ? game === "globe"
        ? "You read the world from its edges."
        : game === "numbers"
          ? "You nailed " + run.score + " estimates around the world."
          : game === "words"
            ? "You recognised " + run.score + " phrases by sight and sound."
            : "You put " + run.fixed + " flags back together."
      : tip + " Aim for " + goal + " points next time.") +
    "</p></div>";
  scene.setAttribute("role", "status");
  host.append(scene);
  if (enabled && audio) {
    const melody = celebrate ? [72, 76, 79, 84, 83, 84] : [67, 71, 74, 72];
    melody.forEach((pitch, i) =>
      note(pitch, audio.currentTime + 1.35 + i * 0.13, 0.45, 0.13, 0.12, true),
    );
  }
}
