import { Eye, Pencil, Trash2 } from "lucide-react";
import { ruleDefinitions } from "../data/theory";
import type { Trade } from "../types";
import { countRulesPassed, resultClass } from "../utils/tradeMetrics";

interface TradeTableProps {
  trades: Trade[];
  onOpen: (tradeId: string) => void;
  onEdit: (tradeId: string) => void;
  onDelete: (tradeId: string) => void;
}

export function TradeTable({ trades, onOpen, onEdit, onDelete }: TradeTableProps) {
  if (!trades.length) {
    return (
      <div className="empty-state">
        <h2>No trades found</h2>
        <p>Add a trade or change the filters to see journal entries here.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="trade-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Symbol</th>
            <th>Direction</th>
            <th>Fundamentals</th>
            <th>Zone type</th>
            <th>Result</th>
            <th>Rules passed</th>
            <th>Screenshot</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {trades.map((trade) => (
            <tr key={trade.id} onClick={() => onOpen(trade.id)}>
              <td>{trade.date}</td>
              <td>
                <strong>{trade.symbol}</strong>
              </td>
              <td>{trade.direction}</td>
              <td>
                <span
                  className={`answer-pill ${
                    trade.fundamentals === "yes" ? "yes" : trade.fundamentals === "no" ? "no" : ""
                  }`}
                >
                  {trade.fundamentals === "yes" && trade.fundamentalsType
                    ? `YES - ${trade.fundamentalsType}`
                    : trade.fundamentals
                      ? trade.fundamentals.toUpperCase()
                      : "Unset"}
                </span>
              </td>
              <td>{trade.zoneType}</td>
              <td>
                <span className={`result-pill ${resultClass(trade.result)}`}>{trade.result}</span>
              </td>
              <td>
                {countRulesPassed(trade)}/{ruleDefinitions.length}
              </td>
              <td>
                {trade.screenshotDataUrl ? (
                  <img className="table-preview" src={trade.screenshotDataUrl} alt={`${trade.symbol} screenshot`} />
                ) : (
                  <span className="preview-placeholder">None</span>
                )}
              </td>
              <td>
                <div className="row-actions">
                  <button
                    className="icon-button"
                    type="button"
                    title="Open trade"
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpen(trade.id);
                    }}
                  >
                    <Eye aria-hidden="true" size={17} />
                  </button>
                  <button
                    className="icon-button"
                    type="button"
                    title="Edit trade"
                    onClick={(event) => {
                      event.stopPropagation();
                      onEdit(trade.id);
                    }}
                  >
                    <Pencil aria-hidden="true" size={17} />
                  </button>
                  <button
                    className="icon-button danger-button"
                    type="button"
                    title="Delete trade"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDelete(trade.id);
                    }}
                  >
                    <Trash2 aria-hidden="true" size={17} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
