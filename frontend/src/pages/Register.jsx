import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useLang } from "../context/LangContext";
import useLocations from "../hooks/useLocations";
import { errorText } from "../utils/errors";
import { DEPARTMENTS } from "../utils/status";
import AuthShell from "../components/AuthShell";

// Staff registration. The account stays "pending" until the Super Admin approves it.
export default function Register() {
  const { t } = useLang();
  const loc = useLocations();
  const [role, setRole] = useState("ward");
  const [f, setF] = useState({ name: "", mobile: "", email: "", password: "", password2: "", wardNumber: "", department: "", designation: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const fail = text => { setMsg({ type: "error", text }); };

  const submit = async e => {
    e.preventDefault();
    const s = loc.sel;
    if (!f.name.trim()) return fail(t("required_field"));
    if (!/^[6-9]\d{9}$/.test(f.mobile)) return fail(t("err_mobile"));
    if (!(f.password.length >= 8 && /[A-Za-z]/.test(f.password) && /\d/.test(f.password))) return fail(t("err_pw"));
    if (f.password !== f.password2) return fail(t("err_pw_match"));
    if (!s.districtCode) return fail(t("err_district"));

    const body = { role, name: f.name.trim(), mobile: f.mobile, email: f.email.trim(), password: f.password, districtCode: s.districtCode, district: s.district };
    if (role === "officer") {
      if (!f.department) return fail(t("err_dept"));
      body.department = f.department; body.designation = f.designation;
    } else {
      if (!s.mandalCode || !s.villageCode) return fail(t("err_area"));
      Object.assign(body, { mandalCode: s.mandalCode, mandal: s.mandal, villageCode: s.villageCode, village: s.village });
      if (role === "ward") { if (!f.wardNumber.trim()) return fail(t("required_field")); body.wardNumber = f.wardNumber.trim(); }
    }

    setBusy(true); setMsg(null);
    try {
      await api.post("/auth/register", body);
      setMsg({ type: "ok", text: t("reg_done") });
      setF({ name: "", mobile: "", email: "", password: "", password2: "", wardNumber: "", department: "", designation: "" });
      loc.reset();
    } catch (err) {
      fail(errorText(err, t));
    } finally { setBusy(false); }
  };

  return (
    <AuthShell wide>
      <h1>{t("reg_title")}</h1>
      <p className="sub">{t("reg_sub")}</p>

      <form onSubmit={submit} noValidate>
        <label>{t("reg_role")}</label>
        <div className="role-tabs">
          {["ward", "panchayat", "officer"].map(r => (
            <button type="button" key={r} className={role === r ? "active" : ""} onClick={() => setRole(r)}>{t("role_" + r)}</button>
          ))}
        </div>

        <div className="grid2">
          <div><label htmlFor="rName">{t("reg_name")}</label><input id="rName" type="text" value={f.name} onChange={e => set("name", e.target.value)} /></div>
          <div><label htmlFor="rMobile">{t("reg_mobile")}</label><input id="rMobile" type="tel" maxLength={10} value={f.mobile} onChange={e => set("mobile", e.target.value.replace(/\D/g, ""))} /></div>
        </div>

        <label htmlFor="rEmail">{t("reg_email")}</label>
        <input id="rEmail" type="email" value={f.email} onChange={e => set("email", e.target.value)} />

        <div className="grid2">
          <div>
            <label htmlFor="district">{t("f_district")}</label>
            <select id="district" value={loc.sel.districtCode} onChange={e => loc.pickDistrict(e.target.value)} disabled={loc.busy.d}>
              <option value="">{loc.busy.d ? t("loading") : t("sel_district")}</option>
              {loc.districts.map(d => <option key={d.code} value={d.code}>{d.name}</option>)}
            </select>
          </div>
          {role !== "officer" ? (
            <div>
              <label htmlFor="mandal">{t("f_mandal")}</label>
              <select id="mandal" value={loc.sel.mandalCode} onChange={e => loc.pickMandal(e.target.value)} disabled={!loc.sel.districtCode || loc.busy.m}>
                <option value="">{loc.sel.districtCode ? t("sel_mandal") : t("first_district")}</option>
                {loc.mandals.map(m => <option key={m.code} value={m.code}>{m.name}</option>)}
              </select>
            </div>
          ) : null}
        </div>

        {role !== "officer" ? (
          <div className="grid2">
            <div>
              <label htmlFor="village">{t("f_village")}</label>
              <select id="village" value={loc.sel.villageCode} onChange={e => loc.pickVillage(e.target.value)} disabled={!loc.sel.mandalCode || loc.busy.v}>
                <option value="">{loc.sel.mandalCode ? t("sel_village") : t("first_mandal")}</option>
                {loc.villages.map(v => <option key={v.code} value={v.code}>{v.name}</option>)}
              </select>
            </div>
            {role === "ward" ? (
              <div><label htmlFor="wardNumber">{t("reg_ward")}</label><input id="wardNumber" type="text" maxLength={10} placeholder="1" value={f.wardNumber} onChange={e => set("wardNumber", e.target.value)} /></div>
            ) : null}
          </div>
        ) : (
          <>
            <label htmlFor="department">{t("reg_dept")}</label>
            <select id="department" value={f.department} onChange={e => set("department", e.target.value)}>
              <option value="">—</option>
              {DEPARTMENTS.map(d => <option key={d.value} value={d.value}>{t(d.key)}</option>)}
            </select>
            <label htmlFor="designation">{t("reg_designation")}</label>
            <input id="designation" type="text" value={f.designation} onChange={e => set("designation", e.target.value)} />
          </>
        )}

        <div className="grid2">
          <div><label htmlFor="rPw">{t("reg_pw")}</label><input id="rPw" type="password" autoComplete="new-password" value={f.password} onChange={e => set("password", e.target.value)} /></div>
          <div><label htmlFor="rPw2">{t("reg_pw2")}</label><input id="rPw2" type="password" autoComplete="new-password" value={f.password2} onChange={e => set("password2", e.target.value)} /></div>
        </div>

        <button className="auth-btn" type="submit" disabled={busy}>{busy ? t("sending") : t("reg_btn")}</button>
        {msg ? <div className={"auth-msg " + msg.type} role="alert">{msg.text}</div> : null}
      </form>

      <div className="auth-links">
        <span>{t("have_account")} <Link to="/login">{t("login_link")}</Link></span>
        <Link to="/">{t("back_home")}</Link>
      </div>
    </AuthShell>
  );
}
