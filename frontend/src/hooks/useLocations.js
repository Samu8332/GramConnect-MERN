import { useEffect, useState } from "react";
import { loadDistricts, loadMandals, loadVillages } from "../utils/locations";

const EMPTY = { districtCode: "", district: "", mandalCode: "", mandal: "", villageCode: "", village: "" };

// Cascading District > Mandal > Village selects.
// `sel` holds {districtCode, district, mandalCode, mandal, villageCode, village}
export default function useLocations() {
  const [districts, setDistricts] = useState([]);
  const [mandals, setMandals] = useState([]);
  const [villages, setVillages] = useState([]);
  const [busy, setBusy] = useState({ d: true, m: false, v: false });
  const [sel, setSel] = useState(EMPTY);

  useEffect(() => {
    let alive = true;
    loadDistricts().then(l => { if (alive) { setDistricts(l); setBusy(b => ({ ...b, d: false })); } });
    return () => { alive = false; };
  }, []);

  const nameOf = (list, code) => (list.find(x => x.code === code) || {}).name || "";

  const pickDistrict = async code => {
    setSel({ ...EMPTY, districtCode: code, district: nameOf(districts, code) });
    setMandals([]); setVillages([]);
    if (!code) return;
    setBusy(b => ({ ...b, m: true }));
    setMandals(await loadMandals(code));
    setBusy(b => ({ ...b, m: false }));
  };

  const pickMandal = async code => {
    setSel(s => ({ ...s, mandalCode: code, mandal: nameOf(mandals, code), villageCode: "", village: "" }));
    setVillages([]);
    if (!code) return;
    setBusy(b => ({ ...b, v: true }));
    setVillages(await loadVillages(code));
    setBusy(b => ({ ...b, v: false }));
  };

  const pickVillage = code => setSel(s => ({ ...s, villageCode: code, village: nameOf(villages, code) }));

  const reset = () => { setSel(EMPTY); setMandals([]); setVillages([]); };

  return { districts, mandals, villages, busy, sel, pickDistrict, pickMandal, pickVillage, reset };
}
