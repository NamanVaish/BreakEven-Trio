const csvCell = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
export function downloadCsv(filename, rows) {
    const csv = rows.map(row => row.map(csvCell).join(",")).join("\r\n");
    downloadBlob(
        filename,
        new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" })
    );
}
function downloadBlob(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
export function exportBudgetChecklist(plan, mode = "optimistic") {
    const budget = mode === "lean" ? plan.survival : plan.optimistic;
    const rows = [["Section", "Item", "Amount / Owner", "Notes"]];
    budget.lineItems.forEach(item =>
        rows.push([
            "Budget",
            item.name,
            item.value,
            item.essential ? "Essential" : "Discretionary"
        ])
    );
    rows.push(["Budget", "GST buffer (18%)", budget.gst, "Planning buffer"]);
    rows.push([
        "Budget",
        "Contingency (10%)",
        budget.contingency,
        "Planning buffer"
    ]);
    rows.push(["Budget", "TOTAL", budget.total, ""]);
    plan.tasks.forEach(task =>
        rows.push([
            "Checklist",
            task.title,
            task.owner,
            `${task.phase} | ${task.priority} | ${task.due}`
        ])
    );
    downloadCsv("breakeven-trio-budget-checklist.csv", rows);
}
export function exportScheduleIcs(event, schedule) {
    const ymd = String(event.date || "").replaceAll("-", "");
    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//BreakEven Trio//Event War Room//EN",
        "CALSCALE:GREGORIAN"
    ];
    schedule.forEach((item, index) => {
        const start = item.time.replace(":", "") + "00";
        const end = item.end.replace(":", "") + "00";
        lines.push(
            "BEGIN:VEVENT",
            `UID:breakeven-${ymd}-${index}@breakeven-trio`,
            `DTSTAMP:${new Date()
                .toISOString()
                .replace(/[-:]/g, "")
                .replace(/\.\d{3}/, "")}`,
            `DTSTART:${ymd}T${start}`,
            `DTEND:${ymd}T${end}`,
            `SUMMARY:${item.title.replaceAll(",", "\\,")}`,
            `DESCRIPTION:${item.detail.replaceAll(",", "\\,")}`,
            "END:VEVENT"
        );
    });
    lines.push("END:VCALENDAR");
    downloadBlob(
        "breakeven-trio-schedule.ics",
        new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" })
    );
}
export async function copySponsorSnapshot(event, financials) {
    const text = [
        `${event.eventName} — Sponsor Snapshot`,
        `${event.eventType} | ${event.date} | ${event.guests} expected guests`,
        `Confirmed base budget: ₹${financials.base.toLocaleString("en-IN")}`,
        `Ticket revenue forecast: ₹${financials.ticket.toLocaleString("en-IN")}`,
        `Sponsor funds currently realized: ₹${financials.sponsor.toLocaleString("en-IN")}`,
        `Total available funds: ₹${financials.available.toLocaleString("en-IN")}`,
        `Battle-tested plan cost: ₹${financials.total.toLocaleString("en-IN")}`,
        `Projected position: ${financials.surplus >= 0 ? "Surplus" : "Deficit"} ₹${Math.abs(financials.surplus).toLocaleString("en-IN")}`,
        "BreakEven Trio recommends gating discretionary procurement on cleared sponsor cash."
    ].join("\n");
    await navigator.clipboard.writeText(text);
}
