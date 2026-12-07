const MOBILE_RE = /^[6-9]\d{9}$/;
const isMobile = v => MOBILE_RE.test(String(v || ""));
const isStrongPassword = v => typeof v === "string" && v.length >= 8 && v.length <= 72 && /[A-Za-z]/.test(v) && /\d/.test(v);
const clean = (v, max = 500) => String(v ?? "").trim().slice(0, max);
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || ""));
module.exports = { isMobile, isStrongPassword, clean, isEmail, MOBILE_RE };
