export const url = (v) => "#/" + (v.name ? "recipe" : "video") + "/" + v.id;
export const lookup = (q) => "#/recipes?q=" + encodeURIComponent(q.trim());

/** Parses both "#/recipes?q=x" and "#recipes?q=x" safely */
export function parseHash(hash) {
  const raw = (hash || "").replace(/^#\/?/, "");
  const [path = "", params = ""] = raw.split("?");
  const [page = "", id = ""] = path.split("/");
  return { page: page.toLowerCase(), id, params };
}

export function durationLabel(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = String(seconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export function formatTime(minutes) {
  if (!minutes) return "—";
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h} hr`;
}

export function fallbackImage(e) {
  const img = e.currentTarget;
  img.onerror = null;
  img.src = "./images/dish-12.webp";
  img.classList.add("fallback");
}

const UNICODE_FRACS = {
  "¼": 0.25,
  "½": 0.5,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
  "⅜": 0.375,
  "⅝": 0.625,
  "⅞": 0.875,
};

function parseQty(token) {
  if (UNICODE_FRACS[token] != null) return UNICODE_FRACS[token];
  if (/^\d+[¼½¾⅓⅔⅛⅜⅝⅞]$/.test(token)) {
    const whole = parseInt(token.slice(0, -1), 10);
    return whole + UNICODE_FRACS[token.slice(-1)];
  }
  if (/^\d+\/\d+$/.test(token)) {
    const [a, b] = token.split("/").map(Number);
    return b ? a / b : NaN;
  }
  return parseFloat(token);
}

function formatQty(value) {
  if (!Number.isFinite(value)) return "";
  const whole = Math.floor(value + 0.001);
  const rem = value - whole;
  const match = Object.entries(UNICODE_FRACS).find(
    ([, frac]) => Math.abs(rem - frac) < 0.055,
  );
  if (match) return (whole ? `${whole}` : "") + match[0];
  if (rem < 0.055) return String(whole);
  if (rem > 0.945) return String(whole + 1);
  return (Math.round(value * 10) / 10).toString();
}

/** Scales leading quantities in an ingredient string by factor (e.g. 2/1, 1.5x) */
export function scaleIngredient(line, factor) {
  if (!factor || Math.abs(factor - 1) < 0.001) return line;
  const rangeRe =
    /^(\d+(?:\.\d+)?|\d+\/\d+|\d*[¼½¾⅓⅔⅛⅜⅝⅞])(\s*[–-]\s*)(\d+(?:\.\d+)?|\d+\/\d+|\d*[¼½¾⅓⅔⅛⅜⅝⅞])(\b|\s)/;
  const rangeMatch = line.match(rangeRe);
  if (rangeMatch) {
    const a = parseQty(rangeMatch[1]) * factor;
    const b = parseQty(rangeMatch[3]) * factor;
    return `${formatQty(a)}${rangeMatch[2]}${formatQty(b)}${rangeMatch[4]}${line.slice(rangeMatch[0].length)}`;
  }
  const singleRe = /^(\d+(?:\.\d+)?|\d+\/\d+|\d*[¼½¾⅓⅔⅛⅜⅝⅞])(\b|\s)/;
  const singleMatch = line.match(singleRe);
  if (!singleMatch) return line;
  const scaled = parseQty(singleMatch[1]) * factor;
  return `${formatQty(scaled)}${singleMatch[2]}${line.slice(singleMatch[0].length)}`;
}

/** Extracts the first cooking duration (in seconds) mentioned in a step */
export function extractStepTimer(step) {
  const hrMatch = step.match(/(\d+(?:\.\d+)?)\s*(?:[–-]\s*(\d+(?:\.\d+)?))?\s*(?:hours?|hrs?)/i);
  if (hrMatch) {
    const mins = parseFloat(hrMatch[2] || hrMatch[1]) * 60;
    return { seconds: Math.round(mins * 60), label: `${hrMatch[2] || hrMatch[1]} hr` };
  }
  const minMatch = step.match(/(\d+)\s*(?:[–-]\s*(\d+))?\s*(?:minutes?|mins?)/i);
  if (minMatch) {
    const mins = parseInt(minMatch[2] || minMatch[1], 10);
    return { seconds: mins * 60, label: `${minMatch[2] || minMatch[1]} min` };
  }
  return null;
}
