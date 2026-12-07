import { useEffect, useState } from "react";
import { api, FILE_BASE } from "../api/client";
import { useLang } from "../context/LangContext";
import { errorText } from "../utils/errors";
import ProgressTracker from "./ProgressTracker";
import Timeline from "./Timeline";
import StatusBadge from "./StatusBadge";

// Citizen tracking: enter the Complaint ID -> see progress bar + timeline
export default function TrackBox() {
  const { t, L } = useLang();
  const [id, setId] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // after a complaint is submitted, put its ID in the box
  useEffect(() => {
    const fill = () => setId(sessionStorage.getItem("gcLastComplaintId") || "");
    window.addEventListener("gc:newComplaint", fill);
    return () => window.removeEventListener("gc:newComplaint", fill);
  }, []);

  const track = async () => {
    const value = id.trim().toUpperCase();
    setResult(null); setError("");
    if (!value) return setError(t("c_enter_id"));
    setLoading(true);
    try {
      const d = await api.get("/complaints/track/" + encodeURIComponent(value));
      setResult(d.complaint);
    } catch (err) {
      setError(err.status === 404 ? t("c_not_found") : errorText(err, t));
    } finally {
      setLoading(false);
    }
  };

  const row = (label, value) => (value ? <p><strong>{label}:</strong> {value}</p> : null);

  return (
    <>
      <div className="track-box">
        <input type="text" id="trackId" value={id} placeholder={L("Example: GC-12345678", "ఉదా: GC-12345678")}
          onChange={e => setId(e.target.value)} onKeyDown={e => { if (e.key === "Enter") track(); }} />
        <button type="button" onClick={track} disabled={loading}>
          <i className="fa-solid fa-magnifying-glass"></i>
          <span>{loading ? t("sending") : L("Track Now", "ఇప్పుడు తెలుసుకోండి")}</span>
        </button>
      </div>

      <div id="trackResult">
        {error ? <p>{error}</p> : null}
        {result ? (
          <div className="tracking-card">
            <h3>{t("c_details")}</h3>
            {row(t("f_id"), result.complaintId)}
            {row(t("f_citizen"), result.name)}
            {row(t("f_mobile"), result.mobile)}
            {row(t("f_district"), result.district)}
            {row(t("f_mandal"), result.mandal)}
            {row(t("f_village"), result.village)}
            {row(t("f_ward"), result.wardNumber)}
            {row(t("f_location"), result.complaintLocation)}
            {row(t("f_category"), result.category)}
            {row(t("f_description"), result.description)}
            {row(t("f_submitted"), new Date(result.submittedAt).toLocaleString())}
            {row(t("f_resolution"), result.resolutionNotes)}
            {result.photo ? (
  <div className="tracking-photo">
    <strong>{L("Uploaded Complaint Photo", "అప్‌లోడ్ చేసిన ఫిర్యాదు ఫోటో")}</strong>
    <img
      src={`${FILE_BASE}${result.photo}`}
      alt="Uploaded complaint"
      style={{
        display: "block",
        width: "100%",
        maxWidth: "400px",
        marginTop: "10px",
        borderRadius: "10px"
      }}
    />
  </div>
) : null}
            <p><strong>{t("f_status")}:</strong> <StatusBadge status={result.status} /></p>
            <ProgressTracker status={result.status} />
            <Timeline history={result.history} />
          </div>
        ) : null}
      </div>
    </>
  );
}
