import { Activity, BarChart3, CheckCircle2, Percent, Target, TrendingDown, Trophy } from "lucide-react";
import { ResultChart } from "../components/ResultChart";
import type { Trade } from "../types";
import { formatPercent, formatRatio, getDashboardStats } from "../utils/tradeMetrics";

interface DashboardProps {
  trades: Trade[];
  navigate: (hash: string) => void;
}

export function Dashboard({ trades, navigate }: DashboardProps) {
  const stats = getDashboardStats(trades);

  return (
    <>
      <div className="page-header">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Dashboard</h1>
          <p>Track performance, rule quality, and result distribution from saved journal entries.</p>
        </div>
        <button className="primary-button" type="button" onClick={() => navigate("#/add")}>
          Add Trade
        </button>
      </div>

      <section className="stats-grid" aria-label="Trade statistics">
        <article className="stat-card">
          <Activity aria-hidden="true" size={21} />
          <span>Total trades</span>
          <strong>{stats.total}</strong>
        </article>
        <article className="stat-card">
          <Trophy aria-hidden="true" size={21} />
          <span>Wins</span>
          <strong>{stats.wins}</strong>
        </article>
        <article className="stat-card">
          <TrendingDown aria-hidden="true" size={21} />
          <span>Losses</span>
          <strong>{stats.losses}</strong>
        </article>
        <article className="stat-card">
          <Percent aria-hidden="true" size={21} />
          <span>Win rate</span>
          <strong>{formatPercent(stats.winRate)}</strong>
        </article>
        <article className="stat-card">
          <Target aria-hidden="true" size={21} />
          <span>Average R/R</span>
          <strong>{formatRatio(stats.averageRiskReward)}</strong>
        </article>
        <article className="stat-card">
          <BarChart3 aria-hidden="true" size={21} />
          <span>Most failed rule</span>
          <strong>{stats.mostFailedRule}</strong>
          <small>{stats.mostFailedRuleCount ? `${stats.mostFailedRuleCount} failed` : "No failures logged"}</small>
        </article>
        <article className="stat-card">
          <CheckCircle2 aria-hidden="true" size={21} />
          <span>Rules pass rate</span>
          <strong>{formatPercent(stats.rulesPassRate)}</strong>
        </article>
      </section>

      <ResultChart trades={trades} />
    </>
  );
}
