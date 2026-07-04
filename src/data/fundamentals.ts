import type { FundamentalType } from "../types";

export const fundamentalChoices: Array<{
  value: FundamentalType;
  imageSrc: string;
  imageAlt: string;
}> = [
  {
    value: "COT Commercials",
    imageSrc: "/fundamentals/cot-commercials.png",
    imageAlt: "Campus COT Index rules and additional odds enhancer",
  },
  {
    value: "Stock Valuation",
    imageSrc: "/fundamentals/stock-valuation.png",
    imageAlt: "Campus Valuation cycles and fundamental setup tool",
  },
  {
    value: "Future Forex Valuation",
    imageSrc: "/fundamentals/future-forex-valuation.png",
    imageAlt: "Campus Valuation indicators for futures forex markets",
  },
];

export function getFundamentalChoice(value: FundamentalType | "") {
  return fundamentalChoices.find((choice) => choice.value === value);
}
