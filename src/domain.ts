export type Pattern = "orbita" | "fenda" | "onda" | "grade";
export type Format = "portrait" | "square" | "landscape";
export type Poster = {
  name: string;
  title: string;
  subtitle: string;
  caption: string;
  pattern: Pattern;
  format: Format;
  paper: string;
  ink: string;
  primary: string;
  accent: string;
  density: number;
  rotation: number;
  seed: number;
};
export type History = { current: Poster; past: Poster[]; future: Poster[] };
export type Print = { id: number; poster: Poster };
export const patterns: { id: Pattern; name: string; description: string }[] = [
  { id: "orbita", name: "Órbita", description: "Elipses que se encontram." },
  { id: "fenda", name: "Fenda", description: "Um corte muda o espaço." },
  { id: "onda", name: "Onda", description: "Repetição em movimento." },
  { id: "grade", name: "Mosaico", description: "O acaso encontra a ordem." },
];
export const formats: Record<
  Format,
  { name: string; width: number; height: number }
> = {
  portrait: { name: "Vertical", width: 800, height: 1000 },
  square: { name: "Quadrado", width: 900, height: 900 },
  landscape: { name: "Horizontal", width: 1200, height: 800 },
};
export const palettes = [
  {
    name: "Elétrico",
    paper: "#efebff",
    ink: "#23202f",
    primary: "#ff5c35",
    accent: "#743ee5",
  },
  {
    name: "Solar",
    paper: "#fce8a2",
    ink: "#382c24",
    primary: "#e44332",
    accent: "#355f50",
  },
  {
    name: "Maré",
    paper: "#d7efe9",
    ink: "#132b43",
    primary: "#2465d9",
    accent: "#ed693f",
  },
  {
    name: "Noturno",
    paper: "#211e35",
    ink: "#f4eddf",
    primary: "#b9e85c",
    accent: "#9368df",
  },
  {
    name: "Rosa seco",
    paper: "#f2d2d9",
    ink: "#40273b",
    primary: "#a22b43",
    accent: "#52695d",
  },
  {
    name: "Tinta",
    paper: "#f0eee5",
    ink: "#202020",
    primary: "#202020",
    accent: "#b7b2a3",
  },
];
const base: Poster = {
  title: "ENTRE\nFORMAS",
  subtitle: "Encontro de arte e novas ideias",
  caption: "24—26 OUT / CASA ABERTA · EDIÇÃO FICTÍCIA",
  pattern: "orbita",
  format: "portrait",
  ...palettes[0],
  name: "Entre formas",
  density: 7,
  rotation: -24,
  seed: 7,
};
export const presets: Poster[] = [
  base,
  {
    ...base,
    ...palettes[3],
    name: "Outra frequência",
    title: "OUTRA\nFREQUÊNCIA",
    subtitle: "Escuta, experimentação e presença",
    caption: "08 NOV / SALA 04 · EVENTO FICTÍCIO",
    pattern: "onda",
    density: 6,
    rotation: 12,
    seed: 12,
  },
  {
    ...base,
    ...palettes[1],
    name: "Sol de dentro",
    title: "SOL DE\nDENTRO",
    subtitle: "Feira de gravura e pequenos encontros",
    caption: "16 NOV / PÁTIO DO SOL · EVENTO FICTÍCIO",
    pattern: "grade",
    density: 5,
    rotation: 0,
    seed: 3,
  },
  {
    ...base,
    ...palettes[2],
    name: "Novo espaço",
    title: "NOVO\nESPAÇO",
    subtitle: "Mostra de arquitetura imaginada",
    caption: "02 DEZ / GALERIA LESTE · EVENTO FICTÍCIO",
    pattern: "fenda",
    density: 8,
    rotation: 15,
    seed: 4,
  },
  {
    ...base,
    ...palettes[4],
    name: "Sem pressa",
    title: "SEM\nPRESSA",
    subtitle: "Um domingo para olhar de novo",
    caption: "20 NOV / JARDIM INTERNO · EVENTO FICTÍCIO",
    pattern: "orbita",
    density: 5,
    rotation: 35,
    seed: 9,
  },
  {
    ...base,
    ...palettes[5],
    name: "Matéria viva",
    title: "MATÉRIA\nVIVA",
    subtitle: "Papel, tinta e possibilidades",
    caption: "12 DEZ / OFICINA 03 · EVENTO FICTÍCIO",
    pattern: "grade",
    density: 6,
    rotation: 0,
    seed: 20,
  },
];
export function change(h: History, patch: Partial<Poster>): History {
  const next = { ...h.current, ...patch };
  if (JSON.stringify(next) === JSON.stringify(h.current)) return h;
  return {
    current: next,
    past: [...h.past, { ...h.current }].slice(-40),
    future: [],
  };
}
export const undo = (h: History): History =>
  !h.past.length
    ? h
    : {
        current: h.past.at(-1)!,
        past: h.past.slice(0, -1),
        future: [{ ...h.current }, ...h.future].slice(0, 40),
      };
export const redo = (h: History): History =>
  !h.future.length
    ? h
    : {
        current: h.future[0],
        past: [...h.past, { ...h.current }].slice(-40),
        future: h.future.slice(1),
      };
export function applyHistory(target: History, next: History) {
  const current = { ...next.current };
  target.past = next.past;
  target.future = next.future;
  Object.assign(target.current, current);
}
export const escapeXML = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
export const isHex = (s: unknown): s is string =>
  typeof s === "string" && /^#[0-9a-f]{6}$/i.test(s);
export function validPoster(p: unknown): p is Poster {
  if (!p || typeof p !== "object") return false;
  const v = p as Poster;
  return (
    typeof v.name === "string" &&
    v.name.trim().length > 0 &&
    v.name.length <= 40 &&
    typeof v.title === "string" &&
    v.title.trim().length > 0 &&
    v.title.length <= 48 &&
    v.title.split("\n").length <= 3 &&
    typeof v.subtitle === "string" &&
    v.subtitle.length <= 60 &&
    typeof v.caption === "string" &&
    v.caption.length <= 70 &&
    patterns.some((p) => p.id === v.pattern) &&
    Object.hasOwn(formats, v.format) &&
    [v.paper, v.ink, v.primary, v.accent].every(isHex) &&
    Number.isInteger(v.density) &&
    v.density >= 3 &&
    v.density <= 10 &&
    Number.isInteger(v.rotation) &&
    v.rotation >= -45 &&
    v.rotation <= 45 &&
    Number.isInteger(v.seed) &&
    v.seed >= 0 &&
    v.seed <= 9999
  );
}
export type Snapshot = {
  version: 1;
  current: Poster;
  prints: Print[];
  nextId: number;
};
export const fresh = (): Snapshot => ({
  version: 1,
  current: presets[0],
  prints: [],
  nextId: 1,
});
export function parseSnapshot(raw: string | null): Snapshot | null {
  try {
    if (!raw || raw.length > 100000) return null;
    const s = JSON.parse(raw);
    if (
      s.version !== 1 ||
      !validPoster(s.current) ||
      !Array.isArray(s.prints) ||
      s.prints.length > 12 ||
      s.prints.some(
        (p: Print) =>
          !p || !Number.isInteger(p.id) || p.id < 1 || !validPoster(p.poster),
      ) ||
      new Set(s.prints.map((p: Print) => p.id)).size !== s.prints.length ||
      !Number.isInteger(s.nextId) ||
      s.nextId <= Math.max(0, ...s.prints.map((p: Print) => p.id))
    )
      return null;
    return s;
  } catch {
    return null;
  }
}
export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const rgb = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export function shuffle(p: Poster): Poster {
  const seed = (p.seed * 37 + 29) % 10000;
  return {
    ...p,
    seed,
    pattern: patterns[seed % 4].id,
    ...palettes[Math.floor(seed / 4) % palettes.length],
    name: p.name,
    density: 3 + (seed % 8),
    rotation: (seed % 91) - 45,
  };
}
export function posterSVG(p: Poster, fontCSS = ""): string {
  const { width: w, height: h } = formats[p.format],
    m = w * 0.065;
  const title = p.title.split("\n").slice(0, 3),
    long = Math.max(...title.map((t) => t.length), 1),
    font = Math.min(
      w * 0.17,
      (w - 2 * m) / (long * 0.54),
      (h * 0.21) / title.length / 0.86,
    ),
    start = h * 0.12;
  const x = w * 0.13,
    y = h * 0.34,
    gw = w * 0.74,
    gh = h * 0.39,
    cx = gw / 2,
    cy = gh / 2;
  const colors = [p.primary, p.accent, p.ink];
  let graphic = "";
  if (p.pattern === "orbita") {
    graphic =
      `<circle cx="${cx}" cy="${cy}" r="${Math.min(gw, gh) * 0.34}" fill="${p.accent}"/>` +
      Array.from(
        { length: p.density },
        (_, i) =>
          `<ellipse cx="${cx}" cy="${cy}" rx="${gw * 0.46}" ry="${gh * (0.12 + i * 0.025)}" fill="none" stroke="${p.primary}" stroke-width="${w * 0.012}" transform="rotate(${p.rotation + (i * 180) / p.density} ${cx} ${cy})"/>`,
      ).join("");
  }
  if (p.pattern === "fenda") {
    graphic = Array.from(
      { length: p.density },
      (_, i) =>
        `<path d="M${gw * 0.04 + i * gw * 0.012} ${gh * 0.95} L${gw * (0.1 + i * 0.08)} ${gh * 0.05} L${gw * (0.18 + i * 0.08)} ${gh * 0.05} L${gw * 0.22 + i * gw * 0.03} ${gh * 0.95}Z" fill="${colors[i % 3]}" transform="rotate(${p.rotation} ${cx} ${cy})"/>`,
    ).join("");
  }
  if (p.pattern === "onda") {
    graphic = Array.from({ length: p.density }, (_, i) => {
      const yy = gh * 0.13 + i * gh * 0.075;
      return `<path d="M${-gw * 0.1} ${yy} Q${gw * 0.25} ${yy - gh * 0.3} ${gw * 0.5} ${yy} T${gw * 1.1} ${yy}" stroke="${colors[i % 3]}" stroke-width="${gh * 0.045}" fill="none" transform="rotate(${p.rotation} ${cx} ${cy})"/>`;
    }).join("");
  }
  if (p.pattern === "grade") {
    const cols = p.density,
      rows = 3,
      sz = Math.min(gw / cols, gh / rows);
    graphic = Array.from({ length: cols * rows }, (_, i) => {
      const px = (gw - cols * sz) / 2 + (i % cols) * sz,
        py = Math.floor(i / cols) * sz;
      return `<svg x="${px}" y="${py}" width="${sz}" height="${sz}" viewBox="0 0 100 100"><rect width="100" height="100" fill="${i % 2 ? p.paper : p.accent}"/><g transform="rotate(${((i * 7 + p.seed) % 4) * 90} 50 50)"><path d="M0 0 H100 A100 100 0 0 1 0 100Z" fill="${colors[(i + p.seed) % 3]}"/><path d="M0 0 H55 A55 55 0 0 1 0 55Z" fill="${p.paper}"/></g></svg>`;
    }).join("");
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXML(p.name)}"><title>${escapeXML(p.name)}</title><desc>Cartaz geométrico: ${escapeXML(p.title.replaceAll("\n", " "))}. ${escapeXML(p.subtitle)}. ${escapeXML(p.caption)}</desc><style>${fontCSS}text{font-family:'DM Sans',Arial,sans-serif}.display{font-family:'Bebas Neue',Impact,sans-serif}</style><rect width="${w}" height="${h}" fill="${p.paper}"/><rect x="${m * 0.4}" y="${m * 0.4}" width="${w - m * 0.8}" height="${h - m * 0.8}" fill="none" stroke="${p.ink}" stroke-width="1"/><text x="${m}" y="${h * 0.055}" font-size="${w * 0.013}" letter-spacing="${w * 0.003}" fill="${p.ink}">CROMA / ESTUDO ${String(p.seed).padStart(4, "0")}</text>${title.map((t, i) => `<text class="display" x="${m}" y="${start + i * font * 0.86}" dominant-baseline="hanging" font-size="${font}" fill="${p.ink}" letter-spacing="${w * 0.001}">${escapeXML(t)}</text>`).join("")}<svg x="${x}" y="${y}" width="${gw}" height="${gh}" viewBox="0 0 ${gw} ${gh}">${graphic}</svg><line x1="${m}" y1="${h * 0.8}" x2="${w - m}" y2="${h * 0.8}" stroke="${p.ink}" stroke-width="1"/><text x="${m}" y="${h * 0.849}" font-size="${Math.min(w * 0.028, (w - 2 * m) / (Math.max(p.subtitle.length, 1) * 0.6))}" fill="${p.ink}">${escapeXML(p.subtitle)}</text><text x="${m}" y="${h * 0.899}" font-size="${Math.min(w * 0.015, (w - 2 * m) / (Math.max(p.caption.length, 1) * 0.65))}" letter-spacing="${w * 0.0005}" fill="${p.ink}">${escapeXML(p.caption)}</text><text x="${m}" y="${h * 0.954}" font-size="${w * 0.012}" fill="${p.ink}">FEITO DE FORMAS. ABERTO A POSSIBILIDADES.</text><circle cx="${w - m - 12}" cy="${h * 0.948}" r="${w * 0.014}" fill="${p.primary}"/></svg>`;
}
