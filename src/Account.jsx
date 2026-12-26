import { useState } from "react";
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
    <form className="account" onSubmit={submit}>
      {name ? (
        <>
          <strong>Signed in as {name}</strong>
          <button className="link" disabled={busy || disabled}>
            Sign out
          </button>
        </>
      ) : (
        <>
          <strong>Sync saved recipes across devices</strong>
          {["login", "register"].map((option) => (
            <button
              type="button"
              key={option}
              className="link"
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
          {mode && (
            <fieldset disabled={busy}>
              <label>
                Username
                <input
                  name="name"
                  required
                  pattern="[A-Za-z0-9_\-]{3,32}"
                  autoComplete="username"
                  placeholder="3–32 letters, digits, _ or -"
                />
              </label>
              <label>
                Password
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
              <button className="btn">
                {busy ? "Working…" : register ? "Register" : "Continue"}
              </button>
              <small>
                Guest saves stay on this device. Sign out to see them again.
              </small>
            </fieldset>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
