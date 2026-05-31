import { useEffect, useMemo, useState } from "react";
import { clearAuthentication, readAuthentication } from "./auth";
import { Layout } from "./components/Layout";
import { AddTrade } from "./pages/AddTrade";
import { Dashboard } from "./pages/Dashboard";
import { LoginPage } from "./pages/LoginPage";
import { RuleLibrary } from "./pages/RuleLibrary";
import { TradeDetails } from "./pages/TradeDetails";
import { TradeJournal } from "./pages/TradeJournal";
import { loadTrades, saveTrades } from "./storage/trades";
import type { Trade, TradeFormValues } from "./types";

type Route =
  | { page: "dashboard" }
  | { page: "add" }
  | { page: "journal" }
  | { page: "rules" }
  | { page: "details"; id: string }
  | { page: "edit"; id: string };

function parseHash(hash: string): Route {
  const normalized = hash.replace(/^#/, "") || "/";
  const parts = normalized.split("/").filter(Boolean);

  if (!parts.length) {
    return { page: "dashboard" };
  }

  if (parts[0] === "add") {
    return { page: "add" };
  }

  if (parts[0] === "journal") {
    return { page: "journal" };
  }

  if (parts[0] === "rules") {
    return { page: "rules" };
  }

  if (parts[0] === "trades" && parts[1]) {
    if (parts[2] === "edit") {
      return { page: "edit", id: parts[1] };
    }
    return { page: "details", id: parts[1] };
  }

  return { page: "dashboard" };
}

function createId() {
  if ("crypto" in window && "randomUUID" in window.crypto) {
    return window.crypto.randomUUID();
  }

  return `trade-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => readAuthentication());
  const [trades, setTrades] = useState<Trade[]>([]);
  const [currentHash, setCurrentHash] = useState(() => window.location.hash || "#/");
  const [isLoadingTrades, setIsLoadingTrades] = useState(true);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    const handleHashChange = () => setCurrentHash(window.location.hash || "#/");
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setIsLoadingTrades(false);
      return;
    }

    let isActive = true;
    setIsLoadingTrades(true);

    async function loadJsonTrades() {
      try {
        const loadedTrades = await loadTrades();
        if (isActive) {
          setTrades(loadedTrades);
          setStorageError("");
        }
      } catch (error) {
        if (isActive) {
          setStorageError(error instanceof Error ? error.message : "Could not load trades.");
        }
      } finally {
        if (isActive) {
          setIsLoadingTrades(false);
        }
      }
    }

    void loadJsonTrades();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated]);

  const route = useMemo(() => parseHash(currentHash), [currentHash]);

  function navigate(hash: string) {
    window.location.hash = hash;
    setCurrentHash(hash);
  }

  async function upsertTrade(values: TradeFormValues, id?: string) {
    const now = new Date().toISOString();
    let savedTrade: Trade;
    let nextTrades: Trade[];

    if (id) {
      const existing = trades.find((trade) => trade.id === id);
      savedTrade = {
        ...values,
        id,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      nextTrades = trades.map((trade) => (trade.id === id ? savedTrade : trade));
    } else {
      savedTrade = {
        ...values,
        id: createId(),
        createdAt: now,
        updatedAt: now,
      };
      nextTrades = [savedTrade, ...trades];
    }

    try {
      await saveTrades(nextTrades);
      setTrades(nextTrades);
      setStorageError("");
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Could not save trade.");
      throw error;
    }

    return savedTrade;
  }

  async function deleteTrade(tradeId: string) {
    const nextTrades = trades.filter((trade) => trade.id !== tradeId);
    try {
      await saveTrades(nextTrades);
      setTrades(nextTrades);
      setStorageError("");
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Could not delete trade.");
      throw error;
    }
  }

  function logout() {
    clearAuthentication();
    setIsAuthenticated(false);
    setTrades([]);
    setStorageError("");
    setIsLoadingTrades(false);
    navigate("#/");
  }

  const tradeForRoute =
    route.page === "details" || route.page === "edit"
      ? trades.find((trade) => trade.id === route.id)
      : undefined;

  if (!isAuthenticated) {
    return <LoginPage onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <Layout currentHash={currentHash} onLogout={logout}>
      {storageError && (
        <div className="alert danger app-alert" role="alert">
          <span>{storageError}</span>
        </div>
      )}

      {isLoadingTrades && (
        <div className="empty-state">
          <h1>Loading trades</h1>
          <p>Reading saved entries from data/trades.json.</p>
        </div>
      )}

      {!isLoadingTrades && (
        <>
      {route.page === "dashboard" && <Dashboard trades={trades} navigate={navigate} />}
      {route.page === "add" && <AddTrade onSave={upsertTrade} navigate={navigate} />}
      {route.page === "journal" && (
        <TradeJournal trades={trades} navigate={navigate} onDelete={deleteTrade} />
      )}
      {route.page === "rules" && <RuleLibrary />}
      {route.page === "details" && (
        <TradeDetails trade={tradeForRoute} navigate={navigate} onDelete={deleteTrade} />
      )}
      {route.page === "edit" && (
        <AddTrade trade={tradeForRoute} onSave={upsertTrade} navigate={navigate} />
      )}
        </>
      )}
    </Layout>
  );
}
