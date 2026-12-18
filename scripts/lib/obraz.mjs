import sharp from "sharp";

export async function raw(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

// Tło = piksele podobne do koloru tła, połączone z brzegiem obrazu (flood fill).
export function usunTlo({ data, w, h }, bg, tol) {
  const bgMask = new Uint8Array(w * h);
  const stack = [];
  const podobny = (i) => {
    const p = i * 4;
    return Math.abs(data[p] - bg[0]) + Math.abs(data[p + 1] - bg[1]) + Math.abs(data[p + 2] - bg[2]) <= tol;
  };
  const dodaj = (x, y) => {
    const i = y * w + x;
    if (!bgMask[i] && podobny(i)) { bgMask[i] = 1; stack.push(i); }
  };
  for (let x = 0; x < w; x++) { dodaj(x, 0); dodaj(x, h - 1); }
  for (let y = 0; y < h; y++) { dodaj(0, y); dodaj(w - 1, y); }
  while (stack.length) {
    const i = stack.pop(); const x = i % w; const y = (i - x) / w;
    if (x > 0) dodaj(x - 1, y); if (x < w - 1) dodaj(x + 1, y);
    if (y > 0) dodaj(x, y - 1); if (y < h - 1) dodaj(x, y + 1);
  }
  // Brzeg: piksel pierwszego planu obok tła dostaje półprzezroczystość (usuwa białą obwódkę).
  for (let i = 0; i < w * h; i++) {
    if (bgMask[i]) { data[i * 4 + 3] = 0; continue; }
    const x = i % w; const y = (i - x) / w;
    const sasiad = (x > 0 && bgMask[i - 1]) || (x < w - 1 && bgMask[i + 1]) || (y > 0 && bgMask[i - w]) || (y < h - 1 && bgMask[i + w]);
    if (sasiad) data[i * 4 + 3] = 120;
  }
  return bgMask;
}

// Zostawia tylko duże spójne kawałki w obszarze (usuwa strzępy sąsiednich póz i plamki tła).
export function czysc({ data, w }, x0, y0, x1, y1, prog = 0.03) {
  const sw = x1 - x0, sh = y1 - y0;
  const etykieta = new Int32Array(sw * sh);
  const pola = [0];
  for (let sy = 0; sy < sh; sy++) for (let sx = 0; sx < sw; sx++) {
    const si = sy * sw + sx;
    if (etykieta[si] || data[((y0 + sy) * w + x0 + sx) * 4 + 3] === 0) continue;
    const id = pola.length; pola.push(0);
    const stos = [si]; etykieta[si] = id;
    while (stos.length) {
      const cur = stos.pop(); pola[id]++;
      const cx = cur % sw, cy = (cur - cx) / sw;
      for (const [nx, ny] of [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]]) {
        if (nx < 0 || ny < 0 || nx >= sw || ny >= sh) continue;
        const ni = ny * sw + nx;
        if (!etykieta[ni] && data[((y0 + ny) * w + x0 + nx) * 4 + 3] > 0) { etykieta[ni] = id; stos.push(ni); }
      }
    }
  }
  const max = Math.max(...pola);
  for (let sy = 0; sy < sh; sy++) for (let sx = 0; sx < sw; sx++) {
    const id = etykieta[sy * sw + sx];
    if (id && pola[id] < max * prog) data[((y0 + sy) * w + x0 + sx) * 4 + 3] = 0;
  }
}

// Usuwa jasne ślady na krawędziach (biała obwódka, "ząbki" przy kokardach): brzegowy piksel, który jest wyraźnie jaśniejszy od koloru
// wnętrza obok niego, uznajemy za ślad po białym tle i kasujemy (kilka przebiegów); pozostałym brzegowym pikselom wyrównujemy jasność do wnętrza.
// Prawdziwa biel (broda, śnieżynka) zostaje, bo wnętrze obok też jest białe, więc różnicy nie ma.
// Czy piksel to mieszanka koloru wnętrza (ref) z bielą? Wtedy „ile bieli” wychodzi podobnie w każdym kanale.
// Połysk lub jaśniejszy element rysunku (np. złota kokarda) takiego wzoru nie ma i zostaje.
function mieszankaZBielą(data, p, ref) {
  const a = [];
  for (let c = 0; c < 3; c++) {
    const mian = 255 - ref[c];
    if (mian < 25) continue;
    a.push((data[p + c] - ref[c]) / mian);
  }
  if (a.length < 2) return false;
  const sr = a.reduce((s, v) => s + v, 0) / a.length;
  const rozrzut = Math.max(...a) - Math.min(...a);
  return sr >= 0.2 && rozrzut <= 0.28;
}

export function usunSlady({ data, w, h }, { przebiegi = 3, prog = 28 } = {}) {
  const jas = (p) => 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  const przezr = (i) => data[i * 4 + 3] < 40;
  for (let pass = 0; pass < przebiegi; pass++) {
    // odległość od przezroczystości: 1 = brzeg, ≥3 = wnętrze
    const dist = new Uint8Array(w * h).fill(255);
    const kol = [];
    for (let i = 0; i < w * h; i++) if (przezr(i)) { dist[i] = 0; kol.push(i); }
    for (let k = 0; k < kol.length; k++) {
      const i = kol[k]; if (dist[i] >= 3) continue;
      const x = i % w, y = (i - x) / w;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx;
        if (dist[ni] === 255) { dist[ni] = dist[i] + 1; kol.push(ni); }
      }
    }
    const kasuj = [];
    const wyrownaj = [];
    for (let i = 0; i < w * h; i++) {
      if (dist[i] !== 1 && dist[i] !== 2) continue;
      const x = i % w, y = (i - x) / w;
      let r = 0, g = 0, b = 0, n = 0;
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx;
        if (dist[ni] >= 3 && dist[ni] !== 255 && !przezr(ni)) { r += data[ni * 4]; g += data[ni * 4 + 1]; b += data[ni * 4 + 2]; n++; }
      }
      if (n < 6) continue;
      const ref = [r / n, g / n, b / n];
      const refJas = 0.299 * ref[0] + 0.587 * ref[1] + 0.114 * ref[2];
      const roznica = jas(i * 4) - refJas;
      if (roznica > prog && mieszankaZBielą(data, i * 4, ref)) kasuj.push(i);
      else if (roznica > 10 && dist[i] === 1) wyrownaj.push([i, ref]);
    }
    for (const i of kasuj) data[i * 4 + 3] = 0;
    for (const [i, ref] of wyrownaj) { for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.round((data[i * 4 + c] + ref[c]) / 2); }
    if (!kasuj.length) break;
  }
}

export function bbox({ data, w }, x0, y0, x1, y1) {
  let minX = x1, minY = y1, maxX = x0, maxY = y0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (data[(y * w + x) * 4 + 3] > 0) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  return maxX < minX ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

export async function wytnij(img, box) {
  return sharp(img.data, { raw: { width: img.w, height: img.h, channels: 4 } })
    .extract({ left: box.x, top: box.y, width: box.w, height: box.h }).png().toBuffer();
}


// Usuwa zamknięte białe "dziurki" (np. w pętli kokardki i zawieszki), których nie dosięga wypełnianie od brzegu.
// Działa tylko w ramce: ułamki szerokości/wysokości obrazu [x0, y0, x1, y1]. Rusza tylko bardzo jasne piksele (każdy kanał ≥ 215).
export function dziurki({ data, w, h }, [fx0, fy0, fx1, fy1] = [0, 0, 1, 1], maxPole = 0.01, jasnyPiksel = null) {
  const x0 = Math.floor(fx0 * w), x1 = Math.ceil(fx1 * w), y0 = Math.floor(fy0 * h), y1 = Math.ceil(fy1 * h);
  const biel = (x, y) => { const p = (y * w + x) * 4; return data[p + 3] > 0 && (jasnyPiksel ? jasnyPiksel(data[p], data[p + 1], data[p + 2]) : data[p] >= 215 && data[p + 1] >= 215 && data[p + 2] >= 215); };
  const widziany = new Uint8Array(w * h);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (widziany[y * w + x] || !biel(x, y)) continue;
    const skladowa = [y * w + x]; widziany[y * w + x] = 1;
    for (let k = 0; k < skladowa.length; k++) {
      const cx = skladowa[k] % w, cy = (skladowa[k] - cx) / w;
      for (const [nx, ny] of [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]]) {
        if (nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || widziany[ny * w + nx] || !biel(nx, ny)) continue;
        widziany[ny * w + nx] = 1; skladowa.push(ny * w + nx);
      }
    }
    if (skladowa.length < maxPole * w * h) for (const i of skladowa) data[i * 4 + 3] = 0;
  }
}
