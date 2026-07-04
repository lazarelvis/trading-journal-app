import { AlertTriangle, CheckCircle2, ImagePlus, Save, Trash2, XCircle } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import {
  createEmptyRuleAnswers,
  directionTheory,
  locationTheory,
  locationWrittenGuides,
  marketTimingTheory,
  ruleDefinitions,
  sectionImages,
  zoneDefinitions,
} from "../data/theory";
import { fundamentalChoices, getFundamentalChoice } from "../data/fundamentals";
import type {
  FundamentalType,
  MarketTrend,
  RuleAnswerMap,
  RuleId,
  Trade,
  TradeDirection,
  TradeFormValues,
  TradeResult,
  ZoneType,
} from "../types";
import { marketTrends, tradeDirections, tradeMoveTypes, tradeResults, zoneTypes } from "../types";
import { countRulesPassed, getTrendWarning, zoneMatchesDirection } from "../utils/tradeMetrics";
import { RuleChecklist } from "./RuleChecklist";
import { TheoryImageGallery } from "./TheoryImageGallery";
import { TheoryTextBlocks } from "./TheoryTextBlocks";

function todayInputValue() {
  const now = new Date();
  const offsetDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return offsetDate.toISOString().slice(0, 10);
}

function createEmptyTradeValues(): TradeFormValues {
  return {
    symbol: "",
    date: todayInputValue(),
    session: "Impulse",
    timeframe: "",
    direction: "Long",
    marketTrend: "Uptrend",
    fundamentals: "",
    fundamentalsType: "",
    zoneType: "DBR",
    entryPrice: "",
    stopLoss: "",
    takeProfit: "",
    riskReward: "",
    result: "Pending",
    notes: "",
    screenshotDataUrl: undefined,
    screenshotName: undefined,
    rules: createEmptyRuleAnswers(),
  };
}

function valuesFromTrade(trade?: Trade): TradeFormValues {
  if (!trade) {
    return createEmptyTradeValues();
  }

  return {
    symbol: trade.symbol,
    date: trade.date,
    session: tradeMoveTypes.includes(trade.session as (typeof tradeMoveTypes)[number])
      ? trade.session
      : "Impulse",
    timeframe: trade.timeframe,
    direction: trade.direction,
    marketTrend: trade.marketTrend,
    fundamentals: trade.fundamentals ?? "",
    fundamentalsType: trade.fundamentalsType ?? "",
    zoneType: trade.zoneType,
    entryPrice: trade.entryPrice,
    stopLoss: trade.stopLoss,
    takeProfit: trade.takeProfit,
    riskReward: trade.riskReward,
    result: trade.result,
    notes: trade.notes,
    screenshotDataUrl: trade.screenshotDataUrl,
    screenshotName: trade.screenshotName,
    rules: trade.rules,
  };
}

function resizeScreenshot(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Could not read the screenshot."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Could not load the screenshot."));
      image.onload = () => {
        const maxEdge = 1400;
        const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Could not prepare the screenshot."));
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = String(reader.result);
    };

    reader.readAsDataURL(file);
  });
}

interface TradeFormProps {
  initialTrade?: Trade;
  onSave: (values: TradeFormValues, id?: string) => Promise<Trade>;
  onCancel: () => void;
}

export function TradeForm({ initialTrade, onSave, onCancel }: TradeFormProps) {
  const [values, setValues] = useState<TradeFormValues>(() => valuesFromTrade(initialTrade));
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const trendWarning = getTrendWarning(values.direction, values.marketTrend);
  const matchingZone = zoneMatchesDirection(values.zoneType, values.direction);
  const selectedFundamental = getFundamentalChoice(values.fundamentalsType);

  const passedRules = useMemo(
    () => countRulesPassed({ ...values, id: "draft", createdAt: "", updatedAt: "" }),
    [values],
  );

  function update<K extends keyof TradeFormValues>(key: K, value: TradeFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
    setSavedMessage("");
  }

  function updateRule(ruleId: RuleId, answer: RuleAnswerMap[RuleId]) {
    setValues((current) => ({
      ...current,
      rules: {
        ...current.rules,
        [ruleId]: answer,
      },
    }));
    setError("");
  }

  function updateFundamentals(value: "yes" | "no") {
    setValues((current) => ({
      ...current,
      fundamentals: value,
      fundamentalsType: value === "yes" ? current.fundamentalsType || fundamentalChoices[0].value : "",
    }));
    setError("");
  }

  async function handleScreenshot(file?: File) {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file for the trade screenshot.");
      return;
    }

    try {
      const dataUrl = await resizeScreenshot(file);
      setValues((current) => ({
        ...current,
        screenshotDataUrl: dataUrl,
        screenshotName: file.name,
      }));
      setError("");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload screenshot.");
    }
  }

  function validate() {
    const requiredFields = [
      values.symbol,
      values.date,
      values.session,
      values.timeframe,
      values.entryPrice,
      values.stopLoss,
      values.takeProfit,
      values.riskReward,
    ];

    if (requiredFields.some((field) => !field.trim())) {
      return "Complete the required trade detail fields before saving.";
    }

    if (!values.fundamentals) {
      return "Select Yes or No for Fundamentals before saving.";
    }

    if (values.fundamentals === "yes" && !values.fundamentalsType) {
      return "Select a Fundamentals option before saving.";
    }

    if (!values.screenshotDataUrl) {
      return "Attach a trade screenshot before saving.";
    }

    const unanswered = ruleDefinitions.filter((rule) => !values.rules[rule.id].value);
    if (unanswered.length) {
      return `Validate every rule before saving. Missing: ${unanswered
        .map((rule) => rule.shortLabel)
        .join(", ")}.`;
    }

    return "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      setSavedMessage("");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await onSave(
        {
          ...values,
          symbol: values.symbol.trim().toUpperCase(),
        session: values.session.trim(),
        fundamentalsType: values.fundamentals === "yes" ? values.fundamentalsType : "",
        timeframe: values.timeframe.trim(),
          entryPrice: values.entryPrice.trim(),
          stopLoss: values.stopLoss.trim(),
          takeProfit: values.takeProfit.trim(),
          riskReward: values.riskReward.trim(),
          notes: values.notes.trim(),
        },
        initialTrade?.id,
      );
      setSavedMessage(`${saved.symbol} trade saved to data/trades.json.`);
      window.location.hash = `#/trades/${saved.id}`;
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save trade.");
      setSavedMessage("");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="trade-form" onSubmit={handleSubmit}>
      <div className="page-header">
        <div>
          <p className="eyebrow">{initialTrade ? "Edit trade" : "New trade"}</p>
          <h1>{initialTrade ? `Edit ${initialTrade.symbol}` : "Add Trade"}</h1>
          <p>
            Record the setup, validate the supply and demand rules, and keep the screenshot with the
            journal entry.
          </p>
        </div>
        <div className="header-actions">
          <button className="secondary-button" type="button" onClick={onCancel}>
            Cancel
          </button>
          <button className="primary-button" type="submit" disabled={isSaving}>
            <Save aria-hidden="true" size={18} />
            {isSaving ? "Saving..." : "Save Trade"}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert danger" role="alert">
          <XCircle aria-hidden="true" size={20} />
          <span>{error}</span>
        </div>
      )}

      {savedMessage && (
        <div className="alert success" role="status">
          <CheckCircle2 aria-hidden="true" size={20} />
          <span>{savedMessage}</span>
        </div>
      )}

      <section className="form-section">
        <div className="section-heading">
          <span>1</span>
          <div>
            <h2>Trade Details</h2>
            <p>Capture the basic details needed for the journal table and dashboard statistics.</p>
          </div>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Symbol / Pair</span>
            <input
              value={values.symbol}
              onChange={(event) => update("symbol", event.target.value)}
              placeholder="EURUSD"
              required
            />
          </label>

          <label className="field">
            <span>Date</span>
            <input
              type="date"
              value={values.date}
              onChange={(event) => update("date", event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Impulse / Correction</span>
            <select
              value={values.session}
              onChange={(event) => update("session", event.target.value)}
              required
            >
              {tradeMoveTypes.map((moveType) => (
                <option key={moveType}>{moveType}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Timeframe</span>
            <input
              value={values.timeframe}
              onChange={(event) => update("timeframe", event.target.value)}
              placeholder="M15, H1, H4"
              required
            />
          </label>

          <label className="field">
            <span>Direction</span>
            <select
              value={values.direction}
              onChange={(event) => update("direction", event.target.value as TradeDirection)}
            >
              {tradeDirections.map((direction) => (
                <option key={direction}>{direction}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Zone type</span>
            <select
              value={values.zoneType}
              onChange={(event) => update("zoneType", event.target.value as ZoneType)}
            >
              {zoneTypes.map((zoneType) => (
                <option key={zoneType}>{zoneType}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Result</span>
            <select
              value={values.result}
              onChange={(event) => update("result", event.target.value as TradeResult)}
            >
              {tradeResults.map((result) => (
                <option key={result}>{result}</option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Entry price</span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={values.entryPrice}
              onChange={(event) => update("entryPrice", event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Stop loss</span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={values.stopLoss}
              onChange={(event) => update("stopLoss", event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Take profit</span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={values.takeProfit}
              onChange={(event) => update("takeProfit", event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Risk/reward ratio</span>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={values.riskReward}
              onChange={(event) => update("riskReward", event.target.value)}
              placeholder="2.50"
              required
            />
          </label>
        </div>

        <label className="field wide">
          <span>Optional notes</span>
          <textarea
            value={values.notes}
            rows={4}
            onChange={(event) => update("notes", event.target.value)}
            placeholder="Context, emotions, execution details, or post-trade review."
          />
        </label>
      </section>

      <section className="form-section">
        <div className="section-heading">
          <span>2</span>
          <div>
            <h2>Location - Supply and Demand</h2>
            <p>{locationTheory.source}</p>
          </div>
        </div>

        <div className="theory-panel">
          <div>
            <h3>{values.zoneType}: {zoneDefinitions[values.zoneType].name}</h3>
            <p>{zoneDefinitions[values.zoneType].theory}</p>
            <p>{locationTheory.theory}</p>
          </div>
          <span className={matchingZone ? "fit-pill good" : "fit-pill caution"}>
            {matchingZone ? "Zone fits direction" : "Zone/direction mismatch"}
          </span>
        </div>

        <TheoryImageGallery images={sectionImages.location} />
        <TheoryTextBlocks blocks={locationWrittenGuides} />
      </section>

      <section className="form-section">
        <div className="section-heading">
          <span>3</span>
          <div>
            <h2>Direction</h2>
            <p>{directionTheory[values.marketTrend]}</p>
          </div>
        </div>

        <div className="direction-selector">
          <label className="field">
            <span>Market direction</span>
            <select
              value={values.marketTrend}
              onChange={(event) => update("marketTrend", event.target.value as MarketTrend)}
            >
              {marketTrends.map((trend) => (
                <option key={trend}>{trend}</option>
              ))}
            </select>
          </label>
        </div>

        <div className={`alert ${trendWarning.tone}`}>
          <AlertTriangle aria-hidden="true" size={20} />
          <span>{trendWarning.text}</span>
        </div>

        <TheoryImageGallery images={sectionImages.direction} />
      </section>

      <section className="form-section">
        <div className="section-heading">
          <span>4</span>
          <div>
            <h2>Fundamentals</h2>
            <p>Mark whether the fundamentals support this trade idea.</p>
          </div>
        </div>

        <div className="fundamentals-panel">
          <div>
            <h3>Do fundamentals support this trade?</h3>
            <p>This is saved with the trade and shown in the Trade Journal table.</p>
          </div>

          <div className="segmented fundamentals-control" role="group" aria-label="Fundamentals answer">
            <button
              className={values.fundamentals === "yes" ? "selected yes" : ""}
              type="button"
              onClick={() => updateFundamentals("yes")}
            >
              Yes
            </button>
            <button
              className={values.fundamentals === "no" ? "selected no" : ""}
              type="button"
              onClick={() => updateFundamentals("no")}
            >
              No
            </button>
          </div>
        </div>

        {values.fundamentals === "yes" && (
          <div className="fundamentals-detail-panel">
            <div className="fundamentals-select-wrap">
              <label className="field">
                <span>Fundamentals option</span>
                <select
                  value={values.fundamentalsType}
                  onChange={(event) => update("fundamentalsType", event.target.value as FundamentalType)}
                >
                  {fundamentalChoices.map((choice) => (
                    <option key={choice.value}>{choice.value}</option>
                  ))}
                </select>
              </label>
            </div>

            {selectedFundamental && (
              <figure className="fundamentals-image">
                <img src={selectedFundamental.imageSrc} alt={selectedFundamental.imageAlt} />
                <figcaption>{selectedFundamental.value}</figcaption>
              </figure>
            )}
          </div>
        )}
      </section>

      <section className="form-section">
        <div className="section-heading">
          <span>5</span>
          <div>
            <h2>Market Timing</h2>
            <p>{marketTimingTheory.theory}</p>
          </div>
        </div>

        <div className="rule-progress">
          <strong>{passedRules}/{ruleDefinitions.length}</strong>
          <span>rules currently passing</span>
        </div>

        <TheoryImageGallery images={sectionImages.marketTiming} />

        <RuleChecklist answers={values.rules} onChange={updateRule} />
      </section>

      <section className="form-section">
        <div className="section-heading">
          <span>6</span>
          <div>
            <h2>Screenshot</h2>
            <p>Attach the chart image used for this validation. It is compressed before saving locally.</p>
          </div>
        </div>

        <div className="screenshot-uploader">
          <label className="upload-box">
            <ImagePlus aria-hidden="true" size={28} />
            <span>{values.screenshotName ?? "Upload trade screenshot"}</span>
            <input type="file" accept="image/*" onChange={(event) => handleScreenshot(event.target.files?.[0])} />
          </label>

          {values.screenshotDataUrl ? (
            <div className="screenshot-preview">
              <img src={values.screenshotDataUrl} alt="Trade screenshot preview" />
              <button
                className="icon-button danger-button"
                type="button"
                title="Remove screenshot"
                onClick={() =>
                  setValues((current) => ({
                    ...current,
                    screenshotDataUrl: undefined,
                    screenshotName: undefined,
                  }))
                }
              >
                <Trash2 aria-hidden="true" size={17} />
              </button>
            </div>
          ) : (
            <div className="empty-screenshot">No screenshot attached</div>
          )}
        </div>
      </section>
    </form>
  );
}
