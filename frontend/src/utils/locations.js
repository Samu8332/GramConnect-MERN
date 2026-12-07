// District > Mandal > Village lists for Andhra Pradesh (online API, same one the original GramConnect used).
// If the API cannot be reached, a small offline demo list is used (demo codes, not official LGD codes).
const API_BASE = "https://mchittineni.github.io/india-village-finder/api/v1";

const FALLBACK = {
  districts: [{ name: "Visakhapatnam", code: "90001" }, { name: "Vizianagaram", code: "90002" }, { name: "Srikakulam", code: "90003" }],
  subdistricts: {
    "90001": [{ name: "Anandapuram", code: "90101" }, { name: "Bheemunipatnam", code: "90102" }, { name: "Pendurthi", code: "90103" }],
    "90002": [{ name: "Bobbili", code: "90104" }, { name: "Cheepurupalli", code: "90105" }],
    "90003": [{ name: "Amadalavalasa", code: "90106" }, { name: "Etcherla", code: "90107" }]
  },
  villages: {
    "90101": [{ name: "Demo Gram", code: "90201" }, { name: "Anandapuram Village", code: "90202" }],
    "90102": [{ name: "Tagarapuvalasa", code: "90203" }, { name: "Mangamaripeta", code: "90204" }],
    "90103": [{ name: "Pendurthi Village", code: "90205" }, { name: "Sabbavaram Road", code: "90206" }],
    "90104": [{ name: "Bobbili Village", code: "90207" }], "90105": [{ name: "Cheepurupalli Village", code: "90208" }],
    "90106": [{ name: "Amadalavalasa Village", code: "90209" }], "90107": [{ name: "Etcherla Village", code: "90210" }]
  }
};

function codeOf(item) {
  for (const c of [item.code, item.lgd_code, item.district_code, item.subdistrict_code, item.village_code, item.id]) {
    if (c !== undefined && c !== null && /^\d+$/.test(String(c))) return String(c);
  }
  if (item.url) { const m = String(item.url).match(/(\d+)(?:\.json)?\/?$/); if (m) return m[1]; }
  return "";
}

const normalize = list => (list || []).map(i => ({ code: codeOf(i), name: i.name || i.title || "" })).filter(i => i.code && i.name);

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Location API error " + res.status);
  return res.json();
}

export async function loadDistricts() {
  try { const d = await getJson(`${API_BASE}/states/andhra_pradesh.json`); const l = normalize(d.districts); if (l.length) return l; } catch (e) { /* use fallback */ }
  return FALLBACK.districts;
}
export async function loadMandals(districtCode) {
  try { const d = await getJson(`${API_BASE}/districts/${encodeURIComponent(districtCode)}.json`); const l = normalize(d.subdistricts); if (l.length) return l; } catch (e) { /* use fallback */ }
  return FALLBACK.subdistricts[districtCode] || [];
}
export async function loadVillages(mandalCode) {
  try { const d = await getJson(`${API_BASE}/subdistricts/${encodeURIComponent(mandalCode)}.json`); const l = normalize(d.villages); if (l.length) return l; } catch (e) { /* use fallback */ }
  return FALLBACK.villages[mandalCode] || [];
}
