import { useMemo, useState } from "react";
import { Check, AlertTriangle, Circle, ListFilter } from "lucide-react";
export default function Checklist({ tasks, onChange }) {
    const [phase, setPhase] = useState("All phases");
    const filtered = useMemo(
        () => tasks.filter(t => phase === "All phases" || t.phase === phase),
        [tasks, phase]
    );
    const phases = ["All phases", ...new Set(tasks.map(t => t.phase))];
    const done = tasks.filter(t => t.done).length;
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap justify-between items-end gap-3">
                <div>
                    <p className="eyebrow">FIELD EXECUTION</p>
                    <h2 className="section-title">Smart checklist</h2>
                    <p className="text-sm text-slate-500 mt-1">
                        Owners, dependencies and gated commitments in one place.
                    </p>
                </div>
                <div className="text-right">
                    <b className="font-mono text-xl">
                        {done}/{tasks.length}
                    </b>
                    <p className="tiny-label">TASKS COMPLETE</p>
                </div>
            </div>
            <div className="panel p-5">
                <div className="flex flex-wrap items-center gap-2 mb-5">
                    <ListFilter size={15} className="text-slate-500" />
                    {phases.map(p => (
                        <button
                            key={p}
                            onClick={() => setPhase(p)}
                            className={`filter-chip ${phase === p ? "active" : ""}`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
                <div className="meter mb-5">
                    <div
                        className="meter-fill"
                        style={{
                            width: `${tasks.length ? (done / tasks.length) * 100 : 0}%`
                        }}
                    />
                </div>
                <div className="space-y-2">
                    {filtered.map(task => (
                        <div
                            key={task.id}
                            className={`task-row ${task.done ? "task-done" : ""}`}
                        >
                            <button
                                onClick={() => onChange(task.id)}
                                className={`task-check ${task.done ? "checked" : ""}`}
                                aria-label={
                                    task.done
                                        ? "Mark incomplete"
                                        : "Mark complete"
                                }
                            >
                                {task.done ? (
                                    <Check size={13} />
                                ) : (
                                    <Circle size={13} />
                                )}
                            </button>
                            <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <b className="text-sm">{task.title}</b>
                                    <span
                                        className={`priority ${task.priority.toLowerCase()}`}
                                    >
                                        {task.priority}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                    {task.phase} · {task.owner} · {task.due}
                                </p>
                                <p className="text-xs text-slate-600 mt-1">
                                    Depends on: {task.dependency}
                                </p>
                            </div>
                            {task.warning && !task.done && (
                                <span className="dependency-warning">
                                    <AlertTriangle size={12} /> GATED
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
