const LAST_MIN = 0.34;
const TRACK_MAX = 0.4;
const TRACK_MIN = -0.22;
const GAP_OK = 4;
const ctx = document.createElement('canvas').getContext('2d');

function breakLines(words, size, space, max) {
  const n = words.length;
  const best = Array(n + 1).fill(Infinity), next = Array(n + 1).fill(n);
  best[n] = 0;
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j <= n; j++) {
      const t = words.slice(i, j).join(' '), w = size(t), slack = max - w;
      if (slack < t.length * TRACK_MIN) break;
      let cost;
      if (j === n) cost = w < max * LAST_MIN ? 2000 + (LAST_MIN - w / max) * 2000 : 0;
      else {
        const gap = Math.max(0, slack - t.length * TRACK_MAX) / Math.max(1, j - i - 1) / space;
        cost = gap ** 2 * 6 + gap ** 3 * 4 + (slack / t.length) ** 2;
      }
      if (cost + best[j] < best[i]) { best[i] = cost + best[j]; next[i] = j; }
    }
    if (best[i] === Infinity) { best[i] = best[i + 1] + 5000; next[i] = i + 1; }
  }
  const lines = [];
  for (let i = 0; i < n; i = next[i]) lines.push(words.slice(i, next[i]).join(' '));
  return lines;
}

function layout(text, max, size) {
  const lines = breakLines(text.split(' '), size, size(' '), max);
  let worst = size(lines.at(-1)) < max * LAST_MIN ? 50 : 0;
  const rows = lines.map((t, i) => {
    const last = i === lines.length - 1, slack = max - size(t);
    const track = Math.max(TRACK_MIN, Math.min(last ? 0 : TRACK_MAX, (slack - 0.5) / t.length));
    if (!last) worst = Math.max(worst, (slack - track * t.length) / Math.max(1, t.split(' ').length - 1));
    return { t, track };
  });
  return { max, rows, worst };
}

export function justify(p, texts, [large, small]) {
  const style = getComputedStyle(p);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const base = parseFloat(style.letterSpacing) || 0;
  const size = t => ctx.measureText(t).width + base * t.length;
  return [...p.children].map((el, k) => {
    let fit = layout(texts[k], large, size);
    if (fit.worst > GAP_OK) {
      const narrow = layout(texts[k], small, size);
      if (narrow.worst < fit.worst) fit = narrow;
    }
    el.style.width = `${fit.max}px`;
    el.replaceChildren(...fit.rows.map(({ t, track }) => {
      const row = document.createElement('span');
      row.className = 'point-row';
      row.textContent = t;
      row.style.letterSpacing = `${(base + track).toFixed(3)}px`;
      return row;
    }));
    return fit;
  });
}
