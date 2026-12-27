import { useState } from "react";
import { Cloud, LogOut, ShieldCheck, UserCheck } from "lucide-react";
import { request } from "./client";

export default function Account({ name, onChange, disabled }) {
  const [mode, setMode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const register = mode === "register";

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const credentials = Object.fromEntries(new FormData(event.currentTarget));
      onChange(
        await request(name ? "logout" : mode, "POST", credentials, name),
      );
      setMode("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="account-card" onSubmit={submit}>
      {name ? (
        <div className="account-signed-in">
          <div className="account-identity">
            <span className="account-avatar" aria-hidden="true">
              <UserCheck size={18} />
            </span>
            <div>
              <strong>Signed in as {name}</strong>
              <small>Your saved recipes sync securely across devices.</small>
            </div>
          </div>
          <button className="btn btn-outline" disabled={busy || disabled}>
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      ) : (
        <>
          <div className="account-head">
            <div className="account-identity">
              <span className="account-avatar" aria-hidden="true">
                <Cloud size={18} />
              </span>
              <div>
                <strong>Sync your recipe box across devices</strong>
                <small>Guest saves stay local on this browser.</small>
              </div>
            </div>
            <div className="account-tabs">
              {["login", "register"].map((option) => (
                <button
                  type="button"
                  key={option}
                  className={`btn ${mode === option ? "btn-primary" : "btn-outline"}`}
                  disabled={busy}
                  aria-expanded={option === mode}
                  onClick={() => {
                    setError("");
                    setMode(mode === option ? "" : option);
                  }}
                >
                  {option === "login" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>
          </div>

          {mode && (
            <fieldset disabled={busy} className="account-fields">
              <label>
                <span>Username</span>
                <input
                  name="name"
                  required
                  pattern="[A-Za-z0-9_\-]{3,32}"
                  autoComplete="username"
                  placeholder="3–32 letters, digits, _ or -"
                />
              </label>
              <label>
                <span>Password</span>
                <input
                  type="password"
                  name="password"
                  minLength={12}
                  maxLength={128}
                  required
                  autoComplete={register ? "new-password" : "current-password"}
                  placeholder="At least 12 characters"
                />
              </label>
              <button className="btn btn-primary account-submit">
                {busy ? "Working…" : register ? "Register" : "Continue"}
              </button>
              <small className="account-hint">
                <ShieldCheck size={14} aria-hidden="true" />
                Guest saves remain on this device. Sign out to view them again.
              </small>
            </fieldset>
          )}
        </>
      )}
      {error && (
        <p className="account-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
