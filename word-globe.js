// A textured orthographic sphere. Cache surface coordinates while the globe spins;
// only changing latitude during a reveal requires recomputing the projection.
let earthPixels;
function loadEarthPixels() {
  // Paint the map once, then wrap it around the spinning sphere.
  if (earthPixels) return earthPixels;
  const surface = document.createElement("canvas"),
    w = (surface.width = 2048),
    h = (surface.height = 1024);
  const g = surface.getContext("2d"),
    { scale, translate } = atlas.transform;
  const arcs = atlas.arcs.map((points) => {
    let x = 0,
      y = 0;
    return points.map(([dx, dy]) => [
      (((x += dx) * scale[0] + translate[0] + 180) * w) / 360,
      ((90 - (y += dy) * scale[1] - translate[1]) * h) / 180,
    ]);
  });
  const land = new Path2D();
  for (const feature of atlas.objects.land.geometries) {
    for (const polygon of feature.type === "Polygon"
      ? [feature.arcs]
      : feature.arcs) {
      for (const ring of polygon) {
        let start = true;
        for (const id of ring) {
          const points = id < 0 ? arcs[~id].slice().reverse() : arcs[id];
          for (const [x, y] of points) {
            if (start) land.moveTo(x, y);
            else land.lineTo(x, y);
            start = false;
          }
        }
        land.closePath();
      }
    }
  }
  const sea = g.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, "#98f4e8");
  sea.addColorStop(0.55, "#44c5eb");
  sea.addColorStop(1, "#427dd9");
  g.fillStyle = sea;
  g.fillRect(0, 0, w, h);
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = "#efffff40";
  g.lineWidth = 2;
  for (let i = 0; i < 12; i++) g.strokeRect((i * w) / 12, 0, w / 12, h);
  for (let i = 0; i < 6; i++) g.strokeRect(0, (i * h) / 6, w, h / 6);
  g.strokeStyle = "#e2ffff9c";
  g.lineWidth = 4;
  for (let i = 0; i < 145; i++) {
    const x = (i * 389) % w,
      y = 80 + ((i * 137) % 850);
    g.beginPath();
    g.moveTo(x, y);
    for (let j = 0; j < 3; j++)
      g.quadraticCurveTo(x + 6 + 12 * j, y + 7, x + 12 + 12 * j, y);
    g.stroke();
  }
  for (const [width, color, dy] of [
    [22, "#a1f6e880", 2],
    [13, "#14869b", 6],
    [11, "#ffe296", 2],
    [6, "#fff4b4", 0],
  ]) {
    g.save();
    g.translate(0, dy);
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke(land);
    g.restore();
  }
  const grass = g.createLinearGradient(0, 0, 0, h);
  for (const [t, c] of [
    [0, "#fffbdc"],
    [0.22, "#b3eb69"],
    [0.5, "#63d68b"],
    [0.76, "#c6ed66"],
    [0.86, "#fffde3"],
  ])
    grass.addColorStop(t, c);
  g.fillStyle = grass;
  g.fill(land, "evenodd");
  earthPixels = Promise.resolve(g.getImageData(0, 0, w, h));
  return earthPixels;
}
function createWordGlobe(canvas) {
  const size = 512,
    radius = 237,
    center = size / 2,
    rad = Math.PI / 180;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d"),
    out = ctx.createImageData(size, size);
  const u = new Float32Array(size * size),
    row = new Uint32Array(size * size),
    light = new Float32Array(size * size);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let texture,
    lat = 16,
    lon = -22,
    cachedLat = NaN,
    flight,
    locked = false,
    stopped = false,
    frame,
    last = 0;
  function project() {
    const sin = Math.sin(lat * rad),
      cos = Math.cos(lat * rad);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const i = y * size + x,
          a = (x + 0.5 - center) / radius,
          b = (center - y - 0.5) / radius,
          d = a * a + b * b;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d);
        u[i] =
          (Math.atan2(a, z * cos - b * sin) / (2 * Math.PI)) * texture.width;
        const v = 0.5 - Math.asin(b * cos + z * sin) / Math.PI;
        row[i] =
          Math.min(texture.height - 1, Math.floor(v * texture.height)) *
          texture.width;
        light[i] = 0.84 + 0.2 * Math.max(0, -0.35 * a + 0.43 * b + 0.83 * z);
        out.data[i * 4 + 3] = Math.min(255, (1 - Math.sqrt(d)) * radius * 255);
      }
    cachedLat = lat;
  }
  function paint(now) {
    if (stopped || !texture || !canvas.isConnected) return;
    const dt = now - last;
    if (dt >= 33 || reduced || locked) {
      if (flight) {
        const t = reduced ? 1 : Math.min(1, (now - flight.start) / 1450),
          k = t * t * (3 - 2 * t);
        lat = flight.lat + (flight.endLat - flight.lat) * k;
        lon = flight.lon + flight.delta * k;
        if (t === 1) {
          locked = true;
          flight = null;
        }
      } else if (!locked && !reduced)
        lon = (lon + Math.min(dt, 90) * 0.005) % 360;
      if (cachedLat !== lat) project();
      const offset = (lon / 360 + 0.5) * texture.width + texture.width * 2;
      for (let i = 0; i < u.length; i++) {
        const shade = light[i];
        if (!shade) continue;
        const j = 4 * (row[i] + (Math.floor(u[i] + offset) % texture.width));
        for (let c = 0; c < 3; c++)
          out.data[i * 4 + c] = texture.data[j + c] * shade;
      }
      ctx.putImageData(out, 0, 0);
      const circle = (x, y, r, color) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      };
      ctx.lineCap = "round";
      for (const [width, color] of [
        [15, "#284761"],
        [9, "#fff1bd"],
      ]) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.arc(center, center, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = "#ffffff99";
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(center, center, radius - 23, 3.68, 4.14);
      ctx.stroke();
      circle(157, 54, 6, "#ffffffbb");
      if (locked) {
        ctx.save();
        ctx.translate(center, center);
        ctx.fillStyle = "#1a485750";
        ctx.beginPath();
        ctx.ellipse(0, 1, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-8, -11, -29, -32, -29, -48);
        ctx.arc(0, -48, 29, Math.PI, Math.PI * 2);
        ctx.bezierCurveTo(29, -32, 8, -11, 0, 0);
        ctx.fillStyle = "#ff6259";
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#603449";
        ctx.stroke();
        circle(0, -48, 12, "#fff7cf");
        ctx.restore();
      }
      last = now;
    }
    if (!locked && !reduced) frame = requestAnimationFrame(paint);
  }
  function redraw() {
    cancelAnimationFrame(frame);
    last = -100;
    paint(performance.now());
  }
  loadEarthPixels()
    .then((t) => {
      texture = t;
      redraw();
    })
    .catch(() =>
      canvas.setAttribute("aria-label", "Globe imagery unavailable"),
    );
  return {
    spin() {
      locked = false;
      flight = null;
      redraw();
    },
    locate(p) {
      locked = false;
      flight = {
        start: performance.now(),
        lat,
        lon,
        endLat: p.lat,
        delta: ((((p.lon - lon + 540) % 360) + 360) % 360) - 180,
      };
      redraw();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
    },
  };
}
