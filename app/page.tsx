"use client";
import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Sun,
  Moon,
  Link2,
  Type,
  Wifi,
  Mail,
  MessageCircle,
  Contact,
  Share2,
  Palette,
  Shapes,
  ImagePlus,
  Frame,
  ChevronDown,
  RotateCcw,
  Bookmark,
  Copy,
  Download,
  Check,
  Upload,
  Trash2,
  X,
  ScanLine,
  Layers,
  Grid2X2,
  ArrowUpRight,
  QrCode,
} from "lucide-react";
import Hero from "./Hero";
import {
  Design,
  initial,
  inputs,
  payload,
  render,
  output,
  templates,
  imageFrom,
} from "./engine";

const types = [
  "Website",
  "Text",
  "Wi-Fi",
  "Email",
  "WhatsApp",
  "Contact",
  "Social",
];
const sections = ["Content", "Colors", "Patterns", "Logo", "Frame"];
const patterns = ["Square", "Rounded", "Dots", "Diamond", "Fluid"];
type Saved = { id: number; name: string; design: Design };
type Result = Awaited<ReturnType<typeof render>>;
function Mini({ design }: { design: Design }) {
  const [src, set] = useState("");
  useEffect(() => {
    render(design, payload(design), true)
      .then((r) => set(r.src))
      .catch(() => {});
  }, [design]);
  return src ? (
    <img width="80" height="80" alt="" src={src} />
  ) : (
    <QrCode size={60} />
  );
}
const presets = templates.map(([, fg, bg, pattern]) => ({
  ...initial,
  fg,
  bg,
  pattern,
  logo: "",
}));
export default function Home() {
  const [d, set] = useState(initial),
    [open, expand] = useState(0),
    [light, theme] = useState(false),
    [darkCanvas, toggle] = useState(false);
  const [result, show] = useState<Result>(),
    [status, report] = useState("Checking…"),
    [format, choose] = useState("PNG"),
    [size, resize] = useState(1024);
  const [modal, dialog] = useState(""),
    [saved, library] = useState<Saved[]>([]),
    [toast, notify] = useState(""),
    [name, rename] = useState(""),
    [avatar, profile] = useState("HS");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    box = useRef<HTMLDialogElement>(null);
  function update(change: Partial<Design>) {
    set((prev) => ({ ...prev, ...change }));
  }
  function message(text: string) {
    notify(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 2600);
  }
  useEffect(() => {
    try {
      library(JSON.parse(localStorage.getItem("designs") || "[]"));
      theme(localStorage.theme === "light");
      profile(localStorage.avatar || "HS");
    } catch {
      message("Local storage unavailable");
    }
  }, []);
  useEffect(() => {
    if (modal) box.current?.showModal();
    else box.current?.close();
  }, [modal]);
  useEffect(() => {
    let active = true;
    const data = payload(d);
    report(data ? "Checking…" : "Enter valid content");
    if (!data) {
      show(undefined);
      return;
    }
    const delay = setTimeout(
      () =>
        render(d, data)
          .then((r) => {
            if (active) {
              show(r);
              report(r.valid ? "Scannable" : "Scan failed · adjust design");
            }
          })
          .catch(() => {
            if (active) {
              show(undefined);
              report("Check content length or logo");
            }
          }),
      90,
    );
    return () => {
      active = false;
      clearTimeout(delay);
    };
  }, [d]);
  const ready = status === "Scannable" && result?.valid;
  function store(list: Saved[]) {
    try {
      localStorage.setItem("designs", JSON.stringify(list));
      library(list);
      return true;
    } catch {
      message("Storage full. Remove an old design or use a smaller logo.");
      return false;
    }
  }
  async function download(copy = false) {
    if (!result || !ready) return;
    try {
      const file = output(result, copy ? "PNG" : format, size);
      if (copy)
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": file }),
        ]);
      else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(await file);
        a.download = "QR-Studio." + format.toLowerCase();
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      }
      message(copy ? "QR image copied" : format + " downloaded");
    } catch {
      message(
        copy
          ? "Clipboard unavailable. Try downloading instead."
          : "Export failed. Try a smaller size.",
      );
    }
  }
  async function upload(file?: File) {
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/svg+xml"].includes(file.type) ||
      file.size > 5000000
    )
      return message("Choose PNG, JPG or SVG under 5 MB");
    const url = URL.createObjectURL(file);
    try {
      const img = await imageFrom(url),
        canvas = document.createElement("canvas");
      canvas.width = canvas.height = 512;
      const scale = 512 / Math.max(img.width, img.height),
        w = scale * img.width,
        h = scale * img.height;
      canvas
        .getContext("2d")!
        .drawImage(img, (512 - w) / 2, (512 - h) / 2, w, h);
      update({ logo: canvas.toDataURL() });
    } catch {
      message("Unable to read logo");
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  function color(k: "fg" | "bg" | "end" | "ink", label: string) {
    return (
      <label className="flex-1">
        {label}
        <span className="field">
          <input
            type="color"
            value={d[k]}
            onChange={(e) => update({ [k]: e.target.value })}
          />
          <input
            aria-label={label + " hex"}
            key={d[k]}
            maxLength={7}
            defaultValue={d[k]}
            onBlur={(e) => {
              const val = e.target.value.replace(/^#/, "");
              if (/^[0-9a-f]{6}$/i.test(val)) update({ [k]: "#" + val });
              else e.target.value = d[k];
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
          />
        </span>
      </label>
    );
  }
  function options(
    k: "pattern" | "corner" | "frame" | "gradient",
    items: string[],
  ) {
    return (
      <div className="options flex flex-wrap gap-2">
        {items.map((item, i) => (
          <button
            key={item}
            aria-pressed={Number(d[k]) === i}
            onClick={() => update({ [k]: k === "gradient" ? !!i : i })}
          >
            {item}
          </button>
        ))}
      </div>
    );
  }
  const panels = [
    <div key="content">
      <div className="types grid grid-cols-4 sm:grid-cols-7 gap-2">
        {[Link2, Type, Wifi, Mail, MessageCircle, Contact, Share2].map(
          (Icon, i) => (
            <button
              key={i}
              aria-pressed={d.kind === i}
              onClick={() => update({ kind: i })}
            >
              <Icon size={21} />
              {types[i]}
            </button>
          ),
        )}
      </div>
      {inputs[d.kind].map((key, i) => {
        const attrs = {
          value: d.fields[key] || "",
          onChange: (
            e: React.ChangeEvent<
              HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >,
          ) => update({ fields: { ...d.fields, [key]: e.target.value } }),
        };
        return (
          <label key={key}>
            {key === "URL" ? "Website URL" : key}
            {key === "Security" ? (
              <select {...attrs}>
                <option>WPA</option>
                <option>WEP</option>
                <option value="nopass">Open network</option>
              </select>
            ) : key === "Text" || key === "Message" ? (
              <textarea {...attrs} />
            ) : (
              <span className="field">
                {!i && [0, 6].includes(d.kind) && <Link2 size={18} />}
                <input
                  type={key === "Password" ? "password" : "text"}
                  {...attrs}
                  placeholder={
                    key === "WhatsApp number"
                      ? "+1 234 567 8900"
                      : "Enter " + key.toLowerCase()
                  }
                />
              </span>
            )}
          </label>
        );
      })}
    </div>,
    <div key="colors">
      {options("gradient", ["Solid", "Gradient"])}
      <div className="flex flex-wrap gap-3">
        {color("fg", "Foreground")}
        {d.gradient && color("end", "Gradient end")}
        {!d.transparent && color("bg", "Background")}
      </div>
      <label>
        <input
          type="checkbox"
          checked={d.transparent}
          onChange={(e) => update({ transparent: e.target.checked })}
        />{" "}
        Transparent background · scan tested on white
      </label>
      <div className="flex flex-wrap gap-3 mt-5">
        {templates.map(([title, fg, bg]) => (
          <button
            className="palette"
            title={title}
            key={title}
            style={{
              background:
                "linear-gradient(135deg," + fg + " 50%," + bg + " 50%)",
            }}
            onClick={() =>
              update({ fg, bg, gradient: false, transparent: false })
            }
          />
        ))}
      </div>
    </div>,
    <div key="pattern">
      {options("pattern", patterns)}
      <p className="mt-5 mb-3">Corner style</p>
      {options("corner", ["Square", "Rounded", "Circle"])}
    </div>,
    <div key="logo">
      <label
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files[0]);
        }}
      >
        <Upload />
        {d.logo ? "Replace" : "Upload"} logo or drop PNG, JPG or SVG
        <input
          className="sr-only"
          type="file"
          accept="image/png,image/jpeg,image/svg+xml"
          onChange={(e) => {
            upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {d.logo ? (
        <>
          {(["size", "pad", "radius"] as const).map((key, i) => (
            <label key={key}>
              {["Logo size", "Padding", "Corner radius"][i]} · {d[key]}%
              <input
                className="block w-full mt-2"
                type="range"
                min={i === 0 ? 8 : 0}
                max={[28, 5, 50][i]}
                value={d[key]}
                onChange={(e) => update({ [key]: +e.target.value })}
              />
            </label>
          ))}
          <button className="mt-4" onClick={() => update({ logo: "" })}>
            Remove logo
          </button>
        </>
      ) : (
        <button className="mt-4" onClick={() => update({ logo: "default" })}>
          Restore studio logo
        </button>
      )}
    </div>,
    <div key="frame">
      {options("frame", ["None", "Minimal", "Rounded"])}
      {!!d.frame && (
        <>
          <label>
            Caption
            <input
              className="field"
              value={d.label}
              maxLength={24}
              onChange={(e) => update({ label: e.target.value })}
            />
          </label>
          <div className="flex gap-3">
            {color("ink", "Frame color")}
            <label className="flex-1">
              Font
              <select
                value={d.font}
                onChange={(e) => update({ font: e.target.value })}
              >
                {["sans-serif", "serif", "monospace"].map((font) => (
                  <option key={font}>{font}</option>
                ))}
              </select>
            </label>
          </div>
        </>
      )}
    </div>,
  ];
  return (
    <MotionConfig reducedMotion="user">
      <main className={light ? "light" : ""}>
        <header>
          <nav className="wrap flex items-center justify-between">
            <a href="#" className="brand flex items-center gap-2.5">
              <QrCode size={33} strokeWidth={2.8} />
              QR Studio
            </a>
            <div className="links flex">
              {["Create", "Templates", "My QR Codes"].map((t, i) => (
                <button
                  key={t}
                  onClick={() => {
                    if (i) dialog(t);
                    else window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-5 items-center">
              <button
                title="Toggle theme"
                onClick={() => {
                  theme(!light);
                  localStorage.theme = light ? "dark" : "light";
                }}
              >
                {light ? <Moon /> : <Sun />}
              </button>
              <button
                title="Local profile"
                className="avatar"
                onClick={() => {
                  rename(avatar);
                  dialog("Local profile");
                }}
              >
                {avatar}
              </button>
            </div>
          </nav>
        </header>
        <div className="wrap">
          <Hero />
          <div className="workspace grid items-start">
            <section className="panel">
              {[Layers, Palette, Grid2X2, ImagePlus, Frame].map((Icon, i) => (
                <div className="row" key={i}>
                  <button
                    className="heading flex items-center w-full"
                    aria-expanded={open === i}
                    onClick={() => expand(open === i ? -1 : i)}
                  >
                    <Icon size={21} />
                    {sections[i]}
                    <span className="ml-auto flex items-center gap-2">
                      {i === 1 ? (
                        <>
                          {[d.fg, d.gradient ? d.end : d.bg].map((c, j) => (
                            <b key={j} style={{ background: c }} />
                          ))}
                        </>
                      ) : (
                        [
                          "",
                          "",
                          patterns[d.pattern],
                          d.logo
                            ? d.logo === "default"
                              ? "Studio"
                              : "Custom"
                            : "None",
                          ["None", "Minimal", "Rounded"][d.frame],
                        ][i]
                      )}
                    </span>
                    <ChevronDown size={18} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open === i && (
                      <motion.div
                        className="overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                      >
                        <div className="inside">{panels[i]}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </section>
            <section className="panel preview">
              <div className="heading flex items-center">
                <i />
                Live Preview
                <div className="actions flex ml-auto">
                  <button
                    title="Reset design"
                    onClick={() => dialog("Reset design")}
                  >
                    <RotateCcw />
                  </button>
                  <button
                    title="Copy QR image"
                    disabled={!ready}
                    onClick={() => download(true)}
                  >
                    <Copy />
                  </button>
                  <button
                    title="Save design"
                    disabled={!ready}
                    onClick={() => {
                      rename(types[d.kind] + " QR");
                      dialog("Save design");
                    }}
                  >
                    <Bookmark />
                  </button>
                </div>
              </div>
              <div className={"canvas " + (darkCanvas ? "bright" : "")}>
                <button
                  title="Toggle preview background"
                  onClick={() => toggle(!darkCanvas)}
                >
                  <span />
                </button>
                {result ? (
                  <motion.img
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    alt="Your QR code"
                    src={result.src}
                  />
                ) : (
                  <QrCode size={80} />
                )}
              </div>
              <div className={"status " + (ready ? "ok" : "")}>
                <ScanLine size={16} />
                {status}
              </div>
              <div className="flex gap-3">
                <select
                  aria-label="Format"
                  value={format}
                  onChange={(e) => choose(e.target.value)}
                >
                  {["PNG", "SVG", "PDF"].map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
                <select
                  aria-label="Resolution"
                  value={size}
                  onChange={(e) => resize(+e.target.value)}
                >
                  {[512, 1024, 2048, 4096].map((n) => (
                    <option value={n} key={n}>
                      {n} × {n} px
                    </option>
                  ))}
                </select>
              </div>
              <motion.button
                className="primary"
                disabled={!ready}
                whileTap={{ scale: 0.98 }}
                onPointerMove={(e) => {
                  const el = e.currentTarget,
                    b = el.getBoundingClientRect();
                  el.style.translate =
                    ((e.clientX - b.left) / b.width - 0.5) * 6 + "px 0";
                }}
                onPointerLeave={(e) => (e.currentTarget.style.translate = "")}
                onClick={() => download()}
              >
                <Download size={19} />
                Download QR
              </motion.button>
            </section>
          </div>
          <div className="bottom flex justify-between">
            <span>Make every scan a statement.</span>
            <button onClick={() => dialog("Templates")}>
              Explore templates <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
        <dialog ref={box} onCancel={() => dialog("")}>
          <div className="heading flex justify-between items-center">
            {modal}
            <button title="Close" onClick={() => dialog("")}>
              <X />
            </button>
          </div>
          {modal === "Templates" ? (
            <div className="flex overflow-x-auto gap-3 pb-4">
              {templates.map(([t], i) => (
                <button
                  className="preset"
                  key={t}
                  onClick={() => {
                    const { fg, bg, pattern } = presets[i];
                    update({
                      fg,
                      bg,
                      pattern,
                      corner: 1,
                      gradient: false,
                      transparent: false,
                    });
                    dialog("");
                  }}
                >
                  <Mini design={presets[i]} />
                  {t}
                </button>
              ))}
            </div>
          ) : modal === "My QR Codes" ? (
            <>
              {!saved.length &&
                "Save a QR code using the bookmark in Live Preview."}
              {saved.map((s) => (
                <div key={s.id} className="flex gap-3 items-center mb-3">
                  <button
                    className="flex flex-1 gap-4 items-center break-all"
                    onClick={() => {
                      set(s.design);
                      dialog("");
                    }}
                  >
                    <Mini design={s.design} />
                    {s.name}
                  </button>
                  <button
                    title="Delete design"
                    onClick={() => {
                      if (confirm("Delete this saved QR code?"))
                        store(saved.filter((a) => a.id !== s.id));
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </>
          ) : modal === "Reset design" ? (
            <>
              <p>Replace current content and styling with the defaults?</p>
              <button
                className="primary"
                onClick={() => {
                  set(initial);
                  expand(0);
                  dialog("");
                }}
              >
                Reset
              </button>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim()) return;
                if (modal === "Save design") {
                  if (
                    !store([
                      {
                        id: Date.now(),
                        name,
                        design: {
                          ...d,
                          fields: Object.fromEntries(
                            inputs[d.kind].map((k) => [k, d.fields[k] || ""]),
                          ),
                        },
                      },
                      ...saved,
                    ])
                  )
                    return;
                } else {
                  profile(name.toUpperCase());
                  localStorage.avatar = name.toUpperCase();
                }
                dialog("");
                message("Saved on this device");
              }}
            >
              <label>
                {modal === "Save design" ? "Design name" : "Avatar initials"}
                <input
                  required
                  className="field"
                  maxLength={modal === "Save design" ? 50 : 2}
                  value={name}
                  onChange={(e) => rename(e.target.value)}
                />
              </label>
              <p className="mt-3">
                Stored in this browser. Saved designs include the active content
                and any Wi-Fi password entered for a Wi-Fi code.
              </p>
              <button className="primary">Save</button>
            </form>
          )}
        </dialog>
        {toast && (
          <motion.div
            role="status"
            className="toast"
            initial={{ y: 15 }}
            animate={{ y: 0 }}
          >
            <Check size={17} />
            {toast}
          </motion.div>
        )}
      </main>
    </MotionConfig>
  );
}
