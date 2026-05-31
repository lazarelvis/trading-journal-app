import { PlusCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { TradeTable } from "../components/TradeTable";
import type { Trade, TradeDirection, TradeResult, ZoneType } from "../types";
import { tradeDirections, tradeResults, zoneTypes } from "../types";

interface TradeJournalProps {
  trades: Trade[];
  navigate: (hash: string) => void;
  onDelete: (tradeId: string) => Promise<void>;
}

export function TradeJournal({ trades, navigate, onDelete }: TradeJournalProps) {
  const [symbol, setSymbol] = useState("");
  const [result, setResult] = useState<TradeResult | "All">("All");
  const [direction, setDirection] = useState<TradeDirection | "All">("All");
  const [zoneType, setZoneType] = useState<ZoneType | "All">("All");

  const filteredTrades = useMemo(() => {
    return trades
      .filter((trade) => trade.symbol.toLowerCase().includes(symbol.trim().toLowerCase()))
      .filter((trade) => (result === "All" ? true : trade.result === result))
      .filter((trade) => (direction === "All" ? true : trade.direction === direction))
      .filter((trade) => (zoneType === "All" ? true : trade.zoneType === zoneType))
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
  }, [direction, result, symbol, trades, zoneType]);

  async function confirmDelete(tradeId: string) {
    const trade = trades.find((item) => item.id === tradeId);
    if (!trade) {
      return;
    }

    if (window.confirm(`Delete ${trade.symbol} trade from ${trade.date}?`)) {
      await onDelete(tradeId);
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Journal</p>
          <h1>Trade Journal</h1>
          <p>Filter, review, edit, or delete saved trade validations.</p>
        </div>
        <button className="primary-button" type="button" onClick={() => navigate("#/add")}>
          <PlusCircle aria-hidden="true" size={18} />
          Add Trade
        </button>
      </div>

      <section className="filters" aria-label="Journal filters">
        <label className="field search-field">
          <span>Symbol</span>
          <div className="input-with-icon">
            <Search aria-hidden="true" size={18} />
            <input value={symbol} onChange={(event) => setSymbol(event.target.value)} placeholder="Search symbol" />
          </div>
        </label>

        <label className="field">
          <span>Result</span>
          <select value={result} onChange={(event) => setResult(event.target.value as TradeResult | "All")}>
            <option>All</option>
            {tradeResults.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Direction</span>
          <select
            value={direction}
            onChange={(event) => setDirection(event.target.value as TradeDirection | "All")}
          >
            <option>All</option>
            {tradeDirections.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Zone type</span>
          <select value={zoneType} onChange={(event) => setZoneType(event.target.value as ZoneType | "All")}>
            <option>All</option>
            {zoneTypes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      </section>

      <TradeTable
        trades={filteredTrades}
        onOpen={(tradeId) => navigate(`#/trades/${tradeId}`)}
        onEdit={(tradeId) => navigate(`#/trades/${tradeId}/edit`)}
        onDelete={confirmDelete}
      />
    </>
  );
}
