import { Clock3, ShieldCheck, GitBranch } from "lucide-react";
export default function Schedule({ schedule }) {
    return (
        <div className="space-y-5">
            <div>
                <p className="eyebrow">EXECUTION CONTROL</p>
                <h2 className="section-title">Conflict-free schedule</h2>
                <p className="text-sm text-slate-500 mt-1">
                    Protected handoffs and explicit reset windows are built into
                    the run-of-show.
                </p>
            </div>
            <div className="panel p-5">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-5">
                    <ShieldCheck size={15} className="text-emerald-400" />{" "}
                    Critical path protected{" "}
                    <span className="ml-auto tag">12 BLOCKS</span>
                </div>
                <div className="relative">
                    <div className="absolute left-[57px] top-3 bottom-3 w-px bg-slate-800" />
                    <div className="space-y-3">
                        {schedule.map((item, i) => (
                            <div
                                key={item.time}
                                className="relative grid grid-cols-[45px_24px_1fr] gap-3 items-start"
                            >
                                <div className="font-mono text-xs text-slate-500 pt-3">
                                    {item.time}
                                </div>
                                <div
                                    className={`timeline-node ${item.kind === "buffer" ? "buffer-node" : ""}`}
                                >
                                    {item.kind === "buffer" ? (
                                        <Clock3 size={12} />
                                    ) : (
                                        <span />
                                    )}
                                </div>
                                <div
                                    className={`schedule-card ${item.kind === "buffer" ? "schedule-buffer" : ""}`}
                                >
                                    <div className="flex flex-wrap items-center gap-2">
                                        <b className="text-sm">{item.title}</b>
                                        {item.critical && (
                                            <span className="critical-tag">
                                                <GitBranch size={10} /> CRITICAL
                                                PATH
                                            </span>
                                        )}
                                        {item.kind === "buffer" && (
                                            <span className="tag">BUFFER</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {item.detail}
                                    </p>
                                    <span className="text-[10px] text-slate-600 font-mono mt-2 inline-block">
                                        {item.time} — {item.end}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
