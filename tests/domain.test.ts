import { describe, it, expect } from "vitest";
import {
  applyHistory,
  change,
  contrast,
  escapeXML,
  formats,
  fresh,
  parseSnapshot,
  patterns,
  posterSVG,
  presets,
  redo,
  shuffle,
  undo,
  validPoster,
} from "../src/domain";
describe("Edição e persistência", () => {
  it("aplica edições sem perder a referência reativa nem alterar o histórico", () => {
    const h = {
        current: { ...presets[0] },
        past: [],
        future: [],
      } as Parameters<typeof change>[0],
      ref = h.current;
    applyHistory(h, change(h, { density: 3 }));
    expect(h.current).toBe(ref);
    expect(h.past[0].density).toBe(7);
    applyHistory(h, undo(h));
    expect(h.current.density).toBe(7);
    applyHistory(h, redo(h));
    expect(h.current.density).toBe(3);
    expect(presets[0].density).toBe(7);
  });
  it("mantém todos os modelos válidos e sem nomes duplicados", () => {
    expect(presets.every(validPoster)).toBe(true);
    expect(new Set(presets.map((p) => p.name)).size).toBe(presets.length);
  });
  it("desfaz, refaz e descarta o futuro ao fazer uma nova edição", () => {
    const start = { current: presets[0], past: [], future: [] };
    const a = change(start, { name: "Primeiro" }),
      b = change(a, { name: "Segundo" });
    expect(undo(b).current.name).toBe("Primeiro");
    expect(redo(undo(b)).current.name).toBe("Segundo");
    expect(change(undo(b), { name: "Terceiro" }).future).toHaveLength(0);
    expect(undo(start)).toBe(start);
    expect(redo(start)).toBe(start);
  });
  it("limita histórico e ignora operações sem mudança", () => {
    let h = { current: presets[0], past: [], future: [] } as Parameters<
      typeof change
    >[0];
    for (let i = 0; i < 60; i++) h = change(h, { seed: i });
    expect(h.past).toHaveLength(40);
    expect(change(h, { seed: h.current.seed })).toBe(h);
  });
  it("restaura documento e coleção com identificadores estáveis", () => {
    const data = {
      ...fresh(),
      prints: [{ id: 7, poster: presets[1] }],
      nextId: 8,
    };
    expect(parseSnapshot(JSON.stringify(data))).toEqual(data);
  });
  it("rejeita corrupção, versão desconhecida e identificadores repetidos", () => {
    for (const data of [
      "{",
      "null",
      "[]",
      JSON.stringify({ ...fresh(), version: 2 }),
      JSON.stringify({
        ...fresh(),
        prints: [
          { id: 1, poster: presets[0] },
          { id: 1, poster: presets[1] },
        ],
        nextId: 2,
      }),
      JSON.stringify({ ...fresh(), nextId: 0 }),
      JSON.stringify({
        ...fresh(),
        prints: Array.from({ length: 13 }, (_, i) => ({
          id: i + 1,
          poster: presets[0],
        })),
        nextId: 14,
      }),
    ])
      expect(parseSnapshot(data)).toBeNull();
  });
  it("valida limites de texto, formato, cores e geometria", () => {
    for (const patch of [
      { name: "" },
      { title: " " },
      { title: "a\nb\nc\nd" },
      { subtitle: "x".repeat(61) },
      { paper: "url(https://example.com)" },
      { format: "__proto__" },
      { density: 2 },
      { rotation: 90 },
      { seed: 1.5 },
    ])
      expect(validPoster({ ...presets[0], ...patch })).toBe(false);
  });
  it("gera variações determinísticas válidas preservando o texto", () => {
    for (const p of presets) {
      const next = shuffle(p);
      expect(next).toEqual(shuffle(p));
      expect(next.title).toBe(p.title);
      expect(next.name).toBe(p.name);
      expect(validPoster(next)).toBe(true);
      expect(next.seed).not.toBe(p.seed);
    }
  });
});
describe("SVG e contraste", () => {
  it("escapa caracteres especiais inclusive em metadados", () => {
    expect(escapeXML("<&\"'")).toBe("&lt;&amp;&quot;&apos;");
    const svg = posterSVG({
      ...presets[0],
      name: "<script>alert(1)</script>",
      title: "A & B",
    });
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;");
    expect(svg).toContain("A &amp; B");
  });
  it("renderiza todos os padrões e formatos sem recursos remotos", () => {
    for (const pattern of patterns)
      for (const [format, size] of Object.entries(formats)) {
        const svg = posterSVG({
          ...presets[0],
          pattern: pattern.id,
          format: format as keyof typeof formats,
        });
        expect(svg).toContain(`viewBox="0 0 ${size.width} ${size.height}"`);
        expect(svg).not.toMatch(/NaN|undefined|<script|<foreignObject|href=/);
        expect(svg).toContain("<desc>");
      }
  });
  it("inclui fontes incorporadas quando fornecidas pelo exportador", () => {
    expect(posterSVG(presets[0], "@font-face{font-family:test}")).toContain(
      "@font-face{font-family:test}",
    );
  });
  it("mede contraste com valores de referência e simetria", () => {
    expect(contrast("#ffffff", "#000000")).toBe(21);
    expect(contrast("#123456", "#123456")).toBe(1);
    expect(contrast("#ffffff", "#123456")).toBe(contrast("#123456", "#ffffff"));
    expect(presets.every((p) => contrast(p.ink, p.paper) > 4.5)).toBe(true);
  });
});
