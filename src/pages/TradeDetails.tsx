import { ArrowLeft, CheckCircle2, Pencil, Trash2, XCircle } from "lucide-react";
import { TheoryImageGallery } from "../components/TheoryImageGallery";
import { directionTheory, ruleDefinitions, zoneDefinitions } from "../data/theory";
import type { Trade } from "../types";
import { countRulesPassed, getTrendWarning, resultClass } from "../utils/tradeMetrics";

interface TradeDetailsProps {
  trade?: Trade;
  navigate: (hash: string) => void;
  onDelete: (tradeId: string) => Promise<void>;
}

export function TradeDetails({ trade, navigate, onDelete }: TradeDetailsProps) {
  if (!trade) {
    return (
      <div className="empty-state">
        <h1>Trade not found</h1>
        <p>The selected trade could not be found in local storage.</p>
        <button className="primary-button" type="button" onClick={() => navigate("#/journal")}>
          Back to Journal
        </button>
      </div>
    );
  }

  const currentTrade = trade;
  const trendWarning = getTrendWarning(currentTrade.direction, currentTrade.marketTrend);
  const passed = countRulesPassed(currentTrade);

  async function confirmDelete() {
    if (window.confirm(`Delete ${currentTrade.symbol} trade from ${currentTrade.date}?`)) {
      await onDelete(currentTrade.id);
      navigate("#/journal");
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <button className="text-button" type="button" onClick={() => navigate("#/journal")}>
            <ArrowLeft aria-hidden="true" size={17} />
            Back to Journal
          </button>
          <p className="eyebrow">Trade Details</p>
          <h1>
            {currentTrade.symbol} <span className={`result-pill ${resultClass(currentTrade.result)}`}>{currentTrade.result}</span>
          </h1>
          <p>
            {currentTrade.date} - {currentTrade.direction} - {currentTrade.zoneType} - {passed}/{ruleDefinitions.length} rules passed
          </p>
        </div>
        <div className="header-actions">
          <button className="secondary-button" type="button" onClick={() => navigate(`#/trades/${currentTrade.id}/edit`)}>
            <Pencil aria-hidden="true" size={17} />
            Edit
          </button>
          <button className="secondary-button danger-outline" type="button" onClick={confirmDelete}>
            <Trash2 aria-hidden="true" size={17} />
            Delete
          </button>
        </div>
      </div>

      <section className="detail-grid">
        <div className="detail-list">
          <h2>Trade Setup</h2>
          <dl>
            <div>
              <dt>Impulse / Correction</dt>
              <dd>{currentTrade.session}</dd>
            </div>
            <div>
              <dt>Timeframe</dt>
              <dd>{currentTrade.timeframe}</dd>
            </div>
            <div>
              <dt>Market trend</dt>
              <dd>{currentTrade.marketTrend}</dd>
            </div>
            <div>
              <dt>Fundamentals</dt>
              <dd>
                {currentTrade.fundamentals === "yes" && currentTrade.fundamentalsType
                  ? `YES - ${currentTrade.fundamentalsType}`
                  : currentTrade.fundamentals
                    ? currentTrade.fundamentals.toUpperCase()
                    : "Unset"}
              </dd>
            </div>
            <div>
              <dt>Entry</dt>
              <dd>{currentTrade.entryPrice}</dd>
            </div>
            <div>
              <dt>Stop loss</dt>
              <dd>{currentTrade.stopLoss}</dd>
            </div>
            <div>
              <dt>Take profit</dt>
              <dd>{currentTrade.takeProfit}</dd>
            </div>
            <div>
              <dt>Risk/reward</dt>
              <dd>{currentTrade.riskReward}</dd>
            </div>
          </dl>
        </div>

        <div className="detail-list">
          <h2>Strategy Context</h2>
          <p>{zoneDefinitions[currentTrade.zoneType].theory}</p>
          <p>{directionTheory[currentTrade.marketTrend]}</p>
          <div className={`alert ${trendWarning.tone}`}>
            <span>{trendWarning.text}</span>
          </div>
        </div>
      </section>

      {currentTrade.notes && (
        <section className="notes-panel">
          <h2>Trade Notes</h2>
          <p>{currentTrade.notes}</p>
        </section>
      )}

      <section className="screenshot-detail">
        <h2>Screenshot</h2>
        {currentTrade.screenshotDataUrl ? (
          <img src={currentTrade.screenshotDataUrl} alt={`${currentTrade.symbol} trade screenshot`} />
        ) : (
          <div className="empty-screenshot">No screenshot attached</div>
        )}
      </section>

      <section className="rules-review">
        <h2>Rule Validation</h2>
        <div className="review-grid">
          {ruleDefinitions.map((rule) => {
            const answer = currentTrade.rules[rule.id];
            const passedRule = answer.value === "yes";
            return (
              <article className="review-rule" key={rule.id}>
                <div className="review-rule-header">
                  {passedRule ? (
                    <CheckCircle2 className="review-pass" aria-hidden="true" size={20} />
                  ) : (
                    <XCircle className="review-fail" aria-hidden="true" size={20} />
                  )}
                  <div>
                    <h3>{rule.label}</h3>
                    <span>{answer.value ? answer.value.toUpperCase() : "UNSET"}</span>
                  </div>
                </div>
                <p>{rule.theory}</p>
                <TheoryImageGallery images={rule.images} compact />
                {answer.notes && <p className="rule-note">{answer.notes}</p>}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
