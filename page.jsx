"use client";
import { useState, useRef, useCallback, useEffect } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// ⚙️  CONFIG — replace these before going live
// ─────────────────────────────────────────────────────────────────────────────
const KOFI_URL          = "https://ko-fi.com/YOURNAME";
const GUMROAD_STARTER   = "https://gumroad.com/l/YOURCODE1"; // £3 — 5 credits
const GUMROAD_POPULAR   = "https://gumroad.com/l/YOURCODE2"; // £5 — 15 credits
const GUMROAD_UNLIMITED = "https://gumroad.com/l/YOURCODE3"; // £9 — 24h unlimited
const AMAZON_TAG        = "YOURTAG-21";
const FREE_CREDITS      = 2;

const LS_CREDITS    = "roomsnap_credits";
const LS_UNLIMITED  = "roomsnap_unlimited_until";
const LS_USED_CODES = "roomsnap_used_codes";

// ─────────────────────────────────────────────────────────────────────────────
// 🔑  UNLOCK CODES — change ALL of these before launch!
// Add them to your Gumroad product delivery emails.
// ─────────────────────────────────────────────────────────────────────────────
const VALID_CODES = {
  "SNAP-START-A1B2": { credits: 5,    hours: null },
  "SNAP-START-C3D4": { credits: 5,    hours: null },
  "SNAP-START-E5F6": { credits: 5,    hours: null },
  "SNAP-START-G7H8": { credits: 5,    hours: null },
  "SNAP-START-I9J0": { credits: 5,    hours: null },
  "SNAP-PRO-K1L2M3": { credits: 15,   hours: null },
  "SNAP-PRO-N4O5P6": { credits: 15,   hours: null },
  "SNAP-PRO-Q7R8S9": { credits: 15,   hours: null },
  "SNAP-PRO-T0U1V2": { credits: 15,   hours: null },
  "SNAP-PRO-W3X4Y5": { credits: 15,   hours: null },
  "SNAP-MAX-Z6A7B8": { credits: 9999, hours: 24   },
  "SNAP-MAX-C9D0E1": { credits: 9999, hours: 24   },
  "SNAP-MAX-F2G3H4": { credits: 9999, hours: 24   },
};

// ─────────────────────────────────────────────────────────────────────────────
const STYLES = [
  { id: "minimalist", label: "Modern Minimalist", icon: "◻", color: "#C8B89A", desc: "Clean lines, neutral palette" },
  { id: "cozy",       label: "Cozy & Warm",       icon: "🕯", color: "#D4956A", desc: "Warm textures, soft layers" },
  { id: "luxury",     label: "Luxury Hotel",       icon: "◆", color: "#B8A070", desc: "Marble, gold, premium feel" },
  { id: "ikea",       label: "IKEA Scandi",        icon: "⬡", color: "#4A7C8E", desc: "Functional, bright, Scandi" },
  { id: "gaming",     label: "Gaming Setup",       icon: "▸", color: "#7B5EA7", desc: "RGB glow, tech-forward" },
];

const LOADING_MSGS = [
  "Analysing your room…",
  "Studying light and space…",
  "Designing the layout…",
  "Selecting furniture…",
  "Adding finishing touches…",
  "Rendering your redesign…",
];

const STYLE_PROMPTS = {
  minimalist: "Transform this room into a Modern Minimalist interior design. Keep the same room layout and perspective. Use neutral tones, clean lines, uncluttered surfaces, white oak furniture, warm natural lighting, linen palette. High quality photorealistic interior design photography.",
  cozy:       "Transform this room into a Cozy warm bedroom retreat interior. Keep the same layout. Use warm amber lighting, layered soft textiles, knit throws, velvet and wool textures, warm wood tones, candles, hygge atmosphere. High quality photorealistic interior photography.",
  luxury:     "Transform this room into a Luxury Hotel suite interior design. Keep the same layout. Use marble surfaces, brushed gold accents, deep jewel tones, premium materials, dramatic lighting, floor-to-ceiling drapes, museum-quality art. Photorealistic high-end interior photography.",
  ikea:       "Transform this room into a bright IKEA Scandinavian style interior. Keep the same layout. Use white and light birch tones, functional modular furniture, clean geometric forms, pops of primary color accents, natural light. Photorealistic interior design photography.",
  gaming:     "Transform this room into a professional Gaming Setup room. Keep the same layout. Add RGB ambient lighting, multi-monitor battlestation, sleek black surfaces, cable management, LED strips, high-end gaming chair. Photorealistic gaming room photography.",
};

const FURNITURE = {
  minimalist: [
    { name: "Low-profile linen sofa",  price: "£980",   tag: "Centerpiece", query: "low profile linen sofa minimalist" },
    { name: "White oak coffee table",  price: "£349",   tag: "Statement",   query: "white oak coffee table minimalist" },
    { name: "Concrete floor lamp",     price: "£145",   tag: "Lighting",    query: "concrete floor lamp modern" },
    { name: "Woven jute area rug",     price: "£229",   tag: "Texture",     query: "woven jute area rug natural" },
    { name: "Floating wall shelf",     price: "£99",    tag: "Storage",     query: "floating wall shelf white oak" },
  ],
  cozy: [
    { name: "Chunky knit throw",       price: "£69",    tag: "Comfort",     query: "chunky knit throw blanket cozy" },
    { name: "Velvet accent armchair",  price: "£529",   tag: "Seating",     query: "velvet accent armchair warm" },
    { name: "Edison bulb floor lamp",  price: "£119",   tag: "Ambiance",    query: "edison bulb floor lamp warm" },
    { name: "Sheepskin rug",           price: "£269",   tag: "Texture",     query: "sheepskin rug soft white" },
    { name: "Reclaimed wood table",    price: "£209",   tag: "Warmth",      query: "reclaimed wood side table" },
  ],
  luxury: [
    { name: "Marble side table",       price: "£1,650", tag: "Premium",     query: "italian marble side table luxury" },
    { name: "Velvet chesterfield",     price: "£3,400", tag: "Centerpiece", query: "velvet chesterfield sofa luxury" },
    { name: "Gold pendant lamp",       price: "£680",   tag: "Statement",   query: "brushed gold pendant lamp luxury" },
    { name: "Herringbone wool rug",    price: "£920",   tag: "Foundation",  query: "herringbone wool rug luxury" },
    { name: "Abstract canvas art",     price: "£490",   tag: "Art",         query: "abstract canvas wall art large" },
  ],
  ikea: [
    { name: "KALLAX shelving unit",    price: "£149",   tag: "IKEA",        query: "KALLAX shelving unit ikea" },
    { name: "POÄNG armchair",          price: "£159",   tag: "IKEA",        query: "POANG armchair ikea" },
    { name: "LACK coffee table",       price: "£39",    tag: "IKEA",        query: "LACK coffee table ikea" },
    { name: "SINNERLIG pendant lamp",  price: "£79",    tag: "IKEA",        query: "pendant lamp ikea scandinavian" },
    { name: "HAMPEN high pile rug",    price: "£59",    tag: "IKEA",        query: "HAMPEN high pile rug ikea" },
  ],
  gaming: [
    { name: "Secretlab TITAN chair",   price: "£419",   tag: "Ergonomic",   query: "secretlab gaming chair ergonomic" },
    { name: "Triple monitor stand",    price: "£145",   tag: "Setup",       query: "triple monitor stand gaming" },
    { name: "Nanoleaf RGB panels",     price: "£189",   tag: "Ambiance",    query: "nanoleaf rgb light panels" },
    { name: "Carbon fiber desk mat",   price: "£52",    tag: "Detail",      query: "carbon fiber desk mat large" },
    { name: "LED strip backlighting",  price: "£35",    tag: "Glow",        query: "led strip lights rgb gaming" },
  ],
};

const PLANS = [
  { id: "starter",   price: "£3", label: "Starter",       desc: "5 designs",       perDesign: "60p each",      url: GUMROAD_STARTER,   emoji: "✦",  highlight: false },
  { id: "popular",   price: "£5", label: "Most Popular",  desc: "15 designs",      perDesign: "less than 35p", url: GUMROAD_POPULAR,   emoji: "⭐", highlight: true  },
  { id: "unlimited", price: "£9", label: "Unlimited 24h", desc: "Go wild all day", perDesign: "no limits",     url: GUMROAD_UNLIMITED, emoji: "🔥", highlight: false },
];

// ─── Credit helpers ───────────────────────────────────────────────────────────
function getCredits() {
  try {
    const u = localStorage.getItem(LS_UNLIMITED);
    if (u && Date.now() < parseInt(u)) return 9999;
    const c = localStorage.getItem(LS_CREDITS);
    return c === null ? FREE_CREDITS : parseInt(c);
  } catch { return FREE_CREDITS; }
}
function saveCredits(n) { try { localStorage.setItem(LS_CREDITS, String(n)); } catch {} }
function spendCredit() {
  try {
    const u = localStorage.getItem(LS_UNLIMITED);
    if (u && Date.now() < parseInt(u)) return;
    saveCredits(Math.max(0, getCredits() - 1));
  } catch {}
}
function getUsedCodes() { try { return JSON.parse(localStorage.getItem(LS_USED_CODES) || "[]"); } catch { return []; } }
function markUsed(code) {
  try { const a = getUsedCodes(); a.push(code); localStorage.setItem(LS_USED_CODES, JSON.stringify(a)); } catch {}
}

// ─── Image compression ────────────────────────────────────────────────────────
function compressImage(file, maxW = 1024) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.readAsDataURL(blob);
      }, "image/jpeg", 0.85);
    };
    img.src = url;
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Components
// ─────────────────────────────────────────────────────────────────────────────

function BeforeAfterSlider({ beforeSrc, afterSrc }) {
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const ref = useRef(null);

  const update = useCallback((clientX) => {
    if (!ref.current) return;
    const { left, width } = ref.current.getBoundingClientRect();
    setPos(Math.max(5, Math.min(95, ((clientX - left) / width) * 100)));
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => update(e.touches ? e.touches[0].clientX : e.clientX);
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
  }, [dragging, update]);

  return (
    <div
      ref={ref}
      style={{ position: "relative", userSelect: "none", cursor: "ew-resize", borderRadius: 14, overflow: "hidden", aspectRatio: "4/3", background: "#111" }}
      onMouseDown={(e) => { setDragging(true); update(e.clientX); }}
      onTouchStart={(e) => { setDragging(true); update(e.touches[0].clientX); }}
    >
      {/* After image (full width behind) */}
      {afterSrc && <img src={afterSrc} alt="After" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      {/* Before image (clipped to left side) */}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={beforeSrc} alt="Before" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* Divider handle */}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: `${pos}%`, transform: "translateX(-50%)", width: 2, background: "#fff", boxShadow: "0 0 12px rgba(255,255,255,0.6)" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 36, height: 36, borderRadius: "50%", background: "#fff", boxShadow: "0 2px 20px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#333" }}>⇔</div>
      </div>
      <div style={{ position: "absolute", top: 12, left: 12, fontFamily: "Syne, sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", background: "rgba(0,0,0,0.65)", color: "#fff", padding: "3px 10px", borderRadius: 20 }}>BEFORE</div>
      {afterSrc && <div style={{ position: "absolute", top: 12, right: 12, fontFamily: "Syne, sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", background: "rgba(245,158,11,0.9)", color: "#111", padding: "3px 10px", borderRadius: 20 }}>AFTER ✨</div>}
      <div style={{ position: "absolute", bottom: 10, right: 12, fontFamily: "Syne, sans-serif", fontSize: 9, letterSpacing: 2, color: "rgba(255,255,255,0.35)", textTransform: "uppercase" }}>RoomSnap AI</div>
    </div>
  );
}

function FurnitureCard({ item, accent }) {
  const url = `https://www.amazon.co.uk/s?k=${encodeURIComponent(item.query)}&tag=${AMAZON_TAG}`;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "14px 16px", textDecoration: "none", transition: "all 0.2s" }}
      onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor = accent + "55"; }}
      onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
    >
      <div>
        <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 14, fontWeight: 500, color: "#e8e0d8", marginBottom: 4 }}>{item.name}</div>
        <span style={{ fontFamily: "Syne, sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: accent, background: accent + "22", padding: "2px 8px", borderRadius: 20 }}>{item.tag}</span>
      </div>
      <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 12 }}>
        <div style={{ fontFamily: "Syne, sans-serif", fontSize: 14, fontWeight: 700, color: "#fff" }}>{item.price}</div>
        <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>View →</div>
      </div>
    </a>
  );
}

// ─── Unlock Code Modal ────────────────────────────────────────────────────────
function UnlockModal({ onClose, onUnlock }) {
  const [code, setCode]       = useState("");
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);

  const redeem = () => {
    const t = code.trim().toUpperCase();
    if (!t) { setError("Please enter your code."); return; }
    if (getUsedCodes().includes(t)) { setError("This code has already been used on this device."); return; }
    const match = VALID_CODES[t];
    if (!match) { setError("Code not recognised — check for typos or contact support."); return; }
    if (match.hours) {
      try { localStorage.setItem(LS_UNLIMITED, String(Date.now() + match.hours * 3600000)); } catch {}
    } else {
      saveCredits(getCredits() + match.credits);
    }
    markUsed(t);
    setSuccess(true);
    setTimeout(() => { onUnlock(); onClose(); }, 1500);
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.8)", backdropFilter: "blur(10px)", padding: 20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "linear-gradient(160deg,#1e1b16,#0f0e0c)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: "32px 24px", width: "100%", maxWidth: 400 }}>
        {success ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 52, marginBottom: 12 }}>🎉</div>
            <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 800, color: "#fff", margin: "0 0 8px" }}>Credits unlocked!</h3>
            <p style={{ fontFamily: "DM Sans, sans-serif", color: "#7a7060", fontSize: 14 }}>Heading back to your room…</p>
          </div>
        ) : (
          <>
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{ fontSize: 42, marginBottom: 10 }}>🔑</div>
              <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 20, fontWeight: 800, color: "#fff", margin: "0 0 8px" }}>Enter your unlock code</h3>
              <p style={{ fontFamily: "DM Sans, sans-serif", color: "#6a6050", fontSize: 13, lineHeight: 1.55 }}>You'll receive a code by email after buying on Gumroad</p>
            </div>
            <input
              value={code}
              onChange={e => { setCode(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && redeem()}
              placeholder="e.g. SNAP-PRO-K1L2M3"
              autoCapitalize="characters"
              style={{ width: "100%", background: "rgba(255,255,255,0.06)", border: `1.5px solid ${error ? "#ef4444" : "rgba(255,255,255,0.1)"}`, borderRadius: 12, padding: "14px 16px", color: "#f1f0ed", fontSize: 15, fontFamily: "monospace", letterSpacing: 1, outline: "none", marginBottom: error ? 8 : 16, boxSizing: "border-box" }}
            />
            {error && <p style={{ color: "#ef4444", fontSize: 12, marginBottom: 14, fontFamily: "DM Sans, sans-serif" }}>{error}</p>}
            <button onClick={redeem} style={{ width: "100%", padding: 15, background: "linear-gradient(135deg,#C8B89A,#B8A070)", color: "#0E0D0B", fontWeight: 800, fontSize: 15, border: "none", borderRadius: 14, cursor: "pointer", fontFamily: "Syne, sans-serif", letterSpacing: 0.5 }}>
              Redeem Code ✓
            </button>
            <button onClick={onClose} style={{ width: "100%", marginTop: 10, padding: 12, background: "transparent", color: "#4a4030", fontWeight: 600, fontSize: 14, border: "none", cursor: "pointer", fontFamily: "DM Sans, sans-serif" }}>Cancel</button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Paywall Modal ────────────────────────────────────────────────────────────
function PaywallModal({ onClose, onHaveCode, accentColor }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "linear-gradient(160deg,#1a1814,#0c0b09)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "28px 28px 0 0", padding: "28px 20px 48px", width: "100%", maxWidth: 480, boxShadow: "0 -24px 64px rgba(0,0,0,0.6)" }}>
        <div style={{ width: 38, height: 4, background: "rgba(255,255,255,0.15)", borderRadius: 2, margin: "0 auto 24px" }} />
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 36, marginBottom: 10 }}>✨</div>
          <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 800, color: "#fff", margin: "0 0 6px" }}>Love your new room?</h2>
          <p style={{ fontFamily: "DM Sans, sans-serif", color: "#6a6050", fontSize: 14, margin: 0 }}>Unlock more AI redesigns instantly</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
          {PLANS.map(p => (
            <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer"
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: p.highlight ? `linear-gradient(135deg, ${accentColor}, ${accentColor}99)` : "rgba(255,255,255,0.05)", border: p.highlight ? "none" : "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "14px 18px", textDecoration: "none", color: p.highlight ? "#0E0D0B" : "#f1f0ed" }}>
              <div>
                <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 14, display: "flex", alignItems: "center", gap: 5 }}><span>{p.emoji}</span><span>{p.label}</span></div>
                <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 12, opacity: 0.7, marginTop: 2 }}>{p.desc} · {p.perDesign}</div>
              </div>
              <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 900, fontSize: 20 }}>{p.price}</div>
            </a>
          ))}
        </div>

        <a href={KOFI_URL} target="_blank" rel="noopener noreferrer"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, background: "rgba(255,94,91,0.08)", border: "1px solid rgba(255,94,91,0.2)", borderRadius: 14, padding: 12, textDecoration: "none", color: "#ff9591", fontWeight: 700, fontSize: 13, marginBottom: 14, fontFamily: "Syne, sans-serif" }}>
          ☕ Support on Ko-fi (tip jar)
        </a>

        <button onClick={() => { onClose(); onHaveCode(); }}
          style={{ width: "100%", padding: 13, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 14, color: "#8a8070", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "Syne, sans-serif" }}>
          🔑 I already have a code
        </button>

        <p style={{ fontFamily: "DM Sans, sans-serif", color: "#2e2810", fontSize: 11, textAlign: "center", marginTop: 14, marginBottom: 0 }}>
          Secure checkout via Gumroad · Code by email · No subscription
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main App
// ─────────────────────────────────────────────────────────────────────────────
export default function RoomSnapAI() {
  const [phase, setPhase]             = useState("upload"); // upload | loading | results
  const [imageFile, setImageFile]     = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedStyle, setSelectedStyle] = useState("minimalist");
  const [customPrompt, setCustomPrompt]   = useState("");
  const [loadingMsg, setLoadingMsg]   = useState(0);
  const [results, setResults]         = useState(null); // { images: [url1, url2] }
  const [activeVariation, setActiveVariation] = useState(0);
  const [dragOver, setDragOver]       = useState(false);
  const [downloaded, setDownloaded]   = useState(false);
  const [error, setError]             = useState(null);
  const [credits, setCreditsState]    = useState(FREE_CREDITS);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showUnlock, setShowUnlock]   = useState(false);
  const loadingRef = useRef(null);

  // Load credits from localStorage on mount
  useEffect(() => { setCreditsState(getCredits()); }, []);
  const refreshCredits = () => setCreditsState(getCredits());
  const isUnlimited = credits >= 9999;

  const currentStyle = STYLES.find(s => s.id === selectedStyle);
  const furniture = FURNITURE[selectedStyle] || FURNITURE.minimalist;

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const startGeneration = async () => {
    if (!imageFile) return;
    if (getCredits() <= 0) { setShowPaywall(true); return; }

    setPhase("loading");
    setError(null);
    setLoadingMsg(0);

    loadingRef.current = setInterval(() => {
      setLoadingMsg(p => (p + 1) % LOADING_MSGS.length);
    }, 2500);

    try {
      // Compress image to base64
      const b64 = await compressImage(imageFile);

      // Build the prompt (style + optional custom detail)
      const prompt = STYLE_PROMPTS[selectedStyle] + (customPrompt ? ` Additional detail: ${customPrompt}.` : "");

      // Call our Next.js API route (which calls Replicate securely)
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: b64, stylePrompt: prompt }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Generation failed");
      }

      clearInterval(loadingRef.current);
      spendCredit();
      refreshCredits();
      setResults({ images: data.images });
      setActiveVariation(0);
      setPhase("results");

    } catch (err) {
      clearInterval(loadingRef.current);
      setError(err.message || "Generation failed. Please try again.");
      setPhase("upload");
    }
  };

  const reset = () => {
    setPhase("upload");
    setImageFile(null);
    setImagePreview(null);
    setResults(null);
    setError(null);
    setActiveVariation(0);
    setDownloaded(false);
  };

  const downloadResult = () => {
    const url = results?.images?.[activeVariation] || imagePreview;
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `roomsnap-${selectedStyle}.jpg`;
    a.click();
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { -webkit-text-size-adjust: 100%; }
    body { background: #0E0D0B; }
    @keyframes fadeUp  { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }
    @keyframes pulse   { 0%,100% { opacity:.4 } 50% { opacity:1 } }
    @keyframes spin    { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
    @keyframes progress { from { width:0% } to { width:85% } }
    .fadeUp  { animation: fadeUp 0.5s ease both }
    .fade1   { animation-delay: 0.1s }
    .fade2   { animation-delay: 0.2s }
    .fade3   { animation-delay: 0.3s }
    .fade4   { animation-delay: 0.4s }
    .fade5   { animation-delay: 0.5s }
    .fade6   { animation-delay: 0.6s }
  `;

  return (
    <div style={{ minHeight: "100vh", background: "#0E0D0B", color: "#e8e0d8" }}>
      <style>{css}</style>

      {/* ── HEADER ── */}
      <header style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, background: "rgba(14,13,11,0.92)", backdropFilter: "blur(20px)", zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: `linear-gradient(135deg, ${currentStyle.color}, #7B5EA7)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>◈</div>
          <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: -0.5, color: "#fff" }}>RoomSnap <span style={{ color: currentStyle.color }}>AI</span></span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {/* Credits pill */}
          <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", padding: "5px 12px", borderRadius: 20, cursor: "pointer" }} onClick={() => credits <= 0 && setShowPaywall(true)}>
            {isUnlimited ? "∞ Unlimited" : `✦ ${credits} left`}
          </div>
          {credits <= 0 && !isUnlimited && (
            <button onClick={() => setShowPaywall(true)} style={{ fontFamily: "Syne, sans-serif", fontSize: 12, fontWeight: 700, background: currentStyle.color, color: "#0E0D0B", border: "none", padding: "6px 14px", borderRadius: 20, cursor: "pointer" }}>Unlock</button>
          )}
          {phase === "results" && (
            <button onClick={reset} style={{ fontFamily: "Syne, sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)", padding: "7px 16px", borderRadius: 20, cursor: "pointer" }}>← New</button>
          )}
        </div>
      </header>

      {/* ══════════════════════════════════════════
          PHASE: UPLOAD
      ══════════════════════════════════════════ */}
      {phase === "upload" && (
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 20px 100px" }}>

          {/* Hero */}
          <div className="fadeUp" style={{ textAlign: "center", marginBottom: 44 }}>
            <div style={{ fontFamily: "Syne, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase", color: currentStyle.color, marginBottom: 14 }}>AI-Powered Interior Design</div>
            <h1 style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: "clamp(28px,6vw,52px)", lineHeight: 1.05, letterSpacing: -1.5, color: "#fff", margin: "0 0 14px" }}>
              Redesign Your Room<br /><span style={{ color: currentStyle.color }}>in Seconds.</span>
            </h1>
            <p style={{ fontFamily: "DM Sans, sans-serif", fontSize: 16, color: "rgba(255,255,255,0.4)", fontWeight: 300, maxWidth: 440, margin: "0 auto" }}>
              Upload a photo. Pick a style. Get a real AI redesign with curated furniture picks.
            </p>
          </div>

          {/* Upload box */}
          <div className="fadeUp fade2" style={{ position: "relative" }}>
            {imagePreview ? (
              <div style={{ position: "relative", width: "100%", borderRadius: 16, border: `1.5px solid ${currentStyle.color}55`, overflow: "hidden" }}>
                <img src={imagePreview} alt="Room" style={{ width: "100%", maxHeight: 400, objectFit: "cover", display: "block" }} />
                <div style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: 8 }}>
                  <label htmlFor="rs-camera-change" style={{ fontFamily: "Syne, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", background: "rgba(14,13,11,0.85)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", padding: "7px 13px", borderRadius: 20, cursor: "pointer", display: "inline-block" }}>📷 Retake</label>
                  <label htmlFor="rs-gallery-change" style={{ fontFamily: "Syne, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", background: "rgba(14,13,11,0.85)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", padding: "7px 13px", borderRadius: 20, cursor: "pointer", display: "inline-block" }}>🖼 Change</label>
                </div>
                <div style={{ position: "absolute", bottom: 12, left: 12, background: "rgba(14,13,11,0.75)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.1)", padding: "5px 12px", borderRadius: 20, fontFamily: "DM Sans, sans-serif", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>✓ Ready to redesign</div>
              </div>
            ) : (
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                style={{ borderRadius: 16, border: `2px dashed ${dragOver ? currentStyle.color : "rgba(255,255,255,0.10)"}`, background: dragOver ? `${currentStyle.color}0D` : "rgba(255,255,255,0.02)", transition: "all 0.25s", padding: "32px 20px 24px", textAlign: "center" }}
              >
                <div style={{ fontSize: 32, marginBottom: 10, opacity: 0.4 }}>⌗</div>
                <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 15, color: "#fff", marginBottom: 4 }}>Add your room photo</div>
                <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 22 }}>Drag & drop · or choose below</div>
                <div style={{ display: "flex", gap: 10 }}>
                  <label htmlFor="rs-camera" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "Syne, sans-serif", fontSize: 13, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", cursor: "pointer", borderRadius: 14, padding: "16px 10px", background: `linear-gradient(135deg, ${currentStyle.color}22, ${currentStyle.color}0D)`, border: `1.5px solid ${currentStyle.color}66`, color: currentStyle.color, WebkitTapHighlightColor: "transparent" }}>
                    <span style={{ fontSize: 22 }}>📷</span><span>Take Photo</span>
                  </label>
                  <label htmlFor="rs-gallery" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: "Syne, sans-serif", fontSize: 13, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", cursor: "pointer", borderRadius: 14, padding: "16px 10px", background: "rgba(255,255,255,0.04)", border: "1.5px solid rgba(255,255,255,0.14)", color: "rgba(255,255,255,0.75)", WebkitTapHighlightColor: "transparent" }}>
                    <span style={{ fontSize: 22 }}>🖼</span><span>From Gallery</span>
                  </label>
                </div>
              </div>
            )}

            {/* Hidden inputs */}
            <input id="rs-camera"        type="file" accept="image/*" capture="environment" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} onChange={e => { if (e.target.files[0]) { handleFile(e.target.files[0]); e.target.value = ""; } }} />
            <input id="rs-camera-change" type="file" accept="image/*" capture="environment" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} onChange={e => { if (e.target.files[0]) { handleFile(e.target.files[0]); e.target.value = ""; } }} />
            <input id="rs-gallery"        type="file" accept="image/*" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} onChange={e => { if (e.target.files[0]) { handleFile(e.target.files[0]); e.target.value = ""; } }} />
            <input id="rs-gallery-change" type="file" accept="image/*" style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} onChange={e => { if (e.target.files[0]) { handleFile(e.target.files[0]); e.target.value = ""; } }} />
          </div>

          {error && <div className="fadeUp" style={{ marginTop: 12, padding: "12px 16px", background: "rgba(220,80,80,0.1)", border: "1px solid rgba(220,80,80,0.3)", borderRadius: 10, fontFamily: "DM Sans, sans-serif", fontSize: 13, color: "#ff8080" }}>{error}</div>}

          {/* Style picker */}
          <div className="fadeUp fade3" style={{ marginTop: 36 }}>
            <div style={{ fontFamily: "Syne, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 14 }}>Choose a Style</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
              {STYLES.map(s => (
                <button key={s.id} onClick={() => setSelectedStyle(s.id)}
                  style={{ background: selectedStyle === s.id ? `linear-gradient(135deg, ${s.color}22, ${s.color}11)` : "rgba(255,255,255,0.02)", border: `1.5px solid ${selectedStyle === s.id ? s.color : "rgba(255,255,255,0.08)"}`, borderRadius: 12, padding: "14px 12px", cursor: "pointer", textAlign: "left", transition: "all 0.2s", transform: selectedStyle === s.id ? "translateY(-1px)" : "none" }}>
                  <div style={{ fontSize: 18, marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 12, color: selectedStyle === s.id ? "#fff" : "rgba(255,255,255,0.65)", marginBottom: 3 }}>{s.label}</div>
                  <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 11, color: selectedStyle === s.id ? s.color : "rgba(255,255,255,0.3)" }}>{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom prompt */}
          <div className="fadeUp fade4" style={{ marginTop: 20 }}>
            <input value={customPrompt} onChange={e => setCustomPrompt(e.target.value)}
              placeholder="Optional: add a detail (e.g. 'with a fireplace and exposed brick')"
              style={{ width: "100%", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "12px 16px", fontFamily: "DM Sans, sans-serif", fontSize: 13, color: "#e8e0d8", outline: "none" }}
            />
          </div>

          {/* CTA */}
          <div className="fadeUp fade5" style={{ marginTop: 28, textAlign: "center" }}>
            <button onClick={startGeneration} disabled={!imageFile}
              style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 15, letterSpacing: 1, textTransform: "uppercase", background: imageFile ? `linear-gradient(135deg, ${currentStyle.color}, ${currentStyle.color}99)` : "rgba(255,255,255,0.06)", color: imageFile ? "#0E0D0B" : "rgba(255,255,255,0.2)", border: "none", borderRadius: 30, padding: "16px 48px", cursor: imageFile ? "pointer" : "not-allowed", boxShadow: imageFile ? `0 8px 40px ${currentStyle.color}44` : "none", transition: "all 0.3s" }}>
              {credits <= 0 && !isUnlimited ? "🔒 Unlock to Generate" : "✦ Generate Redesign"}
            </button>
            <div style={{ marginTop: 10, fontFamily: "DM Sans, sans-serif", fontSize: 12, color: "rgba(255,255,255,0.2)" }}>
              {isUnlimited ? "Unlimited generations active" : `${credits} free design${credits !== 1 ? "s" : ""} remaining`}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          PHASE: LOADING
      ══════════════════════════════════════════ */}
      {phase === "loading" && (
        <div style={{ minHeight: "80vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, textAlign: "center" }}>
          {imagePreview && (
            <div style={{ position: "relative", marginBottom: 40, borderRadius: 16, overflow: "hidden", width: "min(400px, 90vw)", aspectRatio: "4/3" }}>
              <img src={imagePreview} alt="Room" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.35 }} />
              <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, ${currentStyle.color}33 0%, transparent 70%)`, animation: "pulse 2s ease-in-out infinite" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 56, height: 56, border: `3px solid ${currentStyle.color}33`, borderTop: `3px solid ${currentStyle.color}`, borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              </div>
            </div>
          )}
          <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 24, color: "#fff", marginBottom: 10 }}>Redesigning your room…</div>
          <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 15, color: currentStyle.color, marginBottom: 32, minHeight: 24 }}>{LOADING_MSGS[loadingMsg]}</div>
          <div style={{ width: "min(400px,80vw)", height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2, overflow: "hidden" }}>
            <div style={{ height: "100%", background: `linear-gradient(90deg, ${currentStyle.color}, ${currentStyle.color}88)`, animation: "progress 25s ease-in-out forwards", borderRadius: 2 }} />
          </div>
          <div style={{ marginTop: 14, fontFamily: "DM Sans, sans-serif", fontSize: 12, color: "rgba(255,255,255,0.2)" }}>Applying {currentStyle.label} style — this takes ~20 seconds</div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          PHASE: RESULTS
      ══════════════════════════════════════════ */}
      {phase === "results" && results && (
        <div style={{ maxWidth: 920, margin: "0 auto", padding: "40px 20px 100px" }}>

          <div className="fadeUp" style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: currentStyle.color }} />
              <span style={{ fontFamily: "Syne, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: currentStyle.color }}>{currentStyle.label}</span>
            </div>
            <h2 style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 26, color: "#fff", margin: 0, letterSpacing: -0.5 }}>Your Redesigned Room</h2>
          </div>

          {/* Variation tabs */}
          {results.images?.length > 1 && (
            <div className="fadeUp fade2" style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {results.images.map((_, i) => (
                <button key={i} onClick={() => setActiveVariation(i)}
                  style={{ fontFamily: "Syne, sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: 1, background: activeVariation === i ? currentStyle.color : "rgba(255,255,255,0.04)", color: activeVariation === i ? "#0E0D0B" : "rgba(255,255,255,0.5)", border: `1px solid ${activeVariation === i ? currentStyle.color : "rgba(255,255,255,0.1)"}`, padding: "8px 20px", borderRadius: 20, cursor: "pointer", transition: "all 0.2s" }}>
                  Variation {i + 1}
                </button>
              ))}
            </div>
          )}

          {/* Before / After Slider */}
          <div className="fadeUp fade2">
            <BeforeAfterSlider
              beforeSrc={imagePreview}
              afterSrc={results.images?.[activeVariation]}
            />
            <div style={{ marginTop: 8, fontFamily: "DM Sans, sans-serif", fontSize: 11, color: "rgba(255,255,255,0.25)", textAlign: "center" }}>← Drag to compare before / after →</div>
          </div>

          {/* Action buttons */}
          <div className="fadeUp fade3" style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
            <button onClick={downloadResult} style={{ flex: 1, minWidth: 120, fontFamily: "Syne, sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", background: currentStyle.color, color: "#0E0D0B", border: "none", borderRadius: 24, padding: "12px 20px", cursor: "pointer", boxShadow: `0 4px 20px ${currentStyle.color}44` }}>
              {downloaded ? "✓ Saved" : "↓ Download"}
            </button>
            <button onClick={() => navigator.share ? navigator.share({ title: "My RoomSnap AI redesign", url: window.location.href }) : navigator.clipboard.writeText(window.location.href)}
              style={{ flex: 1, minWidth: 120, fontFamily: "Syne, sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 24, padding: "12px 20px", cursor: "pointer" }}>
              ↗ Share
            </button>
            <button onClick={startGeneration}
              style={{ flex: 1, minWidth: 120, fontFamily: "Syne, sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.7)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 24, padding: "12px 20px", cursor: "pointer" }}>
              ↻ Redo
            </button>
          </div>

          {/* Try another style */}
          <div className="fadeUp fade3" style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {STYLES.filter(s => s.id !== selectedStyle).map(s => (
              <button key={s.id} onClick={() => { setSelectedStyle(s.id); setTimeout(startGeneration, 50); }}
                style={{ fontFamily: "DM Sans, sans-serif", fontSize: 12, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.45)", padding: "7px 14px", borderRadius: 20, cursor: "pointer", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = s.color; e.currentTarget.style.color = s.color; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "rgba(255,255,255,0.45)"; }}>
                {s.icon} Try {s.label}
              </button>
            ))}
          </div>

          {/* Make This Real — furniture with real Amazon links */}
          <div className="fadeUp fade4" style={{ marginTop: 48, borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 36 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: "Syne, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: currentStyle.color, marginBottom: 4 }}>Make This Real</div>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 20, color: "#fff", margin: 0 }}>Shop the Look</h3>
              </div>
              <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)", textAlign: "right" }}>Matched to<br />{currentStyle.label}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {furniture.map((item, i) => (
                <div key={i} className="fadeUp" style={{ animationDelay: `${0.4 + i * 0.07}s` }}>
                  <FurnitureCard item={item} accent={currentStyle.color} />
                </div>
              ))}
            </div>
            <p style={{ fontFamily: "DM Sans, sans-serif", fontSize: 11, color: "rgba(255,255,255,0.2)", textAlign: "center", marginTop: 16 }}>
              As an Amazon Associate, we earn from qualifying purchases.
            </p>
          </div>

          {/* Share card */}
          <div className="fadeUp fade5" style={{ marginTop: 36, padding: 24, background: `linear-gradient(135deg, ${currentStyle.color}11, transparent)`, border: `1px solid ${currentStyle.color}33`, borderRadius: 16, textAlign: "center" }}>
            <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 16, color: "#fff", marginBottom: 6 }}>Love this design?</div>
            <div style={{ fontFamily: "DM Sans, sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 16 }}>Share your RoomSnap to inspire others</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={() => navigator.clipboard?.writeText(window.location.href)} style={{ fontFamily: "Syne, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.1)", padding: "9px 20px", borderRadius: 20, cursor: "pointer" }}>
                🔗 Copy Link
              </button>
              <button onClick={downloadResult} style={{ fontFamily: "Syne, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", background: currentStyle.color, color: "#0E0D0B", border: "none", padding: "9px 20px", borderRadius: 20, cursor: "pointer" }}>
                📸 Save & Share
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Sticky paywall CTA */}
      {credits <= 0 && !isUnlimited && phase !== "loading" && (
        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 50, padding: "14px 20px 28px", background: "linear-gradient(to top, #0E0D0B 55%, transparent)" }}>
          <button onClick={() => setShowPaywall(true)} style={{ width: "100%", maxWidth: 480, margin: "0 auto", display: "block", padding: "17px", background: `linear-gradient(135deg, ${currentStyle.color}, ${currentStyle.color}99)`, color: "#0E0D0B", fontWeight: 800, fontSize: 16, border: "none", borderRadius: 20, cursor: "pointer", fontFamily: "Syne, sans-serif" }}>
            🔒 Unlock More Designs
          </button>
        </div>
      )}

      {showPaywall && <PaywallModal accentColor={currentStyle.color} onClose={() => setShowPaywall(false)} onHaveCode={() => { setShowPaywall(false); setShowUnlock(true); }} />}
      {showUnlock  && <UnlockModal onClose={() => setShowUnlock(false)} onUnlock={refreshCredits} />}
    </div>
  );
}
