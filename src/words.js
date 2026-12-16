const wordsCard =
  '<section class="hero words-box"><div class="hero-copy"><div class="label">Language listening game</div><h1>World of <em>Words</em></h1><p>A phrase lands on your desk. Read it, hear it, and find its language on the globe.</p><a class="primary" href="#words">Tune in ' +
  uiIcon("play") +
  '</a></div><div class="words-art" aria-hidden="true"><i>Hola</i><i>やあ</i><i>Salut!</i></div></section>';
const wordsRules =
  '<section id="word-rules"><h2>How to play World of Words</h2><div class="steps"><article><span>♪</span><h3>Tune your ear</h3><p>Read the phrase or replay the original recording as often as you like.</p></article><article><span>✓</span><h3>Name the language</h3><p>A correct guess earns a point. Wrong guesses are free to retry.</p></article><article><span>◎</span><h3>Follow the globe</h3><p>Discover where the phrase is spoken. Your third pass closes the trip.</p></article></div></section>';
let wordRun, wordGlobe, wordClip;
function newWordRun() {
  wordRun = {
    round: 0,
    score: 0,
    passed: 0,
    bag: [],
    seen: new Map(),
    phase: "guess",
  };
  dealWord();
}
function dealWord() {
  const s = wordRun;
  if (!s.bag.length) {
    s.bag = mixed(wordLanguages);
    if (s.bag.at(-1) === s.place)
      [s.bag[0], s.bag[s.bag.length - 1]] = [s.bag.at(-1), s.bag[0]];
  }
  s.place = s.bag.pop();
  let lines = s.seen.get(s.place.voice);
  if (!lines?.length) {
    lines = mixed(s.place.phrases.map((_, i) => i));
    s.seen.set(s.place.voice, lines);
  }
  s.line = lines.pop();
  s.round++;
  s.phase = "guess";
}
function stopWordAudio() {
  if (wordClip) {
    wordClip.onended = null;
    wordClip.onerror = null;
    wordClip.pause();
    wordClip = null;
  }
  setWordDucking(false);
  const listen = document.querySelector("#hear-word");
  if (listen) {
    listen.textContent = "▶ Listen";
    listen.setAttribute("aria-pressed", "false");
  }
}
function leaveWords() {
  stopWordAudio();
  wordGlobe?.stop();
  wordGlobe = null;
}
function hearWord() {
  if (wordClip) {
    stopWordAudio();
    return;
  }
  const s = wordRun,
    button = document.querySelector("#hear-word");
  const clip = new Audio("assets/speech/t-" + s.place.phrases[s.line][2] + ".mp3");
  wordClip = clip;
  setWordDucking(true);
  button.textContent = "■ Stop";
  button.setAttribute("aria-pressed", "true");
  clip.onended = () => {
    if (wordClip === clip) stopWordAudio();
  };
  const failed = () => {
    if (wordClip !== clip) return;
    stopWordAudio();
    document.querySelector("#word-feedback").textContent =
      "Audio unavailable. Try again.";
  };
  clip.onerror = failed;
  clip.play().catch(failed);
}
function openWords() {
  if (!wordRun || wordRun.phase === "done") newWordRun();
  main.innerHTML =
    '<section class="field word-game"><div class="fieldtop"><a class="back" href="#" aria-label="Back to game shelf">' +
    uiIcon("back") +
    ' <span>Shelf</span></a><h1>World of <em>Words</em></h1><div class="hud"><span>Round<b id="word-round"></b></span><span>Passes<b id="word-passes"></b></span><span>Score<b id="word-score"></b></span></div></div>' +
    strikeBar(wordRun.passed, 3, "passes") +
    '<div class="word-board"><div class="word-atlas"><canvas width="360" height="360" role="img" aria-label="Rotating world globe"></canvas><article class="word-postcard"><div class="word-phrase"><strong dir="auto"></strong><button id="hear-word" class="back" aria-pressed="false">▶ Listen</button></div><div class="word-reveal" aria-live="polite"></div></article></div></div><div class="dock"></div></section>';
  wordGlobe = createWordGlobe(main.querySelector("canvas"));
  document.querySelector("#hear-word").onclick = hearWord;
  renderWordRound();
}
const languageKey = (text) =>
  text
    .trim()
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[\s’'-]+/gu, "");
function matchLanguage(answer) {
  let best = answer.length >= 7 ? 2 : 1,
    match = null;
  for (const language of wordLanguages) {
    for (const name of [language.name, ...language.aliases]) {
      const key = languageKey(name);
      if (answer === key) return { language, name, corrected: false };
      if (
        answer.length < 4 ||
        key.length < 4 ||
        Math.abs(key.length - answer.length) > best
      )
        continue;
      const edits = distance(answer, key);
      if (edits > best) continue;
      if (edits < best || match === null) {
        best = edits;
        match = { language, name, corrected: true };
      } else if (match.language !== language) match = { language: null };
    }
  }
  return match?.language ? match : null;
}
function renderWordRound() {
  const s = wordRun,
    p = s.place,
    [line, translation] = p.phrases[s.line],
    guessing = s.phase === "guess";
  const phrase = main.querySelector(".word-phrase strong");
  phrase.textContent = line;
  phrase.lang = p.voice;
  main.querySelector("#word-round").textContent = s.round;
  main.querySelector("#word-passes").textContent = s.passed + " / 3";
  main.querySelector("#word-score").textContent = s.score;
  const result = main.querySelector(".word-reveal"),
    dock = main.querySelector(".dock"),
    canvas = main.querySelector("canvas");
  main.querySelector(".word-atlas").classList.toggle("located", !guessing);
  if (guessing) {
    main.querySelector(".word-postcard").scrollTop = 0;
    result.innerHTML =
      '<div class="word-hint"><small>✦ A little clue</small><p></p></div>';
    result.querySelector("p").textContent = p.hint;
    canvas.setAttribute("aria-label", "Rotating world globe");
    wordGlobe.spin();
    dock.innerHTML =
      '<form><div class="entry"><input aria-label="Language name" placeholder="Which language?" maxlength="70" autocomplete="off" spellcheck="false" required><canvas aria-hidden="true"></canvas></div><button class="primary">Guess ' +
      uiIcon("check") +
      '</button></form><button class="back word-pass">Pass</button><small role="status" id="word-feedback"></small><span class="sr-only" id="correction" role="status"></span>';
    const input = dock.querySelector("input");
    input.focus({ preventScroll: true });
    input.oninput = () => {
      dock.querySelector("#word-feedback").textContent = "";
    };
    dock.querySelector("form").onsubmit = async (e) => {
      e.preventDefault();
      if (s.phase !== "guess" || input.readOnly) return;
      const match = matchLanguage(languageKey(input.value));
      if (match?.corrected) {
        input.readOnly = true;
        dock.querySelector("small").textContent = "";
        dock
          .querySelectorAll("button")
          .forEach((button) => (button.disabled = true));
        await correctSpelling(input, match.name);
        if (!input.isConnected || s !== wordRun || s.phase !== "guess") return;
        input.readOnly = false;
        dock
          .querySelectorAll("button")
          .forEach((button) => (button.disabled = false));
      }
      if (match?.language !== p) {
        dock.querySelector("small").textContent = "Try another language.";
        input.select();
        return;
      }
      s.phase = "correct";
      s.score++;
      stopWordAudio();
      rewardSound();
      renderWordRound();
    };
    dock.querySelector(".word-pass").onclick = () => {
      if (s.phase !== "guess") return;
      s.passed++;
      s.phase = "passed";
      if (s.passed === 3) finishScore("words", s);
      stopWordAudio();
      renderWordRound();
      markMiss(s.passed, "passes");
    };
  } else {
    canvas.setAttribute("aria-label", "Globe turning to " + p.pin);
    wordGlobe.locate(p);
    result.innerHTML =
      "<small>" +
      (s.phase === "correct" ? "Correct · +1 point" : "Phrase revealed") +
      "</small><h2>" +
      p.name +
      "</h2><i>“" +
      translation +
      "”</i><p><b>Spoken in</b> " +
      p.places +
      "</p><p>" +
      p.fact +
      "</p><small>Globe pin · " +
      p.pin +
      "</small>";
    dock.innerHTML =
      '<button class="primary word-next">' +
      (s.passed === 3 ? "See score" : "Next phrase") +
      ' →</button><small role="status" id="word-feedback"></small>';
    dock.querySelector("button").onclick = () => {
      stopWordAudio();
      if (s.passed === 3) {
        s.phase = "done";
        wordGlobe.stop();
        showFinale(main.querySelector(".word-board"), "words", s);
        main.querySelector("#hear-word").disabled = true;
        dock.innerHTML =
          '<button class="primary">Play again ' + uiIcon("spin") + "</button>";
        dock.querySelector("button").onclick = openWords;
      } else {
        dealWord();
        renderWordRound();
      }
    };
  }
}
