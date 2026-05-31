import { TradeForm } from "../components/TradeForm";
import type { Trade, TradeFormValues } from "../types";

interface AddTradeProps {
  trade?: Trade;
  onSave: (values: TradeFormValues, id?: string) => Promise<Trade>;
  navigate: (hash: string) => void;
}

export function AddTrade({ trade, onSave, navigate }: AddTradeProps) {
  return (
    <TradeForm
      initialTrade={trade}
      onSave={onSave}
      onCancel={() => navigate(trade ? `#/trades/${trade.id}` : "#/journal")}
    />
  );
}
