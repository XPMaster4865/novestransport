// Website content that Owner, Co-Owner and Website Builder can edit in the staff portal.
import { SEED } from "./seed.js";

export const SECTIONS = ["about", "routes", "fleet", "photos", "staff", "partners"];
export const CROPS = ["garage", "garage-tall", "none"];

// Only our own images: files in the repo (images/...) or ones uploaded in the portal (api/img/...).
const SRC_RE = /^(images\/[A-Za-z0-9_\/.-]+|api\/img\/[a-z0-9-]+)$/;

const str = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

// Checks and tidies one section. Returns the clean data, or throws with a message for the portal.
export function cleanSection(section, data) {
  if (!Array.isArray(data)) throw new Error("Bad data");
  switch (section) {
    case "about": {
      const out = data.map((p) => str(p, 2000)).filter(Boolean).slice(0, 10);
      if (!out.length) throw new Error("About us can't be empty");
      return out;
    }
    case "routes":
      return data
        .slice(0, 300)
        .map((r) => ({ num: str(r?.num, 12), from: str(r?.from, 80), to: str(r?.to, 80) }))
        .filter((r) => r.num || r.from || r.to)
        .map((r) => {
          if (!r.num) throw new Error("Every route needs a number");
          return r;
        });
    case "fleet":
      return data.slice(0, 150).map((b) => {
        const name = str(b?.name, 60);
        const src = String(b?.src ?? "");
        if (!name) throw new Error("Every bus needs a name");
        if (!SRC_RE.test(src)) throw new Error(`Missing or bad photo for ${name}`);
        return { name, src, crop: CROPS.includes(b?.crop) ? b.crop : "none" };
      });
    case "photos":
      return data.slice(0, 300).map((p) => {
        const src = String(p?.src ?? "");
        if (!SRC_RE.test(src)) throw new Error("Bad photo");
        return { src, caption: str(p?.caption, 80), alt: str(p?.alt, 120) };
      });
    case "staff":
      return data.slice(0, 40).map((r) => {
        const role = str(r?.role, 40);
        if (!role) throw new Error("Every role needs a name");
        const people = (Array.isArray(r?.people) ? r.people : [])
          .slice(0, 30)
          .map((p) => ({ name: str(p?.name, 40), user: str(p?.user, 40).replace(/^@+/, "") }))
          .filter((p) => p.name || p.user)
          .map((p) => ({ name: p.name || p.user, user: p.user }));
        return { group: str(r?.group, 40) || "Staff", role, desc: str(r?.desc, 300), people };
      });
    case "partners":
      return data.slice(0, 60).map((p) => {
        const name = str(p?.name, 60);
        if (!name) throw new Error("Every partner needs a name");
        const logo = String(p?.logo ?? "");
        if (logo && !SRC_RE.test(logo)) throw new Error(`Bad logo for ${name}`);
        return { name, logo };
      });
    default:
      throw new Error("Unknown section");
  }
}

export async function loadContent(env) {
  const saved = env.NOVES_KV ? (await env.NOVES_KV.get("content", "json")) || {} : {};
  const out = {};
  for (const s of SECTIONS) out[s] = Array.isArray(saved[s]) ? saved[s] : SEED[s];
  return out;
}

// Uploaded image ids used anywhere in the content.
export function uploadedIds(content) {
  const ids = new Set();
  const srcs = [...(content.fleet || []), ...(content.photos || [])].map((x) => x.src)
    .concat((content.partners || []).map((x) => x.logo));
  for (const src of srcs) {
    const m = /^api\/img\/([a-z0-9-]+)$/.exec(src || "");
    if (m) ids.add(m[1]);
  }
  return ids;
}
