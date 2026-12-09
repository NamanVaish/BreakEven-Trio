import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useScroll } from "framer-motion";
import {
    Activity,
    Bot,
    CalendarDays,
    CheckSquare,
    Check,
    ChevronRight,
    CircleDollarSign,
    Command,
    Download,
    Gauge,
    Menu,
    Moon,
    RadioTower,
    ShieldCheck,
    Sparkles,
    WifiOff,
    X
} from "lucide-react";
import EventConfig from "./components/EventConfig";
import AgentFeed from "./components/AgentFeed";
import Overview from "./components/Overview";
const Schedule = lazy(() => import("./components/Schedule"));
const Checklist = lazy(() => import("./components/Checklist"));
const Risks = lazy(() => import("./components/Risks"));
import { initialEvent } from "./data/presets";
import { runAgentTrio, buildDemoPlan } from "./services/agentOrchestrator";
import { buildFinancials, clamp, validateEvent, money } from "./utils/finance";
import {
    copySponsorSnapshot,
    exportBudgetChecklist,
    exportScheduleIcs
} from "./utils/exportHelpers";

const tabs = [
    { id: "budget", label: "Budget & break-even", icon: CircleDollarSign },
    { id: "schedule", label: "Execution schedule", icon: CalendarDays },
    { id: "checklist", label: "Smart checklist", icon: CheckSquare },
    { id: "risks", label: "Pre-mortem risks", icon: ShieldCheck }
];

export default function App() {
    const [event, setEvent] = useState(initialEvent);
    const [plan, setPlan] = useState(null);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState([]);
    const [realization, setRealization] = useState(100);
    const [mode, setMode] = useState("optimistic");
    const [tab, setTab] = useState("budget");
    const [demoMode, setDemoMode] = useState(true);
    const [rebalance, setRebalance] = useState(false);
    const [mobileConfig, setMobileConfig] = useState(false);
    const [toast, setToast] = useState("");
    const { scrollYProgress } = useScroll();

    // Cursor spotlight on panels (mouse only, rAF-throttled, one listener for the whole app)
    useEffect(() => {
        if (!window.matchMedia("(hover: hover)").matches) return;
        let raf = 0;
        const onMove = e => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
                const el = e.target.closest?.(".panel, .metric-card");
                if (!el) return;
                const r = el.getBoundingClientRect();
                el.style.setProperty("--mx", `${e.clientX - r.left}px`);
                el.style.setProperty("--my", `${e.clientY - r.top}px`);
            });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => {
            window.removeEventListener("pointermove", onMove);
            cancelAnimationFrame(raf);
        };
    }, []);

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(""), 2200);
        return () => clearTimeout(t);
    }, [toast]);

    const currentPlan = plan || buildDemoPlan(event, realization);
    const financials = useMemo(
        () => buildFinancials(event, realization, mode === "lean"),
        [event, realization, mode]
    );
    const isDeficit = financials.surplus < 0;

    async function launch() {
        const validation = validateEvent(event);
        setErrors(validation);
        if (validation.length) return;
        setLoading(true);
        setLogs([]);
        setPlan(null);
        setRebalance(false);
        try {
            const result = await runAgentTrio(event, {
                realization,
                demoMode,
                onStep: step => setLogs(prev => [...prev, step])
            });
            setPlan(result);
        } finally {
            setLoading(false);
        }
    }

    async function rebalancePlan() {
        setRebalance(true);
        setLogs(prev => [
            ...prev,
            {
                agent: "Workhorse",
                status: "Re-balancing against live sponsor realization",
                message:
                    "Reducing swag, decor and catering tier; protecting safety, venue and AV."
            }
        ]);
        await new Promise(resolve => setTimeout(resolve, 420));
        setMode("lean");
        setLogs(prev => [
            ...prev,
            {
                agent: "Devil's Advocate",
                status: "Lean survival plan re-audited",
                message:
                    "Essential services retained. Discretionary commitments are now gated by cash."
            }
        ]);
        setRebalance(false);
    }

    const tasks = currentPlan.tasks;
    const updateTask = id =>
        setPlan(prev => {
            const base = prev || buildDemoPlan(event, realization);
            return {
                ...base,
                tasks: base.tasks.map(t =>
                    t.id === id ? { ...t, done: !t.done } : t
                )
            };
        });

    async function handleCopy() {
        try {
            await copySponsorSnapshot(event, financials);
            setToast("Sponsor snapshot copied");
        } catch {
            setToast("Clipboard blocked. Allow access and try again");
        }
    }

    return (
        <div className="app-shell">
            <motion.div
                className="progress-bar"
                style={{ scaleX: scrollYProgress }}
            />
            <header className="topbar">
                <div className="brand">
                    <div className="brand-mark">
                        <Command size={19} />
                        <span />
                    </div>
                    <div>
                        <b>
                            BreakEven<span> Trio</span>
                        </b>
                        <small>EVENT FINANCIAL WAR ROOM</small>
                    </div>
                </div>
                <div className="topbar-right">
                    <div className="system-status">
                        <span className="status-pulse" /> SYSTEM NOMINAL{" "}
                        <span className="status-divider" /> v1.0.0
                    </div>
                    <button
                        className={`mode-toggle ${demoMode ? "on" : ""}`}
                        onClick={() => setDemoMode(v => !v)}
                    >
                        <WifiOff size={13} />
                        <span>{demoMode ? "DEMO MODE" : "LIVE AI MODE"}</span>
                        <i />
                    </button>
                    <button
                        className="mobile-menu"
                        onClick={() => setMobileConfig(v => !v)}
                        aria-label="Toggle event setup"
                    >
                        {mobileConfig ? <X /> : <Menu />}
                    </button>
                </div>
            </header>

            <main className="max-w-[1600px] mx-auto px-4 md:px-6 py-6">
                <section className="hero-row">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="hero-kicker">
                                <Sparkles size={12} /> AUTONOMOUS EVENT
                                INTELLIGENCE
                            </span>
                            <span className="text-[10px] text-slate-600 font-mono">
                                / 001
                            </span>
                        </div>
                        <h1>
                            <span className="line">
                                <span>Make the numbers work.</span>
                            </span>
                            <span className="line">
                                <span>Make the event happen.</span>
                            </span>
                        </h1>
                        <p className="hero-sub text-sm text-slate-500 mt-4 max-w-md">
                            Three agents. One ruthless objective: an event that
                            survives the spreadsheet and the real world.
                        </p>
                    </div>
                    <div className="hero-orbit hidden md:flex">
                        <div className="orbit-ring ring-a" />
                        <div className="orbit-ring ring-b" />
                        <div className="orbit-core">
                            <Bot size={25} />
                        </div>
                        <span className="orbit-label label-a">PLAN</span>
                        <span className="orbit-label label-b">BUILD</span>
                        <span className="orbit-label label-c">AUDIT</span>
                    </div>
                </section>

                <div className="ticker" aria-hidden="true">
                    <div className="ticker-track">
                        {[0, 1].map(k => (
                            <div key={k} className="flex">
                                {[
                                    "PLAN",
                                    "BUILD",
                                    "CHALLENGE",
                                    "SURVIVE",
                                    "PLAN",
                                    "BUILD",
                                    "CHALLENGE",
                                    "SURVIVE"
                                ].map((w, i) => (
                                    <span key={i}>
                                        {w}
                                        {" \u00a0/"}
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid lg:grid-cols-[310px_minmax(0,1fr)] gap-5 items-start">
                    <div
                        className={`${mobileConfig ? "block" : "hidden"} lg:block lg:sticky-col`}
                    >
                        <EventConfig
                            event={event}
                            setEvent={setEvent}
                            onLaunch={launch}
                            loading={loading}
                            errors={errors}
                        />
                    </div>
                    <div className="min-w-0 space-y-5">
                        <section className="panel p-4 md:p-5">
                            <div className="flex flex-wrap justify-between items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="event-avatar">
                                        <RadioTower size={18} />
                                    </div>
                                    <div>
                                        <p className="eyebrow">
                                            ACTIVE OPERATION
                                        </p>
                                        <h2 className="font-semibold">
                                            {event.eventName ||
                                                "Untitled operation"}
                                        </h2>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {event.eventType} · {event.date} ·{" "}
                                            {Number(
                                                event.guests
                                            ).toLocaleString("en-IN")}{" "}
                                            expected guests
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="tag">
                                        T-{event.daysRemaining} DAYS
                                    </span>
                                    <span
                                        className={`status-chip ${plan ? "good" : "neutral"}`}
                                    >
                                        {plan
                                            ? "PLAN VERIFIED"
                                            : "AWAITING LAUNCH"}
                                    </span>
                                </div>
                            </div>
                            <div className="mt-5 pt-4 border-t border-slate-800 grid md:grid-cols-[1fr_auto] gap-4 items-center">
                                <div>
                                    <div className="flex flex-wrap justify-between gap-2 mb-2">
                                        <label className="field-label !mb-0">
                                            SPONSOR REALIZATION
                                        </label>
                                        <b className="font-mono text-emerald-300">
                                            {realization}%{" "}
                                            <span className="text-slate-600 font-sans font-normal">
                                                ·{" "}
                                                {money(
                                                    (Number(
                                                        event.sponsorTarget
                                                    ) *
                                                        realization) /
                                                        100
                                                )}
                                            </span>
                                        </b>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        step="5"
                                        value={realization}
                                        onChange={e =>
                                            setRealization(
                                                clamp(e.target.value, 0, 100)
                                            )
                                        }
                                        className="range-input"
                                        style={{ "--p": `${realization}%` }}
                                    />
                                    <div className="flex justify-between text-[10px] text-slate-600 font-mono mt-1">
                                        <span>0% · NO CASH</span>
                                        <span>50% · GATE</span>
                                        <span>100% · TARGET</span>
                                    </div>
                                </div>
                                <button
                                    onClick={rebalancePlan}
                                    disabled={!plan || !isDeficit || rebalance}
                                    className="rebalance-btn"
                                >
                                    <Activity size={15} />
                                    {rebalance
                                        ? "Re-balancing…"
                                        : "Re-balance via Agent Trio"}
                                </button>
                            </div>
                        </section>

                        <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
                            <div className="min-w-0">
                                <div className="tab-strip">
                                    {tabs.map(t => {
                                        const Icon = t.icon;
                                        return (
                                            <button
                                                key={t.id}
                                                onClick={() => setTab(t.id)}
                                                className={
                                                    tab === t.id ? "active" : ""
                                                }
                                            >
                                                <Icon size={15} />
                                                <span>{t.label}</span>
                                                {tab === t.id && (
                                                    <motion.i layoutId="tab-line" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={tab}
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.18 }}
                                        className="pt-5"
                                    >
                                        <Suspense
                                            fallback={
                                                <div
                                                    className="chart-fallback"
                                                    style={{ height: 260 }}
                                                />
                                            }
                                        >
                                            {tab === "budget" && (
                                                <Overview
                                                    plan={currentPlan}
                                                    mode={mode}
                                                    setMode={setMode}
                                                    financials={financials}
                                                    event={event}
                                                    onCopy={handleCopy}
                                                />
                                            )}
                                            {tab === "schedule" && (
                                                <Schedule
                                                    schedule={
                                                        currentPlan.schedule
                                                    }
                                                />
                                            )}
                                            {tab === "checklist" && (
                                                <Checklist
                                                    tasks={tasks}
                                                    onChange={updateTask}
                                                />
                                            )}
                                            {tab === "risks" && (
                                                <Risks
                                                    risks={currentPlan.risks}
                                                    flaws={currentPlan.flaws}
                                                    roundOneVerdict={
                                                        currentPlan.roundOneVerdict
                                                    }
                                                    verdict={
                                                        currentPlan.verdict
                                                    }
                                                />
                                            )}
                                        </Suspense>
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                            <div className="space-y-4 xl:sticky-col">
                                <AgentFeed logs={logs} running={loading} />
                                <div className="panel p-4">
                                    <p className="eyebrow mb-3">
                                        QUICK EXPORTS
                                    </p>
                                    <button
                                        onClick={() =>
                                            currentPlan &&
                                            exportScheduleIcs(
                                                event,
                                                currentPlan.schedule
                                            )
                                        }
                                        className="export-btn"
                                    >
                                        <CalendarDays size={15} />
                                        <span>
                                            Export schedule{" "}
                                            <small>.ICS calendar file</small>
                                        </span>
                                        <Download
                                            size={14}
                                            className="ml-auto"
                                        />
                                    </button>
                                    <button
                                        onClick={() =>
                                            exportBudgetChecklist(
                                                currentPlan,
                                                mode
                                            )
                                        }
                                        className="export-btn"
                                    >
                                        <Download size={15} />
                                        <span>
                                            Export budget + checklist{" "}
                                            <small>.CSV spreadsheet</small>
                                        </span>
                                        <Download
                                            size={14}
                                            className="ml-auto"
                                        />
                                    </button>
                                    <button
                                        onClick={handleCopy}
                                        className="export-btn"
                                    >
                                        <Command size={15} />
                                        <span>
                                            Copy sponsor snapshot{" "}
                                            <small>Clipboard-ready brief</small>
                                        </span>
                                        <ChevronRight
                                            size={14}
                                            className="ml-auto"
                                        />
                                    </button>
                                </div>
                                <div className="integrity-note">
                                    <ShieldCheck size={15} />
                                    <p>
                                        <b>Math integrity active</b>
                                        <br />
                                        All displayed totals are recalculated
                                        from validated inputs. GST and
                                        contingency are explicit line items.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <footer className="footer">
                    <span>BREAKEVEN TRIO © 2026</span>
                    <span>PLAN · BUILD · CHALLENGE · SURVIVE</span>
                    <span>
                        BUILT FOR THE REAL WORLD{" "}
                        <span className="text-emerald-400">●</span>
                    </span>
                </footer>
            </main>
            <AnimatePresence>
                {toast && (
                    <motion.div
                        key="toast"
                        className="toast"
                        initial={{ opacity: 0, y: 20, x: "-50%" }}
                        animate={{ opacity: 1, y: 0, x: "-50%" }}
                        exit={{ opacity: 0, y: 12, x: "-50%" }}
                        transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 28
                        }}
                    >
                        <Check size={14} />
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
