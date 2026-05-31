import type {
  MarketTrend,
  RuleAnswerMap,
  RuleDefinition,
  TheoryImage,
  TheoryTextBlock,
  ZoneType,
} from "../types";

function strategyImage(fileName: string, caption: string, transcription?: string): TheoryImage {
  return {
    src: `/strategy-images/${fileName}`,
    alt: caption,
    caption,
    transcription,
  };
}

export const documentExtract = [
  "Aplicatie de jurnal si trade management",
  "That covers 3 steps",
  "1. Location - Supply and demand",
  "There are 4 types: DBR, RBR, RBD, DBD",
  "Rules for supply and demand zoning",
  "How identify demand zones",
  "How identify supply zones, those are the rules",
  "Important notes",
  "2. Direction",
  "This is the rule to identify an uptrend",
  "This is how to identify a downtrend",
  "This is how to identify a sideways trend",
  "What do I trade, impulse or correction?",
  "3. Market Timing",
  "For market timing there are 3 types: structure, nature and location",
  "Zone Structure: Departure, Examples departure, Base duration",
  "Zone Nature: Freshness, Originality, Flip Zones, Big Brother/Small Brother principle",
  "Zone Location: Profit Margin, Arrival",
  "3.1 Level on top of level",
  "Trade Management",
  "We don't trade Counter trend",
  "Important Rules: Departure, Base, Freshness, Originality, Flip, LOL, Big Brother",
  "Additional Rules: Profit Margin, Arrival",
];

export const locationTheory = {
  title: "Location - Supply and Demand",
  source:
    "The attached document lists supply and demand zoning, demand zone identification, supply zone identification, and the four zone types: DBR, RBR, RBD, DBD.",
  theory:
    "Use location first. Demand zones are areas where buying pressure previously overwhelmed selling pressure. Supply zones are areas where selling pressure previously overwhelmed buying pressure. The best zones usually show a clear base followed by a strong departure, because that departure is the evidence of imbalance. DBR and RBR are demand patterns. RBD and DBD are supply patterns.",
};

export const sectionImages = {
  location: [
    strategyImage("image1.png", "Location, Direction, and Market Timing overview from the Word document"),
    strategyImage("image2.png", "Timeframes for income strategies"),
    strategyImage("image3.png", "Supply and Demand zoning formation summary"),
    strategyImage("image4.png", "Supply and Demand zoning rule card"),
  ],
  direction: [
    strategyImage("image8.png", "Uptrend analysis rule"),
    strategyImage("image9.png", "Downtrend analysis rule"),
    strategyImage("image10.png", "Sideways trend analysis rule"),
    strategyImage("image11.png", "Impulse versus correction guidance"),
  ],
  marketTiming: [
    strategyImage("image12.png", "Market Timing classification of zone qualifiers"),
  ],
};

export const locationWrittenGuides: TheoryTextBlock[] = [
  {
    title: "Demand Zone Identification Steps",
    body: [
      "Step 1: Find and identify the leg out.",
      "Start at current price. Look below current price and to the left without cutting candles until you find an ideally explosive candle.",
      "Step 2: Find and identify the leg in. The leg in is not so important and consists of decisive or explosive candle(s).",
      "Step 3: Find and identify the basing candles. The base should consist of one or more indecisive candles. Options: wider or preferred.",
    ],
  },
  {
    title: "Supply Zone Identification Steps",
    body: [
      "Step 1: Look above current price and to the left without crossing candles.",
      "Until you find the first decisive or explosive red candle, which is the leg out. Place a vertical line on your leg out.",
      "Step 2 and 3: Find the base and the leg in. Place another vertical line on your leg in. In doing so, you isolate the base.",
      "Use the Fibonacci price retracement lines to draw both the proximal and distal line. Note that proximal should go first, and then the distal, to calculate your risk/reward propositions.",
      "Create a box and place it into the base. This shows the origin of imbalance.",
    ],
  },
  {
    title: "Important Supply and Demand Zoning Note",
    body: [
      "Take Away:",
      "1st: Not all levels and zones will be used for SET.",
      "2nd: Future price or future trend is created by price travelling in between, forth and back, from monthly high-quality demand to monthly high-quality supply.",
    ],
  },
];

export const zoneDefinitions: Record<
  ZoneType,
  { name: string; family: "Demand" | "Supply"; bestFor: "Long" | "Short"; theory: string }
> = {
  DBR: {
    name: "Drop Base Rally",
    family: "Demand",
    bestFor: "Long",
    theory:
      "Price drops into a base, pauses, then rallies away. This suggests demand absorbed the drop and created a potential long location.",
  },
  RBR: {
    name: "Rally Base Rally",
    family: "Demand",
    bestFor: "Long",
    theory:
      "Price rallies, forms a base, then continues higher. This is a continuation demand zone and is usually aligned with long trades.",
  },
  RBD: {
    name: "Rally Base Drop",
    family: "Supply",
    bestFor: "Short",
    theory:
      "Price rallies into a base, pauses, then drops away. This suggests supply overcame demand and created a potential short location.",
  },
  DBD: {
    name: "Drop Base Drop",
    family: "Supply",
    bestFor: "Short",
    theory:
      "Price drops, forms a base, then continues lower. This is a continuation supply zone and is usually aligned with short trades.",
  },
};

export const directionTheory: Record<MarketTrend, string> = {
  Uptrend:
    "The document calls out uptrend identification as part of Direction. Use higher highs and higher lows, strong bullish impulses, and demand zones holding as evidence. Long trades are preferred when the trend is up.",
  Downtrend:
    "The document calls out downtrend identification as part of Direction. Use lower highs and lower lows, strong bearish impulses, and supply zones holding as evidence. Short trades are preferred when the trend is down.",
  Sideways:
    "The document calls out sideways trend identification as part of Direction. Use overlapping swings, no clear higher-high or lower-low sequence, and repeated reactions from both supply and demand. Sideways conditions require extra care because trend alignment is weak.",
};

export const marketTimingTheory = {
  title: "Market Timing",
  source:
    "The attached document separates Market Timing into Zone Structure, Zone Nature, and Zone Location.",
  theory:
    "Validate the structure first, then the nature of the zone, then the location. A trade should not be taken just because price touches a zone. The zone should have a strong departure, an acceptable base, freshness or a valid reason to reuse it, higher-timeframe context, profit margin, and clean arrival.",
};

export const ruleDefinitions: RuleDefinition[] = [
  {
    id: "departure",
    order: 1,
    label: "Rule 1: Departure",
    shortLabel: "Departure",
    group: "Zone Structure",
    importance: "Important",
    documentAnchor: "Departure / Examples departure",
    theory:
      "Departure is the strongest evidence that a zone contains imbalance. Look for price leaving the base with speed, range expansion, and little overlap. A weak departure means the zone may not have enough unfilled demand or supply to justify a trade.",
    validationPrompt: "Did price leave the zone with a clear, strong departure?",
    images: [
      strategyImage("image13.png", "Departure rule visual example"),
      strategyImage("image14.png", "How price should leave a supply or demand zone"),
    ],
  },
  {
    id: "base",
    order: 2,
    label: "Rule 2: Base",
    shortLabel: "Base",
    group: "Zone Structure",
    importance: "Important",
    documentAnchor: "Base duration",
    theory:
      "The base is the pause before the imbalance leaves. A useful base is compact and readable. Too many candles, deep overlap, or messy action can mean orders were already consumed before price departed.",
    validationPrompt: "Is the base clean, compact, and acceptable for the setup?",
    images: [strategyImage("image15.png", "Base duration rule visual example")],
  },
  {
    id: "freshness",
    order: 3,
    label: "Rule 3: Freshness",
    shortLabel: "Freshness",
    group: "Zone Nature",
    importance: "Important",
    documentAnchor: "Freshness",
    theory:
      "Fresh zones have not been revisited since the original departure. Each retest can consume resting orders, so a fresh zone is generally higher quality than a zone that has already been traded through or deeply tested.",
    validationPrompt: "Is the zone fresh or still mostly untested?",
    images: [strategyImage("image16.png", "Freshness rule visual example")],
  },
  {
    id: "originality",
    order: 4,
    label: "Rule 4: Originality",
    shortLabel: "Originality",
    group: "Zone Nature",
    importance: "Important",
    documentAnchor: "Originality",
    theory:
      "Originality asks whether the zone began the move instead of forming after price had already reacted from another nearby level. Original zones are preferred because they are closer to the source of imbalance.",
    validationPrompt: "Is this the original source of the move rather than a reaction off another level?",
    images: [strategyImage("image18.png", "Originality and flip zone document slide")],
  },
  {
    id: "flipZone",
    order: 5,
    label: "Flip Zone",
    shortLabel: "Flip Zone",
    group: "Zone Nature",
    importance: "Important",
    documentAnchor: "Flip Zones",
    theory:
      "A flip zone appears when former supply acts as demand or former demand acts as supply. This can validate a change in control, but it still needs structure, direction, and timing confirmation.",
    validationPrompt: "Is there a valid supply-to-demand or demand-to-supply flip?",
    images: [
      strategyImage("image17.png", "Flip zone notes from the Word document"),
      strategyImage("image18.png", "Originality and flip zone visual rule"),
    ],
  },
  {
    id: "lol",
    order: 6,
    label: "Rule 5: LOL / Level on Top of Level",
    shortLabel: "LOL",
    group: "Zone Location",
    importance: "Important",
    documentAnchor: "3.1 Level on top of level",
    theory:
      "Level on Top of Level means stacked zones sit close together. This can add confirmation if higher quality zones support the trade, but it can also reduce profit margin when opposing levels are too close.",
    validationPrompt: "Does the level-on-top-of-level context support the trade instead of blocking it?",
    images: [
      strategyImage("image23.png", "Level on Top of Level overview"),
      strategyImage("image24.png", "Rules-based approach for LOL"),
      strategyImage("image25.png", "LOL profit-field scenarios"),
      strategyImage("image26.png", "LOL entry and distal level example"),
    ],
  },
  {
    id: "bigBrother",
    order: 7,
    label: "Rule 6: Big Brother / HTF Coverage",
    shortLabel: "Big Brother",
    group: "Zone Nature",
    importance: "Important",
    documentAnchor: "Big Brother/Small Brother principle",
    theory:
      "Big Brother means the higher timeframe supports the lower-timeframe idea. A lower-timeframe zone is stronger when it is nested in, protected by, or aligned with a higher-timeframe supply or demand area.",
    validationPrompt: "Does the higher timeframe cover or support this lower-timeframe setup?",
    images: [strategyImage("image19.png", "Big Brother and Small Brother higher-timeframe coverage")],
  },
  {
    id: "profitMargin",
    order: 8,
    label: "Rule 7: Profit Margin",
    shortLabel: "Profit Margin",
    group: "Zone Location",
    importance: "Additional",
    documentAnchor: "Profit Margin",
    theory:
      "Profit margin checks whether there is enough clean room from entry to the next opposing zone. If the next obstacle is too close, the setup can be technically valid but not worth the risk.",
    validationPrompt: "Is there enough room to target profit before the next opposing zone?",
    images: [
      strategyImage("image20.png", "Profit margin rule visual examples"),
      strategyImage("image27.png", "Trade management trend and counter-trend guidance"),
    ],
  },
  {
    id: "arrival",
    order: 9,
    label: "Rule 8: Arrival",
    shortLabel: "Arrival",
    group: "Zone Location",
    importance: "Additional",
    documentAnchor: "Arrival",
    theory:
      "Arrival describes how price comes back into the zone. A clean, fast arrival can leave room for reaction. A choppy arrival with many pauses may create new opposing levels or weaken the trade idea.",
    validationPrompt: "Did price arrive into the zone in a clean and tradable way?",
    images: [
      strategyImage("image21.png", "Arrival quality rule visual examples"),
      strategyImage("image22.png", "Counter-trend and sideways trend arrival notes"),
    ],
  },
];

export function createEmptyRuleAnswers(): RuleAnswerMap {
  return ruleDefinitions.reduce((answers, rule) => {
    answers[rule.id] = { value: "", notes: "" };
    return answers;
  }, {} as RuleAnswerMap);
}
