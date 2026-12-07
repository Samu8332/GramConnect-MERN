import LangToggle from "./LangToggle";

// Card layout used by Login, Register and Setup
export default function AuthShell({ wide, children }) {
  return (
    <div className="auth-root">
      <div className={"auth-wrap" + (wide ? " wide" : "")}>
        <div className="auth-lang"><LangToggle /></div>
        <div className="auth-card">
          <div className="auth-logo"><i>⌂</i><span>Gram<b>Connect</b></span></div>
          {children}
        </div>
      </div>
    </div>
  );
}
