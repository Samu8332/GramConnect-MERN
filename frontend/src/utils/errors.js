// Turn an API error into text in the current language
const CODE_KEYS = { BAD_LOGIN: "login_fail", PENDING: "login_pending", REJECTED: "login_rejected", SUSPENDED: "login_suspended", LOCKED: "login_locked", NETWORK: "net_error", DUPLICATE: "err_exists" };

export function errorText(err, t) {
  if (err && err.code === "DUPLICATE") {
    if (err.field === "email") return t("err_email_exists");
    if (err.field === "mobile") return t("err_mobile_exists");
  }

  const key = CODE_KEYS[err && err.code];
  return key ? t(key) : (err && err.message) || t("net_error");
}
