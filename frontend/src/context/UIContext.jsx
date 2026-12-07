// Toasts + pop-up dialogs (confirm, form, custom) used by every page.
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useLang } from "./LangContext";

const UIContext = createContext(null);

function FormDialog({ title, fields, submitKey, onDone }) {
  const { t } = useLang();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(f => [f.id, f.value || ""])));
  const [errors, setErrors] = useState({});
  const set = (id, v) => setValues(prev => ({ ...prev, [id]: v }));

  const submit = e => {
    e.preventDefault();
    const errs = {};
    const out = {};
    fields.forEach(f => {
      const v = String(values[f.id] || "").trim();
      if (f.required && !v) errs[f.id] = t("required_field");
      else if (v && f.pattern && !f.pattern.test(v)) errs[f.id] = t(f.patternMsg || "required_field");
      out[f.id] = v;
    });
    setErrors(errs);
    if (!Object.keys(errs).length) onDone(out);
  };

  return (
    <>
      <h3>{title}</h3>
      <form onSubmit={submit} noValidate>
        {fields.map((f, i) => (
          <label className="gc-field" key={f.id}>
            <span>{t(f.label)}{f.required ? " *" : ""}</span>
            {f.type === "select" ? (
              <select autoFocus={i === 0} value={values[f.id]} onChange={e => set(f.id, e.target.value)}>
                <option value="">—</option>
                {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : f.type === "textarea" ? (
              <textarea autoFocus={i === 0} rows={3} placeholder={f.placeholder ? t(f.placeholder) : ""} value={values[f.id]} onChange={e => set(f.id, e.target.value)} />
            ) : (
              <input autoFocus={i === 0} type={f.type || "text"} maxLength={f.maxlength} placeholder={f.placeholder ? t(f.placeholder) : ""} value={values[f.id]} onChange={e => set(f.id, e.target.value)} />
            )}
            <small className="gc-err">{errors[f.id]}</small>
          </label>
        ))}
        <div className="gc-modal-actions">
          <button type="button" className="gc-btn ghost" onClick={() => onDone(null)}>{t("cancel")}</button>
          <button type="submit" className="gc-btn">{t(submitKey || "submit")}</button>
        </div>
      </form>
    </>
  );
}

export function UIProvider({ children }) {
  const { t } = useLang();
  const [toasts, setToasts] = useState([]);
  const [dialogs, setDialogs] = useState([]);
  const nextId = useRef(1);

  const toast = useCallback((message, type = "success") => {
    const id = nextId.current++;
    setToasts(list => [...list, { id, message, type }]);
    setTimeout(() => setToasts(list => list.filter(x => x.id !== id)), 3400);
  }, []);

  // generic: render(close) returns JSX. Returns close().
  const modal = useCallback((render, onClose) => {
    const id = nextId.current++;
    const close = () => { setDialogs(list => list.filter(d => d.id !== id)); if (onClose) onClose(); };
    setDialogs(list => [...list, { id, render, close }]);
    return close;
  }, []);

  const confirm = useCallback(message => new Promise(resolve => {
    let done = false;
    const finish = (v, close) => { if (!done) { done = true; resolve(v); } close(); };
    modal(close => (
      <>
        <h3>{t("confirm")}</h3>
        <p className="gc-modal-text">{message}</p>
        <div className="gc-modal-actions">
          <button className="gc-btn ghost" onClick={() => finish(false, close)}>{t("cancel")}</button>
          <button className="gc-btn" onClick={() => finish(true, close)}>{t("yes")}</button>
        </div>
      </>
    ), () => { if (!done) { done = true; resolve(false); } });
  }), [modal, t]);

  const form = useCallback((title, fields, submitKey) => new Promise(resolve => {
    let done = false;
    const finish = (v, close) => { if (!done) { done = true; resolve(v); } close(); };
    modal(close => <FormDialog title={title} fields={fields} submitKey={submitKey} onDone={v => finish(v, close)} />,
      () => { if (!done) { done = true; resolve(null); } });
  }), [modal]);

  return (
    <UIContext.Provider value={{ toast, confirm, form, modal }}>
      {children}
      {dialogs.map(d => (
        <div className="gc-overlay" key={d.id} onMouseDown={e => { if (e.target === e.currentTarget) d.close(); }}>
          <div className="gc-modal" role="dialog" aria-modal="true">{d.render(d.close)}</div>
        </div>
      ))}
      <div id="gcToasts">
        {toasts.map(x => <div key={x.id} className={"gc-toast " + x.type}>{x.message}</div>)}
      </div>
    </UIContext.Provider>
  );
}

export const useUI = () => useContext(UIContext);
