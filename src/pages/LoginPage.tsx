import { LockKeyhole } from "lucide-react";
import { FormEvent, useState } from "react";
import { markAuthenticated, validateCredentials } from "../auth";

interface LoginPageProps {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateCredentials(username, passcode)) {
      setError("Username or passcode is incorrect.");
      return;
    }

    markAuthenticated();
    setError("");
    onLogin();
  }

  return (
    <main className="login-shell">
      <form className="login-panel" onSubmit={handleSubmit}>
        <div className="login-icon">
          <LockKeyhole aria-hidden="true" size={24} />
        </div>
        <p className="eyebrow">Private access</p>
        <h1>Trade Journal</h1>
        <p className="login-copy">Enter your access details to open the journal.</p>

        {error && (
          <div className="alert danger" role="alert">
            <span>{error}</span>
          </div>
        )}

        <label className="field">
          <span>Username</span>
          <input
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Username"
            required
          />
        </label>

        <label className="field">
          <span>Passcode</span>
          <input
            autoComplete="current-password"
            type="password"
            value={passcode}
            onChange={(event) => setPasscode(event.target.value)}
            placeholder="Passcode"
            required
          />
        </label>

        <button className="primary-button" type="submit">
          Unlock Journal
        </button>
      </form>
    </main>
  );
}
