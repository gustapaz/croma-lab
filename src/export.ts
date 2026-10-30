import { formats, posterSVG } from "./domain";
import type { Poster } from "./domain";
import bebasLicense from "../docs/LICENSE-BebasNeue.txt?raw";
import dmLicense from "../docs/LICENSE-DMSans.txt?raw";
import { escapeXML } from "./domain";
const base = import.meta.env.BASE_URL;
let embedded: Promise<string> | undefined;
function fontCSS() {
  return (embedded ??= Promise.all(
    [
      ["Bebas Neue", "bebas-neue-latin-400-normal.woff2"],
      ["DM Sans", "dm-sans-latin-wght-normal.woff2"],
    ].map(async ([name, file]) => {
      const response = await fetch(`${base}fonts/${file}`);
      if (!response.ok) throw Error("Fonte indisponível");
      const bytes = new Uint8Array(await response.arrayBuffer());
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);
      return `@font-face{font-family:'${name}';src:url(data:font/woff2;base64,${btoa(binary)}) format('woff2');font-weight:${name === "DM Sans" ? "100 1000" : "400"}}`;
    }),
  )
    .then((v) => v.join(""))
    .catch((e) => {
      embedded = undefined;
      throw e;
    }));
}
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function exportPoster(p: Poster, type: "svg" | "png") {
  const css = await fontCSS(),
    svg = posterSVG(p, css).replace(
      "<style>",
      `<metadata>${escapeXML(bebasLicense + "\n\n" + dmLicense)}</metadata><style>`,
    ),
    slug =
      p.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "cartaz";
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  if (type === "svg") {
    download(blob, `${slug}.svg`);
    return;
  }
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(Error("Não foi possível desenhar o cartaz"));
      image.src = url;
    });
    const canvas = document.createElement("canvas"),
      size = formats[p.format];
    canvas.width = size.width * 2;
    canvas.height = size.height * 2;
    const context = canvas.getContext("2d");
    if (!context) throw Error("Canvas indisponível");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(Error("Exportação indisponível"))),
        "image/png",
      ),
    );
    download(png, `${slug}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
