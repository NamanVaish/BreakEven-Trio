import { ShieldAlert, ArrowUpRight, Siren } from "lucide-react";
export default function Risks({ risks, flaws, roundOneVerdict, verdict }) {
    return (
        <div className="space-y-5">
            <div>
                <p className="eyebrow">RED TEAM / PRE-MORTEM</p>
                <h2 className="section-title">Assume it fails. Why?</h2>
                <p className="text-sm text-slate-500 mt-1">
                    Devil's Advocate findings with observable triggers and
                    recovery actions.
                </p>
            </div>
            <div className="audit-card">
                <div className="flex items-center gap-2 text-rose-300">
                    <Siren size={16} />
                    <b className="text-xs tracking-wider">{roundOneVerdict}</b>
                </div>
                <p className="text-xs text-slate-400 mt-2 mb-3">
                    Round 1 did not pass. The following defects were sent back
                    to Workhorse:
                </p>
                <ul className="space-y-2">
                    {flaws.map((f, i) => (
                        <li
                            key={i}
                            className="flex gap-2 text-sm text-slate-300"
                        >
                            <span className="text-rose-400">•</span>
                            {f}
                        </li>
                    ))}
                </ul>
            </div>
            <div className="grid md:grid-cols-3 gap-3">
                {risks.map((risk, i) => (
                    <div key={risk.title} className="panel p-5 flex flex-col">
                        <div className="flex justify-between items-center">
                            <span className="risk-number">RISK 0{i + 1}</span>
                            <span
                                className={`priority ${risk.severity.toLowerCase()}`}
                            >
                                {risk.severity}
                            </span>
                        </div>
                        <h3 className="font-semibold mt-4">{risk.title}</h3>
                        <div className="mt-4">
                            <p className="tiny-label">TRIGGER CONDITION</p>
                            <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                                {risk.trigger}
                            </p>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-800">
                            <p className="tiny-label">BACKUP ACTION</p>
                            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                                {risk.action}
                            </p>
                        </div>
                        <ArrowUpRight
                            size={15}
                            className="text-slate-600 mt-auto self-end pt-2"
                        />
                    </div>
                ))}
            </div>
            <div className="approval-card">
                <div className="approval-stamp">
                    <ShieldAlert size={18} />
                    <span>ROUND 02</span>
                </div>
                <div>
                    <p className="text-emerald-300 text-xs font-bold tracking-widest">
                        FINAL VERDICT
                    </p>
                    <h3 className="text-lg font-bold mt-1">{verdict}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                        Operational buffers inserted · Cash gates defined · GST
                        and contingency modeled
                    </p>
                </div>
            </div>
        </div>
    );
}
