import { ruleDefinitions, zoneDefinitions } from "../data/theory";
import type { MarketTrend, Trade, TradeDirection, TradeResult, ZoneType } from "../types";

export function countRulesPassed(trade: Trade) {
  return ruleDefinitions.filter((rule) => trade.rules[rule.id]?.value === "yes").length;
}

export function countRulesAnswered(trade: Trade) {
  return ruleDefinitions.filter((rule) => trade.rules[rule.id]?.value).length;
}

export function isCounterTrend(direction: TradeDirection, marketTrend: MarketTrend) {
  return (
    (direction === "Long" && marketTrend === "Downtrend") ||
    (direction === "Short" && marketTrend === "Uptrend")
  );
}

export function getTrendWarning(direction: TradeDirection, marketTrend: MarketTrend) {
  if (isCounterTrend(direction, marketTrend)) {
    return {
      tone: "danger" as const,
      text: "Counter-trend warning: the strategy says we do not trade counter trend.",
    };
  }

  if (marketTrend === "Sideways") {
    return {
      tone: "caution" as const,
      text: "Sideways market: trend edge is unclear, so use stricter timing and profit-margin checks.",
    };
  }

  return {
    tone: "success" as const,
    text: "Trade direction is aligned with the selected market trend.",
  };
}

export function zoneMatchesDirection(zoneType: ZoneType, direction: TradeDirection) {
  return zoneDefinitions[zoneType].bestFor === direction;
}

export function resultClass(result: TradeResult) {
  return `result-${result.toLowerCase()}`;
}

export function getDashboardStats(trades: Trade[]) {
  const total = trades.length;
  const wins = trades.filter((trade) => trade.result === "Win").length;
  const losses = trades.filter((trade) => trade.result === "Loss").length;
  const completed = wins + losses;
  const winRate = completed ? (wins / completed) * 100 : 0;

  const rrValues = trades
    .map((trade) => Number.parseFloat(trade.riskReward))
    .filter((value) => Number.isFinite(value));
  const averageRiskReward = rrValues.length
    ? rrValues.reduce((sum, value) => sum + value, 0) / rrValues.length
    : 0;

  const failedRules = ruleDefinitions.map((rule) => ({
    rule,
    count: trades.filter((trade) => trade.rules[rule.id]?.value === "no").length,
  }));
  const mostFailed = failedRules.sort((a, b) => b.count - a.count)[0];

  const yesCount = trades.reduce(
    (sum, trade) => sum + ruleDefinitions.filter((rule) => trade.rules[rule.id]?.value === "yes").length,
    0,
  );
  const answeredCount = trades.reduce(
    (sum, trade) => sum + ruleDefinitions.filter((rule) => trade.rules[rule.id]?.value).length,
    0,
  );
  const rulesPassRate = answeredCount ? (yesCount / answeredCount) * 100 : 0;

  return {
    total,
    wins,
    losses,
    winRate,
    averageRiskReward,
    mostFailedRule: mostFailed?.count ? mostFailed.rule.shortLabel : "None yet",
    mostFailedRuleCount: mostFailed?.count ?? 0,
    rulesPassRate,
  };
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

export function formatRatio(value: number) {
  return value ? value.toFixed(2) : "0.00";
}
