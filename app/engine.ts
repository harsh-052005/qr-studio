import QRCodeStyling from "qr-code-styling";
import jsQR from "jsqr";
export const initial = {
  kind: 0,
  fields: { URL: "https://example.com" } as Record<string, string>,
  fg: "#111114",
  bg: "#ffffff",
  end: "#7545d0",
  gradient: false,
  transparent: false,
  pattern: 1,
  corner: 1,
  logo: "default",
  size: 17,
  pad: 2,
  radius: 20,
  frame: 0,
  label: "Scan Me",
  ink: "#603db3",
  font: "sans-serif",
};
export type Design = typeof initial;
export const templates = [
  ["Midnight", "#141418", "#ffffff", 1],
  ["Matcha", "#305342", "#fff9dc", 4],
  ["Cyber Pop", "#5923bc", "#d4ff63", 2],
  ["Bubblegum", "#a80c3d", "#ffd7ec", 1],
  ["Ocean Drive", "#082353", "#56eafe", 4],
  ["Espresso", "#48291d", "#f4dfbe", 2],
  ["Monochrome", "#383838", "#ededed", 0],
  ["Sunset Club", "#782237", "#ffae74", 1],
] as const;
export const inputs = [
  ["URL"],
  ["Text"],
  ["Network name", "Password", "Security"],
  ["Email", "Subject", "Message"],
  ["WhatsApp number", "Message"],
  ["Full name", "Phone", "Email", "Company"],
  ["Profile URL"],
];
export function payload(d: Design) {
  const f = d.fields,
    v = inputs[d.kind].map((k) => f[k] || "");
  const [a, b, c, e] = v;
  if (!a.trim()) return "";
  const escape = (s: string) => s.replace(/[\\;,:"]/g, "\\$&");
  switch (d.kind) {
    case 1:
      return a;
    case 2:
      return (
        "WIFI:T:" +
        (c || "WPA") +
        ";S:" +
        escape(a) +
        ";P:" +
        (c === "nopass" ? "" : escape(b)) +
        ";;"
      );
    case 3:
      return /^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(a)
        ? "mailto:" +
            a +
            "?subject=" +
            encodeURIComponent(b) +
            "&body=" +
            encodeURIComponent(c)
        : "";
    case 4:
      return /^\+?[\d ()-]{7,22}$/.test(a)
        ? "https://wa.me/" +
            a.replace(/\D/g, "") +
            "?text=" +
            encodeURIComponent(b)
        : "";
    case 5:
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "FN:" + escape(a),
        "N:" + escape(a) + ";;;;",
        "TEL:" + escape(b),
        "EMAIL:" + escape(c),
        "ORG:" + escape(e),
        "END:VCARD",
      ].join("\r\n");
    default:
      try {
        const url = new URL(/^https?:\/\//i.test(a) ? a : "https://" + a);
        return url.hostname.includes(".")
          ? /^https?:\/\//i.test(a)
            ? a.trim()
            : "https://" + a.trim()
          : "";
      } catch {
        return "";
      }
  }
}
export function imageFrom(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}
export async function render(d: Design, data: string, thumbnail = false) {
  const qr = new QRCodeStyling({
    type: "svg",
    width: 1000,
    height: 1000,
    margin: 86,
    data: Array.from(new TextEncoder().encode(data), (b) =>
      String.fromCharCode(b),
    ).join(""),
    qrOptions: { errorCorrectionLevel: "H" },
    dotsOptions: {
      type: (["square", "rounded", "dots", "square", "extra-rounded"] as const)[
        d.pattern
      ],
      color: d.fg,
      gradient: d.gradient
        ? {
            type: "linear",
            rotation: Math.PI / 4,
            colorStops: [
              { offset: 0, color: d.fg },
              { offset: 1, color: d.end },
            ],
          }
        : undefined,
    },
    cornersSquareOptions: {
      type: (["square", "extra-rounded", "dot"] as const)[d.corner],
    },
    cornersDotOptions: { type: d.corner === 2 ? "dot" : "square" },
    backgroundOptions: { color: d.transparent ? "transparent" : d.bg },
  });
  const raw = (await qr.getRawData("svg")) as Blob;
  const root = new DOMParser().parseFromString(
    await raw.text(),
    "image/svg+xml",
  ).documentElement;
  if (d.pattern === 3)
    root.querySelectorAll('clipPath[id*="dot-color"] rect').forEach((el) => {
      const n = (k: string) => Number(el.getAttribute(k)),
        w = n("width");
      if (w > 828 / qr._qr!.getModuleCount()) return;
      const x = n("x") + w / 2,
        y = n("y") + w / 2;
      el.setAttribute(
        "transform",
        `translate(${x} ${y}) rotate(45) scale(.84) translate(${-x} ${-y})`,
      );
    });
  const s = d.size * 10,
    p = d.pad * 10,
    r = (s * d.radius) / 100;
  const logo = d.logo
    ? `<g transform="translate(${500 - s / 2} ${500 - s / 2})"><rect x="${-p}" y="${-p}" width="${s + 2 * p}" height="${s + 2 * p}" rx="${r + p}" fill="${d.transparent ? "white" : d.bg}"/><clipPath id="logo"><rect width="${s}" height="${s}" rx="${r}"/></clipPath><g clip-path="url(#logo)">${d.logo === "default" ? `<g transform="scale(${s / 100})"><rect width="100" height="100" fill="#b398ff"/><g stroke="#16131d" stroke-width="12">${[0, 45, 90, 135].map((a) => `<path d="M50 14V86" transform="rotate(${a} 50 50)"/>`).join("")}</g></g>` : `<image href="${d.logo}" width="${s}" height="${s}"/>`}</g></g>`
    : "";
  const caption = d.frame && d.label,
    side = caption ? 1140 : 1000,
    x = caption ? 70 : 0;
  const frame = d.frame
    ? `<rect x="${x + 12}" y="12" width="976" height="${side - 24}" rx="${d.frame === 2 ? 84 : 0}" stroke="${d.ink}" stroke-width="24" fill="none"/>${caption ? `<rect x="${x + 4}" y="980" width="992" height="96" fill="${d.ink}"/><rect x="${x + 12}" y="986" width="976" height="142" rx="${d.frame === 2 ? 72 : 0}" fill="${d.ink}"/><text x="570" y="1080" text-anchor="middle" font-family="${d.font}" font-size="${Math.min(84, 790 / d.label.length)}" font-weight="bold" fill="white">${d.label.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</text>` : ""}`
    : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${side} ${side}"><g transform="translate(${x} 0)">${root.innerHTML}${logo}</g>${frame}</svg>`;
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const img = await imageFrom(src);
  const canvas = document.createElement("canvas");
  // Sample at several camera scales. Dot patterns are sensitive to pixel alignment.
  const valid =
    !thumbnail &&
    [360, 512, 256, 800].some((n) => {
      canvas.width = canvas.height = n;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, n, n);
      if (n === 256) ctx.filter = "blur(0.8px)";
      ctx.drawImage(img, 0, 0, n, n);
      const decoded = jsQR(ctx.getImageData(0, 0, n, n).data, n, n);
      return decoded?.data === data;
    });
  return { svg, src, img, valid };
}
export async function output(
  result: Awaited<ReturnType<typeof render>>,
  format: string,
  size: number,
) {
  if (format === "SVG")
    return new Blob(
      [
        result.svg.replace(
          /width="\d+" height="\d+"/,
          `width="${size}" height="${size}"`,
        ),
      ],
      { type: "image/svg+xml" },
    );
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas.getContext("2d")!.drawImage(result.img, 0, 0, size, size);
  const png = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject())),
  );
  if (format === "PNG") return png;
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create(),
    page = pdf.addPage([600, 600]);
  page.drawImage(await pdf.embedPng(await png.arrayBuffer()), {
    x: 30,
    y: 30,
    width: 540,
    height: 540,
  });
  return new Blob([new Uint8Array(await pdf.save())], {
    type: "application/pdf",
  });
}
