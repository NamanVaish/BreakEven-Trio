import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import {
    Wallet,
    TrendingUp,
    ShieldCheck,
    AlertTriangle,
    ArrowUpRight,
    IndianRupee
} from "lucide-react";
import { money } from "../utils/finance";
import CountUp from "./CountUp";
import { PALETTE } from "../utils/palette";
const BudgetDonut = lazy(() =>
    import("./Charts").then(m => ({ default: m.BudgetDonut }))
);
const CashFlowChart = lazy(() =>
    import("./Charts").then(m => ({ default: m.CashFlowChart }))
);
const ChartFallback = <div className="chart-fallback" />;

function Metric({ icon: Icon, label, value, sub, tone = "mint" }) {
    return (
        <motion.div layout className="metric-card">
            <div className={`metric-icon ${tone}`}>
                <Icon size={17} />
            </div>
            <p className="metric-label">{label}</p>
            <strong className="metric-value">{value}</strong>
            <p className="metric-sub">{sub}</p>
        </motion.div>
    );
}
export default function Overview({
    plan,
    mode,
    setMode,
    financials,
    event,
    onCopy
}) {
    const deficit = financials.surplus < 0;
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="eyebrow">FINANCIAL COMMAND</p>
                    <h2 className="section-title">Budget & break-even</h2>
                </div>
                <div className="segmented">
                    <button
                        onClick={() => setMode("optimistic")}
                        className={mode === "optimistic" ? "selected" : ""}
                    >
                        Optimistic
                    </button>
                    <button
                        onClick={() => setMode("lean")}
                        className={mode === "lean" ? "selected" : ""}
                    >
                        Lean survival
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                <Metric
                    icon={Wallet}
                    label="Available funds"
                    value={
                        <CountUp value={financials.available} format={money} />
                    }
                    sub="Base + tickets + realized sponsors"
                />
                <Metric
                    icon={IndianRupee}
                    label="Battle-tested cost"
                    value={<CountUp value={financials.total} format={money} />}
                    sub="Includes GST + contingency"
                    tone="blue"
                />
                <Metric
                    icon={deficit ? AlertTriangle : TrendingUp}
                    label="Net position"
                    value={
                        <CountUp
                            value={Math.abs(financials.surplus)}
                            format={v => `${deficit ? "−" : "+"}${money(v)}`}
                        />
                    }
                    sub={
                        deficit
                            ? "Funding gap to close"
                            : "Projected operating headroom"
                    }
                    tone={deficit ? "rose" : "mint"}
                />
                <Metric
                    icon={ShieldCheck}
                    label="Funding coverage"
                    value={
                        <CountUp
                            value={financials.coverage}
                            format={v => `${Math.round(v)}%`}
                        />
                    }
                    sub="Available funds / plan cost"
                    tone="amber"
                />
            </div>
            {deficit && (
                <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="deficit-banner"
                >
                    <AlertTriangle size={18} />
                    <div className="flex-1">
                        <b>
                            Deficit warning ·{" "}
                            {money(Math.abs(financials.surplus))} short
                        </b>
                        <p>
                            Current realization does not cover this plan.
                            Re-balance discretionary costs before confirming
                            commitments.
                        </p>
                    </div>
                </motion.div>
            )}
            <div className="grid xl:grid-cols-[1fr_1.25fr] gap-4">
                <div className="panel p-5">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="eyebrow">COST COMPOSITION</p>
                            <h3 className="font-semibold mt-1 text-[15px]">
                                Budget split
                            </h3>
                        </div>
                        <span className="tag">
                            INR · {mode === "lean" ? "LEAN" : "OPTIMISTIC"}
                        </span>
                    </div>
                    <div className="relative h-56">
                        <Suspense fallback={ChartFallback}>
                            <BudgetDonut financials={financials} />
                        </Suspense>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-2 mt-2">
                        {financials.lineItems.slice(0, 6).map((item, i) => (
                            <div
                                key={item.name}
                                className="flex items-center gap-2 text-xs text-slate-400"
                            >
                                <span
                                    className="w-2 h-2 rounded-sm"
                                    style={{ background: PALETTE[i] }}
                                />
                                <span className="truncate">{item.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="panel p-5 flex flex-col">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="eyebrow">CASH-FLOW VS EXPENSE</p>
                            <h3 className="font-semibold mt-1 text-[15px]">
                                Funding runway
                            </h3>
                        </div>
                        <span className="tag">PHASED VIEW</span>
                    </div>
                    <div className="flex-1 relative min-h-[210px] my-2">
                        <div className="absolute inset-0">
                            <Suspense fallback={ChartFallback}>
                                <CashFlowChart financials={financials} />
                            </Suspense>
                        </div>
                    </div>
                    <div className="flex gap-4 text-xs text-slate-500">
                        <span>
                            <i className="legend-dot bg-emerald-400" /> Cash
                            inflow
                        </span>
                        <span>
                            <i className="legend-dot bg-rose-400" /> Planned
                            outflow
                        </span>
                    </div>
                </div>
            </div>
            <div className="panel p-5">
                <div className="flex flex-wrap justify-between gap-3 items-center">
                    <div>
                        <p className="eyebrow">BREAK-EVEN METER</p>
                        <h3 className="font-semibold mt-1 text-[15px]">
                            Can the event survive?
                        </h3>
                    </div>
                    <span
                        className={`status-chip ${deficit ? "danger" : "good"}`}
                    >
                        {deficit ? "BELOW BREAK-EVEN" : "ABOVE BREAK-EVEN"}
                    </span>
                </div>
                <div className="mt-5">
                    <div className="flex justify-between text-xs text-slate-400 mb-2">
                        <span>Funding coverage</span>
                        <b className="font-mono text-white">
                            {Math.round(financials.coverage)}%
                        </b>
                    </div>
                    <div className="meter">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{
                                width: `${Math.min(100, financials.coverage)}%`
                            }}
                            transition={{
                                duration: 0.9,
                                ease: [0.22, 1, 0.36, 1]
                            }}
                            className={
                                deficit
                                    ? "meter-fill danger-fill"
                                    : "meter-fill"
                            }
                        />
                    </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-4 mt-5">
                    <div>
                        <p className="tiny-label">CONFIRMED BASE</p>
                        <b className="font-mono">{money(financials.base)}</b>
                    </div>
                    <div>
                        <p className="tiny-label">TICKET FORECAST</p>
                        <b className="font-mono">{money(financials.ticket)}</b>
                    </div>
                    <div>
                        <p className="tiny-label">SPONSOR REALIZED</p>
                        <b className="font-mono">{money(financials.sponsor)}</b>
                    </div>
                </div>
                <button
                    onClick={onCopy}
                    className="text-emerald-300 text-xs font-semibold mt-5 inline-flex gap-2 items-center hover:text-emerald-200"
                >
                    Copy sponsor pitch snapshot <ArrowUpRight size={14} />
                </button>
            </div>
            <div className="panel overflow-hidden">
                <div className="p-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="eyebrow">LINE-ITEM CONTROL</p>
                        <h3 className="font-semibold mt-1 text-[15px]">
                            Cost plan
                        </h3>
                    </div>
                    <span className="text-xs text-slate-500">
                        GST buffer 18% · Contingency 10%
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Cost centre</th>
                                <th>Class</th>
                                <th className="text-right">Planned amount</th>
                                <th className="text-right">Share</th>
                            </tr>
                        </thead>
                        <tbody>
                            {financials.lineItems.map(item => (
                                <tr key={item.name}>
                                    <td className="font-medium text-slate-200">
                                        {item.name}
                                    </td>
                                    <td>
                                        <span
                                            className={`tag ${item.essential ? "" : "tag-amber"}`}
                                        >
                                            {item.essential
                                                ? "Essential"
                                                : "Discretionary"}
                                        </span>
                                    </td>
                                    <td className="text-right font-mono">
                                        {money(item.value)}
                                    </td>
                                    <td className="text-right font-mono text-slate-500">
                                        {financials.total
                                            ? (
                                                  (item.value /
                                                      financials.total) *
                                                  100
                                              ).toFixed(1)
                                            : 0}
                                        %
                                    </td>
                                </tr>
                            ))}
                            <tr>
                                <td>GST buffer (18%)</td>
                                <td>
                                    <span className="tag">Reserve</span>
                                </td>
                                <td className="text-right font-mono">
                                    {money(financials.gst)}
                                </td>
                                <td className="text-right font-mono text-slate-500">
                                    —
                                </td>
                            </tr>
                            <tr>
                                <td>Contingency (10%)</td>
                                <td>
                                    <span className="tag">Reserve</span>
                                </td>
                                <td className="text-right font-mono">
                                    {money(financials.contingency)}
                                </td>
                                <td className="text-right font-mono text-slate-500">
                                    —
                                </td>
                            </tr>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colSpan="2">Total planned expenditure</td>
                                <td className="text-right font-mono">
                                    {money(financials.total)}
                                </td>
                                <td />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
}
