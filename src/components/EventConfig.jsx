import {
    CalendarDays,
    Users,
    IndianRupee,
    Rocket,
    Flame,
    Zap,
    Trophy
} from "lucide-react";
import { presets } from "../data/presets";
const presetIcons = { flame: Flame, zap: Zap, trophy: Trophy };
export default function EventConfig({
    event,
    setEvent,
    onLaunch,
    loading,
    errors
}) {
    const update = (key, value) =>
        setEvent(prev => ({ ...prev, [key]: value }));
    const number = (key, value) => update(key, Math.max(0, Number(value) || 0));
    return (
        <aside className="panel p-5 h-fit">
            <div className="flex items-center justify-between mb-5">
                <div>
                    <p className="eyebrow">MISSION PARAMETERS</p>
                    <h2 className="font-semibold mt-1">Event setup</h2>
                </div>
                <span className="tag">01 / CONFIG</span>
            </div>
            <div className="space-y-4">
                <label className="field-label">
                    EVENT NAME
                    <input
                        value={event.eventName}
                        onChange={e => update("eventName", e.target.value)}
                        placeholder="Name your event"
                    />
                </label>
                <label className="field-label">
                    EVENT TYPE
                    <select
                        value={event.eventType}
                        onChange={e => update("eventType", e.target.value)}
                    >
                        {[
                            "College Tech Fest",
                            "Hackathon",
                            "Paid Workshop",
                            "Startup Meetup",
                            "Birthday / Private Party"
                        ].map(x => (
                            <option key={x}>{x}</option>
                        ))}
                    </select>
                </label>
                <div className="grid grid-cols-2 gap-3">
                    <label className="field-label">
                        EVENT DATE
                        <div className="input-icon">
                            <CalendarDays size={14} />
                            <input
                                type="date"
                                value={event.date}
                                onChange={e => update("date", e.target.value)}
                            />
                        </div>
                    </label>
                    <label className="field-label">
                        DAYS LEFT
                        <input
                            type="number"
                            min="0"
                            value={event.daysRemaining}
                            onChange={e =>
                                number("daysRemaining", e.target.value)
                            }
                        />
                    </label>
                </div>
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="field-label !mb-0">
                            EXPECTED GUESTS
                        </label>
                        <b className="font-mono text-sm text-emerald-300">
                            {Number(event.guests).toLocaleString("en-IN")}
                        </b>
                    </div>
                    <input
                        className="range-input"
                        style={{
                            "--p": `${(Math.min(2000, Math.max(20, event.guests)) - 20) / 19.8}%`
                        }}
                        type="range"
                        min="20"
                        max="2000"
                        step="10"
                        value={event.guests}
                        onChange={e => number("guests", e.target.value)}
                    />
                    <input
                        className="field-input mt-2"
                        type="number"
                        min="1"
                        value={event.guests}
                        onChange={e => number("guests", e.target.value)}
                    />
                </div>
                <label className="field-label">
                    CONFIRMED BASE BUDGET (₹)
                    <input
                        type="number"
                        min="0"
                        value={event.budget}
                        onChange={e => number("budget", e.target.value)}
                    />
                </label>
                <label className="field-label">
                    TICKET PRICE / GUEST (₹)
                    <input
                        type="number"
                        min="0"
                        value={event.ticketPrice}
                        onChange={e => number("ticketPrice", e.target.value)}
                    />
                </label>
                <label className="field-label">
                    SPONSORSHIP TARGET (₹)
                    <input
                        type="number"
                        min="0"
                        value={event.sponsorTarget}
                        onChange={e => number("sponsorTarget", e.target.value)}
                    />
                </label>
                {errors?.length > 0 && (
                    <div className="text-xs text-rose-300 space-y-1">
                        {errors.map(e => (
                            <p key={e}>• {e}</p>
                        ))}
                    </div>
                )}
                <button
                    disabled={loading}
                    onClick={onLaunch}
                    className="launch-btn w-full"
                >
                    <Rocket size={16} />
                    {loading ? "Agents negotiating…" : "Launch Agent Trio"}
                </button>
            </div>
            <div className="border-t border-slate-800 mt-5 pt-5">
                <p className="eyebrow mb-3">QUICK-LOAD SCENARIOS</p>
                <div className="space-y-2">
                    {presets.map(p => {
                        const Icon = presetIcons[p.icon];
                        return (
                            <button
                                key={p.id}
                                onClick={() => setEvent({ ...p })}
                                className="preset-btn"
                            >
                                <span className="preset-icon">
                                    <Icon size={15} />
                                </span>
                                <span>{p.label}</span>
                                <span className="ml-auto text-slate-600">
                                    ↗
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </aside>
    );
}
