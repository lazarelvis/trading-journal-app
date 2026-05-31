const AUTH_STORAGE_KEY = "trade-journal-authenticated";

const configuredUsername = import.meta.env.VITE_APP_USERNAME?.trim() || "admin";
const configuredPasscode = import.meta.env.VITE_APP_PASSCODE?.trim() || "tradejournal";

export function readAuthentication() {
  return sessionStorage.getItem(AUTH_STORAGE_KEY) === "true";
}

export function validateCredentials(username: string, passcode: string) {
  return username.trim() === configuredUsername && passcode === configuredPasscode;
}

export function markAuthenticated() {
  sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
}

export function clearAuthentication() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
}
