import { createEmptyRuleAnswers, ruleDefinitions } from "../data/theory";
import { fundamentalTypes, tradeMoveTypes, type Trade } from "../types";

const TRADES_API_URL = "/api/trades";
const LEGACY_STORAGE_KEY = "trade-journal-strategy-validator:v1";

function normalizeTrade(raw: Partial<Trade>): Trade | null {
  if (!raw || typeof raw !== "object" || !raw.id) {
    return null;
  }

  const rules = createEmptyRuleAnswers();
  for (const rule of ruleDefinitions) {
    const value = raw.rules?.[rule.id]?.value;
    rules[rule.id] = {
      value: value === "yes" || value === "no" ? value : "",
      notes: raw.rules?.[rule.id]?.notes ?? "",
    };
  }

  const session = tradeMoveTypes.includes(raw.session as (typeof tradeMoveTypes)[number])
    ? raw.session ?? "Impulse"
    : "Impulse";
  const fundamentals =
    raw.fundamentals === "yes" || raw.fundamentals === "no" ? raw.fundamentals : "";
  const fundamentalsType =
    raw.fundamentals === "yes" &&
    fundamentalTypes.includes(raw.fundamentalsType as (typeof fundamentalTypes)[number])
      ? raw.fundamentalsType ?? ""
      : "";

  return {
    id: raw.id,
    symbol: raw.symbol ?? "",
    date: raw.date ?? "",
    session,
    timeframe: raw.timeframe ?? "",
    direction: raw.direction ?? "Long",
    marketTrend: raw.marketTrend ?? "Uptrend",
    fundamentals,
    fundamentalsType,
    zoneType: raw.zoneType ?? "DBR",
    entryPrice: raw.entryPrice ?? "",
    stopLoss: raw.stopLoss ?? "",
    takeProfit: raw.takeProfit ?? "",
    riskReward: raw.riskReward ?? "",
    result: raw.result ?? "Pending",
    notes: raw.notes ?? "",
    screenshotDataUrl: raw.screenshotDataUrl,
    screenshotName: raw.screenshotName,
    rules,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
  };
}

export async function loadTrades(): Promise<Trade[]> {
  const response = await fetch(TRADES_API_URL, { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Could not load trades from data/trades.json.");
  }

  const parsed = await response.json();

  if (!Array.isArray(parsed)) {
    return [];
  }

  const fileTrades = parsed
    .map((item) => normalizeTrade(item))
    .filter((trade): trade is Trade => Boolean(trade));

  if (fileTrades.length) {
    return fileTrades;
  }

  const legacyTrades = loadLegacyLocalStorageTrades();
  if (legacyTrades.length) {
    await saveTrades(legacyTrades);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    return legacyTrades;
  }

  return fileTrades;
}

export async function saveTrades(trades: Trade[]) {
  const response = await fetch(TRADES_API_URL, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(trades),
  });

  if (!response.ok) {
    throw new Error("Could not save trades to data/trades.json.");
  }
}

function loadLegacyLocalStorageTrades() {
  try {
    const stored = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((item) => normalizeTrade(item))
      .filter((trade): trade is Trade => Boolean(trade));
  } catch {
    return [];
  }
}
