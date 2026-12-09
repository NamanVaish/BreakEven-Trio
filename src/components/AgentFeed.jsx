import { motion, AnimatePresence } from "framer-motion";
import {
    BrainCircuit,
    Hammer,
    ShieldAlert,
    CheckCircle2,
    Activity,
    Radio
} from "lucide-react";

const icons = {
    Mastermind: BrainCircuit,
    Workhorse: Hammer,
    "Devil's Advocate": ShieldAlert,
    System: Activity
};
const tones = {
    Mastermind: "text-violet-300 bg-violet-400/10 border-violet-400/20",
    Workhorse: "text-sky-300 bg-sky-400/10 border-sky-400/20",
    "Devil's Advocate": "text-rose-300 bg-rose-400/10 border-rose-400/20",
    System: "text-amber-300 bg-amber-400/10 border-amber-400/20"
};

export default function AgentFeed({ logs, running }) {
    return (
        <section className="panel p-5">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <p className="eyebrow">GLASS-BOX / LIVE TRACE</p>
                    <h3 className="section-title">Agent negotiation</h3>
                </div>
                <span className={`live-pill ${running ? "live" : ""}`}>
                    <span />
                    {running ? "LIVE" : "STANDING BY"}
                </span>
            </div>
            <div className="space-y-3 max-h-[410px] overflow-auto pr-1">
                <AnimatePresence initial={false}>
                    {logs.map((log, i) => {
                        const Icon = icons[log.agent] || Radio;
                        return (
                            <motion.div
                                key={`${i}-${log.status}`}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="feed-row"
                            >
                                <div
                                    className={`agent-icon ${tones[log.agent] || tones.System}`}
                                >
                                    <Icon size={16} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold text-sm">
                                            {log.agent}
                                        </span>
                                        <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                                            Turn {i + 1}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-300 mt-1">
                                        {log.status}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                                        {log.message}
                                    </p>
                                </div>
                                <CheckCircle2
                                    size={15}
                                    className="text-emerald-400 shrink-0 mt-1"
                                />
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
                {!logs.length && (
                    <div className="empty-feed">
                        <Radio size={20} />
                        <p>Launch the trio to start the negotiation trace.</p>
                    </div>
                )}
            </div>
        </section>
    );
}
