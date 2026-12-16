// Sample both numerals so the particles begin and settle inside their strokes.
function morphText(
  digit,
  source,
  target,
  font = "600 30px Inter",
  duration = 950,
) {
  return new Promise((resolve) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return resolve();
    const canvas = digit.querySelector("canvas"),
      ctx = canvas.getContext("2d");
    if (!ctx) return resolve();
    const { width: w, height: h } = canvas;
    function glyph(text) {
      ctx.clearRect(0, 0, w, h);
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      ctx.fillText(text, w / 2, h / 2, w - 10);
      const pixels = ctx.getImageData(0, 0, w, h).data,
        points = [];
      for (let y = 1; y < h; y += 2)
        for (let x = 1; x < w; x += 2)
          if (pixels[(y * w + x) * 4 + 3] > 110) points.push([x, y]);
      return points;
    }
    const from = glyph(source),
      to = glyph(target);
    if (!from.length || !to.length) return resolve();
    const dust = to.map(([x, y], i) => {
      const [a, b] = from[i % from.length],
        angle = Math.random() * Math.PI * 2,
        r = 10 + Math.random() * 26;
      return { a, b, x, y, dx: r * Math.cos(angle), dy: r * Math.sin(angle) };
    });
    digit.classList.add("burst");
    const start = performance.now();
    function frame(now) {
      if (!digit.isConnected) return resolve();
      const t = Math.min(1, (now - start) / duration),
        spread = Math.sin(Math.PI * t),
        mix = t * t * (3 - 2 * t);
      ctx.clearRect(0, 0, w, h);
      for (const p of dust) {
        ctx.fillStyle = t > 0.2 && t < 0.75 ? "#ffe4a7" : "#e1fbd8";
        ctx.fillRect(
          p.a + (p.x - p.a) * mix + p.dx * spread,
          p.b + (p.y - p.b) * mix + p.dy * spread,
          1.9,
          1.9,
        );
      }
      if (t < 1) requestAnimationFrame(frame);
      else {
        digit.classList.remove("burst");
        resolve();
      }
    }
    requestAnimationFrame(frame);
  });
}

function animatePoints(digit) {
  return morphText(digit, "1", "0.5");
}
async function correctSpelling(input, name) {
  const entry = input.parentElement,
    canvas = entry.querySelector("canvas"),
    original = input.value;
  canvas.width = Math.max(80, Math.round(input.clientWidth));
  canvas.height = Math.round(input.clientHeight);
  document.querySelector("#correction").textContent =
    "Spelling corrected to " + name;
  input.value = name;
  await morphText(entry, original, name, "500 19px Inter", 900);
  await new Promise((done) => setTimeout(done, 450));
}
const music = document.querySelector("#music");
let audio,
  volume,
  reverb,
  timbre,
  beat,
  step = 0,
  enabled = false,
  manual = false;
const tempo = 106;
const beatSeconds = 60 / tempo;
const phrases = [
  [
    [48, 55, 64],
    [72, 76, 79, 76, 74],
  ],
  [
    [53, 60, 69],
    [77, 81, 79, 76, 72],
  ],
  [
    [50, 57, 65],
    [74, 77, 81, 77, 76],
  ],
  [
    [55, 62, 71],
    [74, 71, 67, 69, 71],
  ],
  [
    [48, 55, 64],
    [76, 79, 84, 83, 79],
  ],
  [
    [57, 64, 72],
    [81, 79, 76, 72, 74],
  ],
  [
    [53, 60, 69],
    [77, 76, 72, 69, 72],
  ],
  [
    [55, 62, 71],
    [74, 79, 77, 74, 71],
  ],
];
function setupAudio() {
  audio = new AudioContext();
  volume = audio.createGain();
  volume.gain.value = 0;
  volume.connect(audio.destination);
  reverb = audio.createConvolver();
  const length = Math.floor(audio.sampleRate * 1.1),
    buffer = audio.createBuffer(2, length, audio.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++)
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3.4);
  }
  reverb.buffer = buffer;
  const wet = audio.createGain();
  wet.gain.value = 0.14;
  reverb.connect(wet).connect(volume);
  timbre = audio.createPeriodicWave(
    new Float32Array(7),
    new Float32Array([0, 1, 0.42, 0.14, 0.07, 0.025, 0.01]),
  );
}
function note(pitch, time, length, gain, pan, piano) {
  const osc = audio.createOscillator(),
    env = audio.createGain(),
    stereo = audio.createStereoPanner();
  if (piano) osc.setPeriodicWave(timbre);
  else osc.type = "sine";
  osc.frequency.value = 440 * Math.pow(2, (pitch - 69) / 12);
  stereo.pan.value = pan;
  env.gain.setValueAtTime(0.0001, time);
  env.gain.exponentialRampToValueAtTime(gain, time + (piano ? 0.022 : 0.95));
  env.gain.exponentialRampToValueAtTime(0.0001, time + length);
  osc.connect(env).connect(stereo);
  stereo.connect(volume);
  stereo.connect(reverb);
  osc.start(time);
  osc.stop(time + length + 0.02);
  voices.add(osc);
  osc.onended = () => {
    voices.delete(osc);
    osc.disconnect();
    env.disconnect();
    stereo.disconnect();
  };
}
function playPhrase() {
  const [chord, melody] = phrases[step++ % phrases.length],
    start = audio.currentTime + 0.05;
  // A walking bass, offbeat plucked chords and a pitched wooden-mallet line.
  [0, 2].forEach((b, i) =>
    note(
      chord[0] + i * 7 - 12,
      start + b * beatSeconds,
      0.52,
      0.22,
      -0.15,
      true,
    ),
  );
  [1, 3].forEach((b) =>
    chord.forEach((pitch, i) =>
      note(pitch, start + b * beatSeconds + i * 0.018, 0.26, 0.06, 0.28, true),
    ),
  );
  [0, 0.68, 1.5, 2.67, 3.35].forEach((b, i) => {
    const when = start + b * beatSeconds;
    note(melody[i], when, 0.5, 0.17, Math.sin(i + step) * 0.35, true);
    note(melody[i] + 19, when, 0.085, 0.035, 0.18, true);
  });
}
function rewardSound() {
  if (!enabled || !audio) return;
  [72, 76, 79].forEach((pitch, i) =>
    note(pitch, audio.currentTime + i * 0.09, 0.32, 0.12, 0.12, true),
  );
}
let playingTrack = "",
  requestedTrack = "",
  trackTimer;
const voices = new Set();
function workshopBar() {
  const chords = [
    [55, 59, 62],
    [60, 64, 67],
    [57, 60, 64],
    [62, 66, 69],
  ];
  const tune = [
    [79, 74, 71, 74],
    [76, 79, 84, 79],
    [81, 76, 72, 76],
    [78, 74, 69, 74],
  ];
  const bar = step++ % 4,
    t = audio.currentTime + 0.035,
    b = 0.48;
  // A lilting three-beat music-box waltz with a short plucked bass.
  note(chords[bar][0] - 12, t, 0.43, 0.22, -0.1, true);
  for (const offset of [1, 2])
    chords[bar].forEach((m, i) =>
      note(m, t + offset * b + i * 0.025, 0.24, 0.07, 0.2, true),
    );
  [0, 0.75, 1.5, 2.25].forEach((offset, i) => {
    note(tune[bar][i], t + offset * b, 0.45, 0.16, -0.2, true);
    note(tune[bar][i] + 12, t + offset * b, 0.15, 0.035, 0.4, true);
  });
}
let wordDucked = false;
function trackVolume(track) {
  return wordDucked ? 0 : track === "words" ? 0.16 : 0.34;
}
function setWordDucking(active) {
  if (wordDucked === active) return;
  wordDucked = active;
  if (!volume || !enabled || !beat) return;
  const now = audio.currentTime;
  volume.gain.cancelScheduledValues(now);
  volume.gain.setTargetAtTime(
    trackVolume(playingTrack),
    now,
    active ? 0.018 : 0.12,
  );
}
function wordsBar() {
  const tones = [
      [50, 57, 64],
      [47, 54, 62],
      [43, 55, 62],
      [45, 52, 59],
    ][step++ % 4],
    now = audio.currentTime + 0.05;
  tones.forEach((pitch, i) =>
    note(pitch, now + i * 0.18, 3.8, 0.065, -0.35 + i * 0.35, false),
  );
  note(tones[2] + 12, now + 1.4, 1.3, 0.06, 0.25, true);
}
// Syncopated bass, offbeat chords and a short mallet melody.
function countBar() {
  const i = step++ % 4,
    t = audio.currentTime + 0.04;
  const root = [48, 45, 41, 43][i],
    chord = [
      [64, 67, 71],
      [60, 64, 67],
      [57, 60, 64],
      [59, 62, 65],
    ][i];
  const tune = [
    [76, 79, 83, 81],
    [76, 72, 74, 76],
    [69, 72, 76, 79],
    [74, 71, 67, 74],
  ][i];
  [0, 0.77, 1.33].forEach((a, j) =>
    note(root + (j === 1 ? 7 : 0), t + a, 0.35, 0.17, -0.16, true),
  );
  for (const a of [0.28, 1.06, 1.84])
    chord.forEach((p, j) =>
      note(p, t + a + j * 0.012, 0.19, 0.065, 0.28, true),
    );
  [0, 0.53, 0.8, 1.58].forEach((a, j) =>
    note(tune[j], t + a, 0.36, 0.12, -0.28, true),
  );
}
function gameTrack(hash) {
  if (hash === "#numbers") return "numbers";
  return hash === "#words"
    ? "words"
    : hash === "#flags"
      ? "workshop"
      : hash === "#play"
        ? "globe"
        : "";
}
function fadeOut() {
  clearInterval(beat);
  beat = null;
  clearTimeout(trackTimer);
  trackTimer = null;
  if (!volume) return;
  const now = audio.currentTime;
  volume.gain.cancelAndHoldAtTime(now);
  volume.gain.linearRampToValueAtTime(0, now + 0.25);
  for (const voice of voices) voice.stop(now + 0.26);
}
function cueTrack(track) {
  if (!track || (requestedTrack === track && (beat || trackTimer))) return;
  requestedTrack = track;
  fadeOut();
  function begin() {
    trackTimer = null;
    if (!enabled || requestedTrack !== track) return;
    playingTrack = track;
    step = 0;
    volume.gain.cancelAndHoldAtTime(audio.currentTime);
    volume.gain.linearRampToValueAtTime(
      trackVolume(track),
      audio.currentTime + 0.4,
    );
    const workshop = track === "workshop",
      bar =
        track === "numbers"
          ? countBar
          : track === "words"
            ? wordsBar
            : workshop
              ? workshopBar
              : playPhrase;
    bar();
    beat = setInterval(
      bar,
      track === "numbers"
        ? 2120
        : track === "words"
          ? 4200
          : workshop
            ? 1440
            : beatSeconds * 4000,
    );
  }
  if (playingTrack && playingTrack !== track)
    trackTimer = setTimeout(begin, 2750);
  else begin();
}
window.addEventListener("hashchange", () => {
  const track = gameTrack(location.hash);
  if (enabled && audio?.state === "running" && track) cueTrack(track);
  else if (!track && (trackTimer || beat)) {
    fadeOut();
    requestedTrack = "";
  }
});
async function setMusic(on, preferred) {
  enabled = on;
  if (on) {
    try {
      if (!audio) setupAudio();
      await audio.resume();
      if (!enabled) return;
      cueTrack(
        preferred || gameTrack(location.hash) || playingTrack || "globe",
      );
    } catch {
      enabled = false;
    }
  } else {
    fadeOut();
    requestedTrack = "";
  }
  music.textContent = "♫ Music " + (enabled ? "on" : "off");
  music.setAttribute("aria-pressed", String(enabled));
}
music.onclick = () => {
  manual = true;
  setMusic(!enabled);
};
document.addEventListener("click", (e) => {
  const control = e.target.closest(
    'a[href="#play"],a[href="#flags"],a[href="#words"],a[href="#numbers"],.count-game button,.word-game button,.field form,.flag-game button',
  );
  if (!manual && !enabled && control) setMusic(true, gameTrack(control.hash));
});
document.addEventListener("keydown", () => {
  if (gameTrack(location.hash) && !manual && !enabled) setMusic(true);
});

const crossPath =
  "M7 15 15 7 26 18 37 7 45 15 34 26 45 37 37 45 26 34 15 45 7 37 18 26Z";
function strikeBar(used, total = 3, label = "misses") {
  return (
    '<div class="strike-bar" role="img" aria-label="' +
    used +
    " of " +
    total +
    " " +
    label +
    '">' +
    Array.from({ length: total }, (_, i) => i)
      .map(
        (i) =>
          `<div class="strike ${i < used ? "filled" : ""}"><svg viewBox="0 0 52 56"><path d="${crossPath}" transform="translate(0 4)"/><path d="${crossPath}"/></svg></div>`,
      )
      .join("") +
    "</div>"
  );
}
function markMiss(used, label = "misses") {
  const bar = main.querySelector(".strike-bar"),
    block = bar.children[used - 1];
  bar.setAttribute(
    "aria-label",
    used + " of " + bar.children.length + " " + label,
  );
  block.classList.add("filled", "pop");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 36; i++) {
    const chip = document.createElement("i"),
      angle = i * 2.4,
      r = 32 + Math.random() * 65,
      x = ((i % 9) - 4) * 3;
    block.append(chip);
    chip.animate(
      [
        {
          transform:
            "translate(" +
            Math.cos(angle) * r +
            "px," +
            Math.sin(angle) * r +
            "px) rotate(180deg)",
          opacity: 0,
        },
        { opacity: 1, offset: 0.35 },
        {
          transform: "translate(" + x + "px," + (i % 2 ? x : -x) + "px)",
          opacity: 1,
        },
      ],
      { duration: 420, delay: i * 5, easing: "ease-in" },
    ).onfinish = () => chip.remove();
  }
}
