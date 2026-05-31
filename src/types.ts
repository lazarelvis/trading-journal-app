export const zoneTypes = ["DBR", "RBR", "RBD", "DBD"] as const;
export type ZoneType = (typeof zoneTypes)[number];

export const tradeDirections = ["Long", "Short"] as const;
export type TradeDirection = (typeof tradeDirections)[number];

export const marketTrends = ["Uptrend", "Downtrend", "Sideways"] as const;
export type MarketTrend = (typeof marketTrends)[number];

export const tradeResults = ["Win", "Loss", "Breakeven", "Pending"] as const;
export type TradeResult = (typeof tradeResults)[number];

export const tradeMoveTypes = ["Impulse", "Correction"] as const;

export type YesNo = "yes" | "no";

export type RuleId =
  | "departure"
  | "base"
  | "freshness"
  | "originality"
  | "flipZone"
  | "lol"
  | "bigBrother"
  | "profitMargin"
  | "arrival";

export interface RuleAnswer {
  value: YesNo | "";
  notes: string;
}

export type RuleAnswerMap = Record<RuleId, RuleAnswer>;

export interface TheoryImage {
  src: string;
  alt: string;
  caption: string;
  transcription?: string;
}

export interface TheoryTextBlock {
  title: string;
  body: string[];
}

export interface Trade {
  id: string;
  symbol: string;
  date: string;
  session: string;
  timeframe: string;
  direction: TradeDirection;
  marketTrend: MarketTrend;
  zoneType: ZoneType;
  entryPrice: string;
  stopLoss: string;
  takeProfit: string;
  riskReward: string;
  result: TradeResult;
  notes: string;
  screenshotDataUrl?: string;
  screenshotName?: string;
  rules: RuleAnswerMap;
  createdAt: string;
  updatedAt: string;
}

export type TradeFormValues = Omit<Trade, "id" | "createdAt" | "updatedAt">;

export interface RuleDefinition {
  id: RuleId;
  order: number;
  label: string;
  shortLabel: string;
  group: "Zone Structure" | "Zone Nature" | "Zone Location";
  importance: "Important" | "Additional";
  documentAnchor: string;
  theory: string;
  validationPrompt: string;
  images: TheoryImage[];
}
