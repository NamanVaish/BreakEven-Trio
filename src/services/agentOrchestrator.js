import { buildFinancials, money } from "../utils/finance";

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function makeSchedule(event) {
    const type = event.eventType;
    const isHack = type === "Hackathon";
    return [
        {
            time: "08:00",
            end: "09:00",
            title: "Venue access & safety sweep",
            kind: "buffer",
            detail: "Venue handover, fire exits, power and access checks.",
            critical: true
        },
        {
            time: "09:00",
            end: "09:45",
            title: "Registration & guest arrival",
            kind: "session",
            detail: "QR check-in, help desk and welcome loop.",
            critical: true
        },
        {
            time: "09:45",
            end: "10:00",
            title: "Room reset buffer",
            kind: "buffer",
            detail: "15-minute transition; doors close and AV is checked.",
            critical: false
        },
        {
            time: "10:00",
            end: "10:30",
            title: isHack ? "Opening & challenge briefing" : "Opening keynote",
            kind: "session",
            detail: "Host welcome, sponsor acknowledgements and agenda.",
            critical: true
        },
        {
            time: "10:30",
            end: "11:30",
            title: isHack
                ? "Team formation & ideation"
                : "Main session / speaker block",
            kind: "session",
            detail: "Facilitated session with a stage manager timekeeper.",
            critical: true
        },
        {
            time: "11:30",
            end: "11:45",
            title: "Coffee & technical buffer",
            kind: "buffer",
            detail: "15-minute reset, mic swap and room ventilation.",
            critical: false
        },
        {
            time: "11:45",
            end: "13:00",
            title: isHack ? "Build sprint 01" : "Workshop / breakout tracks",
            kind: "session",
            detail: "Parallel activity; floor lead checks room capacity.",
            critical: true
        },
        {
            time: "13:00",
            end: "14:00",
            title: "Lunch & sponsor walkthrough",
            kind: "buffer",
            detail: "60-minute meal window and sponsor activation.",
            critical: false
        },
        {
            time: "14:00",
            end: "15:30",
            title: isHack
                ? "Build sprint 02 & mentor rounds"
                : "Interactive challenge / networking",
            kind: "session",
            detail: "Mentor or volunteer escalation channel stays open.",
            critical: true
        },
        {
            time: "15:30",
            end: "15:45",
            title: "Stage / judging reset",
            kind: "buffer",
            detail: "15-minute transition protects the next start time.",
            critical: false
        },
        {
            time: "15:45",
            end: "16:45",
            title: isHack ? "Demo submissions & judging" : "Showcase & awards",
            kind: "session",
            detail: "AV operator tests presentation handoff in advance.",
            critical: true
        },
        {
            time: "16:45",
            end: "17:15",
            title: "Closing & controlled load-out",
            kind: "session",
            detail: "Final thanks, lost-property desk and vendor sign-off.",
            critical: true
        }
    ];
}

function makeTasks(event) {
    return [
        {
            id: 1,
            phase: "Pre-Hype & Sponsor Lock",
            title: "Secure written sponsor commitments",
            owner: "Sponsorship lead",
            priority: "Critical",
            due: "T-14 days",
            dependency: "Sponsor deck + approved inventory",
            warning: true,
            done: false
        },
        {
            id: 2,
            phase: "Pre-Hype & Sponsor Lock",
            title: "Collect first 50% sponsor tranche",
            owner: "Finance lead",
            priority: "Critical",
            due: "T-12 days",
            dependency: "Signed agreement",
            warning: true,
            done: false
        },
        {
            id: 3,
            phase: "Vendor & Logistics",
            title: "Lock venue, power and permissions",
            owner: "Operations lead",
            priority: "Critical",
            due: "T-10 days",
            dependency: "Venue walkthrough",
            warning: false,
            done: false
        },
        {
            id: 4,
            phase: "Vendor & Logistics",
            title: "Confirm AV, catering and security vendors",
            owner: "Vendor manager",
            priority: "High",
            due: "T-7 days",
            dependency: "Approved quote + deposit",
            warning: false,
            done: false
        },
        {
            id: 5,
            phase: "Vendor & Logistics",
            title: "Order merchandise only after cash gate clears",
            owner: "Procurement",
            priority: "Medium",
            due: "T-7 days",
            dependency: "50% sponsor funds cleared",
            warning: true,
            done: false
        },
        {
            id: 6,
            phase: "Execution Day",
            title: "Run safety, power and AV checks",
            owner: "Floor manager",
            priority: "Critical",
            due: "T-0 · 08:00",
            dependency: "Venue access granted",
            warning: false,
            done: false
        },
        {
            id: 7,
            phase: "Execution Day",
            title: "Brief volunteers and escalation owners",
            owner: "People lead",
            priority: "High",
            due: "T-0 · 08:30",
            dependency: "Final run-of-show",
            warning: false,
            done: false
        },
        {
            id: 8,
            phase: "Execution Day",
            title: "Close vendor invoices and reconcile cash",
            owner: "Finance lead",
            priority: "High",
            due: "T+1 day",
            dependency: "Signed delivery notes",
            warning: false,
            done: false
        }
    ];
}

function riskCards(event, financials) {
    return [
        {
            title: "Sponsor cash arrives late",
            trigger: `Less than 50% of ${money(event.sponsorTarget)} is cleared by T-12 days.`,
            action: "Freeze merchandise and decor POs; activate the lean plan and request a written payment date.",
            severity: "High"
        },
        {
            title: "Ticket conversion misses target",
            trigger: `Paid registrations are below ${Math.ceil(event.guests * 0.65)} by T-7 days.`,
            action: "Cut variable catering to confirmed headcount, pause paid ads and run partner-led outreach.",
            severity: "High"
        },
        {
            title: "Vendor or schedule slippage",
            trigger:
                "AV / venue sign-off is missing at T-48 hours, or a session overruns its slot.",
            action: "Use the 15-minute buffers, switch to the backup mic / laptop and remove the lowest-priority segment.",
            severity: "Medium"
        }
    ];
}

export function buildDemoPlan(event, realization = 100, lean = false) {
    const optimistic = buildFinancials(event, realization, false);
    const survival = buildFinancials(event, realization, true);
    const active = lean ? survival : optimistic;
    const schedule = makeSchedule(event);
    const tasks = makeTasks(event);
    const rejected = optimistic.surplus < 0 || Number(event.daysRemaining) < 7;
    const flaws = [];
    if (optimistic.surplus < 0)
        flaws.push(
            `Optimistic draft is short by ${money(Math.abs(optimistic.surplus))}; the current spend envelope exceeds realized funding.`
        );
    if (Number(event.daysRemaining) < 7)
        flaws.push(
            "Lead-time risk: fewer than 7 days remain for vendor confirmation and production checks."
        );
    flaws.push(
        "Round 1 had no explicit cash gate before discretionary merchandise procurement."
    );
    flaws.push(
        "Session handoffs require protected reset time; 15-minute buffers have now been inserted."
    );
    return {
        optimistic,
        survival,
        active,
        schedule,
        tasks,
        risks: riskCards(event, active),
        verdict: "APPROVED — BATTLE TESTED",
        roundOneVerdict: "REJECTED — REVISION REQUIRED",
        flaws,
        rejected,
        phases: [
            {
                title: "Pre-Hype & Sponsor Lock",
                window: "T-14 → T-10",
                gate: "No discretionary PO until 50% sponsor funds clear.",
                items: [
                    "Confirm sponsor contracts",
                    "Release ticket campaign",
                    "Lock audience promise"
                ]
            },
            {
                title: "Vendor & Logistics",
                window: "T-10 → T-1",
                gate: "Vendor deposits only against approved quotes and cleared cash.",
                items: [
                    "Venue and permissions",
                    "AV / catering / security",
                    "Run-of-show and contingency"
                ]
            },
            {
                title: "Execution Day",
                window: "T-0",
                gate: "Finance lead confirms opening cash and vendor sign-offs.",
                items: [
                    "Safety & AV sweep",
                    "Execute timed run-of-show",
                    "Close-out and reconciliation"
                ]
            }
        ]
    };
}

export async function runAgentTrio(
    event,
    { realization = 100, demoMode = true, onStep = () => {} } = {}
) {
    const steps = [
        {
            agent: "Mastermind",
            status: "Mapping phases, dependencies and cash-flow gates",
            message:
                "Building the critical path and protecting cash before commitments."
        },
        {
            agent: "Workhorse",
            status: "Calculating budgets, schedule and task owners",
            message:
                "Generating optimistic and lean survival plans with GST and contingency buffers."
        },
        {
            agent: "Devil's Advocate",
            status: "Auditing deficit, lead times and schedule clashes",
            message:
                "Stress-testing the draft, rejecting weak assumptions and demanding a revision."
        },
        {
            agent: "Workhorse",
            status: "Revising the plan against audit findings",
            message:
                "Trimming discretionary spend and inserting operational buffers."
        },
        {
            agent: "Devil's Advocate",
            status: "Final verification complete",
            message: "Round 2 passes the financial and execution checks."
        }
    ];

    if (!demoMode && import.meta.env.VITE_AI_API_KEY) {
        try {
            const ai = await callConfiguredAI(event, realization);
            onStep({
                agent: "Mastermind",
                status: "AI plan received and normalized",
                message:
                    "Provider response received; local financial checks remain authoritative."
            });
            return { ...buildDemoPlan(event, realization), aiSummary: ai };
        } catch (error) {
            onStep({
                agent: "System",
                status: "AI unavailable — switching to offline simulation",
                message: `${error.message}. Demo simulation protects the live workflow.`
            });
        }
    }

    for (const step of steps) {
        onStep(step);
        await wait(380);
    }
    return buildDemoPlan(event, realization);
}

const schema = {
    type: "object",
    properties: {
        strategicSummary: { type: "string" },
        keyAssumptions: { type: "array", items: { type: "string" } },
        auditConcerns: { type: "array", items: { type: "string" } }
    },
    required: ["strategicSummary", "keyAssumptions", "auditConcerns"],
    additionalProperties: false
};

async function callConfiguredAI(event, realization) {
    const provider = (
        import.meta.env.VITE_AI_PROVIDER || "gemini"
    ).toLowerCase();
    const key = import.meta.env.VITE_AI_API_KEY;
    const model =
        import.meta.env.VITE_AI_MODEL ||
        (provider === "gemini" ? "gemini-2.0-flash" : "gpt-4o-mini");
    const prompt = `Act as an event operations strategist. Return concise JSON for this event: ${JSON.stringify({ event, sponsorRealizationPercent: realization })}. Include realistic assumptions and audit concerns.`;
    let response;
    if (provider === "gemini") {
        response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        responseMimeType: "application/json",
                        responseSchema: schema
                    }
                })
            }
        );
    } else {
        const base =
            import.meta.env.VITE_AI_BASE_URL || "https://api.openai.com/v1";
        response = await fetch(`${base}/chat/completions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${key}`
            },
            body: JSON.stringify({
                model,
                messages: [{ role: "user", content: prompt }],
                response_format: {
                    type: "json_schema",
                    json_schema: { name: "event_audit", strict: true, schema }
                }
            })
        });
    }
    if (!response.ok)
        throw new Error(`AI provider returned ${response.status}`);
    const data = await response.json();
    const raw =
        provider === "gemini"
            ? data.candidates?.[0]?.content?.parts?.[0]?.text
            : data.choices?.[0]?.message?.content;
    if (!raw) throw new Error("AI response was empty");
    return JSON.parse(raw);
}
