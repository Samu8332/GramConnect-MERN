import { useRef, useState } from "react";
import { api } from "../api/client";
import { useLang } from "../context/LangContext";
import { useUI } from "../context/UIContext";
import useLocations from "../hooks/useLocations";
import { errorText } from "../utils/errors";

const CATEGORIES = [
  ["Road Problems", "cat_Road"], ["Water Supply", "cat_Water"], ["Electricity", "cat_Elec"], ["Sanitation", "cat_San"], ["Other", "cat_Other"]
];
const EMPTY = { name: "", mobile: "", wardNumber: "", complaintLocation: "", category: "", description: "" };

// Citizen complaint form (same fields and look as the original home page)
export default function ComplaintForm() {
  const { t, L } = useLang();
  const { toast, modal } = useUI();
  const loc = useLocations();
  const [f, setF] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [sending, setSending] = useState(false);
  const fileRef = useRef(null);
  const set = (k, v) => setF(prev => ({ ...prev, [k]: v }));

  const onPhoto = e => {
    const file = e.target.files[0];
    if (!file) { setPhoto(null); setPreview(""); return; }
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 3 * 1024 * 1024) {
      toast(L("Please select a JPG, PNG or WEBP image under 3 MB.", "3 MB లోపు JPG, PNG లేదా WEBP ఇమేజ్ ఎంచుకోండి."), "error");
      e.target.value = ""; setPhoto(null); setPreview(""); return;
    }
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const submit = async e => {
    e.preventDefault();
    const s = loc.sel;
    if (!f.name.trim() || !f.mobile || !s.districtCode || !s.mandalCode || !s.villageCode || !f.wardNumber.trim() || !f.category || !f.description.trim()) {
      return toast(t("err_fill"), "error");
    }
    if (!/^[6-9]\d{9}$/.test(f.mobile)) return toast(t("err_mobile10"), "error");

    const fd = new FormData();
    Object.entries({ ...f, ...s }).forEach(([k, v]) => fd.append(k, v));
    if (photo) fd.append("photo", photo);

    setSending(true);
    try {
      const d = await api.upload("/complaints", fd);
      sessionStorage.setItem("gcLastComplaintId", d.complaintId);
      window.dispatchEvent(new Event("gc:newComplaint"));
      setF(EMPTY); setPhoto(null); setPreview(""); loc.reset();
      if (fileRef.current) fileRef.current.value = "";
      modal(close => (
        <>
          <h3>{t("c_registered")}</h3>
          <p className="gc-modal-text">{t("c_your_id")}:</p>
          <p className="gc-id-box">{d.complaintId}</p>
          <p className="gc-modal-text">{t("c_save_id")}</p>
          <div className="gc-modal-actions"><button className="gc-btn" onClick={close}>{t("close")}</button></div>
        </>
      ));
    } catch (err) {
      toast(errorText(err, t), "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <form id="complaintForm" onSubmit={submit} noValidate>
      <label htmlFor="citizenName">{t("reg_name")}</label>
      <input id="citizenName" type="text" value={f.name} maxLength={80} placeholder={L("Enter your name", "మీ పేరు నమోదు చేయండి")} onChange={e => set("name", e.target.value)} />

      <label htmlFor="mobile">{t("f_mobile")}</label>
      <input id="mobile" type="tel" maxLength={10} value={f.mobile} placeholder={L("10-digit mobile number", "10 అంకెల మొబైల్ నంబర్")} onChange={e => set("mobile", e.target.value.replace(/\D/g, ""))} />

      <h4 className="form-subtitle">{L("Village Location Details", "గ్రామ ప్రాంత వివరాలు")}</h4>

      <label htmlFor="district">{t("f_district")}</label>
      <select id="district" value={loc.sel.districtCode} onChange={e => loc.pickDistrict(e.target.value)} disabled={loc.busy.d}>
        <option value="">{loc.busy.d ? t("loading") : t("sel_district")}</option>
        {loc.districts.map(d => <option key={d.code} value={d.code}>{d.name}</option>)}
      </select>

      <label htmlFor="mandal">{t("f_mandal")}</label>
      <select id="mandal" value={loc.sel.mandalCode} onChange={e => loc.pickMandal(e.target.value)} disabled={!loc.sel.districtCode || loc.busy.m}>
        <option value="">{loc.busy.m ? t("loading") : loc.sel.districtCode ? t("sel_mandal") : t("first_district")}</option>
        {loc.mandals.map(m => <option key={m.code} value={m.code}>{m.name}</option>)}
      </select>

      <label htmlFor="village">{t("f_village")}</label>
      <select id="village" value={loc.sel.villageCode} onChange={e => loc.pickVillage(e.target.value)} disabled={!loc.sel.mandalCode || loc.busy.v}>
        <option value="">{loc.busy.v ? t("loading") : loc.sel.mandalCode ? t("sel_village") : t("first_mandal")}</option>
        {loc.villages.map(v => <option key={v.code} value={v.code}>{v.name}</option>)}
      </select>

      <label htmlFor="wardNumber">{t("ward_label")}</label>
      <input id="wardNumber" type="text" maxLength={10} value={f.wardNumber} placeholder={L("Example: 1", "ఉదా: 1")} onChange={e => set("wardNumber", e.target.value)} />

      <label htmlFor="complaintLocation">{L("Complaint Location / Address", "సమస్య ఉన్న ప్రదేశం / చిరునామా")}</label>
      <textarea id="complaintLocation" maxLength={300} value={f.complaintLocation} placeholder={L("Describe where the problem is located", "సమస్య ఉన్న ప్రదేశాన్ని వివరించండి")} onChange={e => set("complaintLocation", e.target.value)} />

      <label htmlFor="category">{t("f_category")}</label>
      <select id="category" value={f.category} onChange={e => set("category", e.target.value)}>
        <option value="">{L("Select category", "ఫిర్యాదు రకాన్ని ఎంచుకోండి")}</option>
        {CATEGORIES.map(([v, k]) => <option key={v} value={v}>{t(k)}</option>)}
      </select>

      <label htmlFor="description">{L("Complaint Description", "సమస్య వివరాలు")}</label>
      <textarea id="description" maxLength={2000} value={f.description} placeholder={L("Explain your problem...", "మీ సమస్యను వివరించండి...")} onChange={e => set("description", e.target.value)} />

      <label htmlFor="complaintPhoto">{t("photo_label")}</label>
      <input id="complaintPhoto" type="file" accept="image/jpeg,image/png,image/webp" ref={fileRef} onChange={onPhoto} />
      <p className="photo-help">{t("photo_opt")}</p>
      {preview ? <div><img src={preview} alt="preview" style={{ width: "100%", maxHeight: 220, objectFit: "contain", borderRadius: 10, marginTop: 10 }} /></div> : null}

      <button type="submit" className="submit-btn" disabled={sending}>
        <span>{sending ? t("sending") : L("Submit Complaint", "ఫిర్యాదు పంపండి")}</span>
        <i className="fa-solid fa-arrow-right"></i>
      </button>
    </form>
  );
}
