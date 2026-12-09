# BreakEven Trio

**An event financial war room. Three AI agents plan it, stress-test it, and tell you whether it survives the real world.**

Built with React, Vite, Tailwind, Framer Motion and Recharts. Runs fully offline in Demo Mode, with an optional AI provider hook.

---

## The problem

Student fests, hackathons, workshops and meetups in India usually fail in the same quiet way: the plan looks fine on a spreadsheet, then reality arrives.

- Sponsors promise ₹2,40,000 but only a fraction of it reaches the account before vendor deadlines.
- Ticket sales land below forecast, and catering is already booked for the full headcount.
- GST and contingency are forgotten, so the "final" budget is short by tens of thousands.
- Discretionary spend (swag, decor, awards) gets committed before the cash exists.
- Schedules have no buffers, so one overrun breaks the whole run-of-show.

Organizers learn all of this at T-3 days, when it is too late to fix.

## What BreakEven Trio does

You enter a few numbers (guests, base budget, ticket price, sponsorship target, days left). The app then:

1. Builds a **line-item budget** with explicit 18% GST and 10% contingency.
2. Shows **funding coverage** and a clear surplus or deficit, instantly.
3. Lets you drag a **sponsor realization slider** (0–100%) to see what happens if sponsors pay late or only partly.
4. Runs a **three-agent negotiation** that proposes, audits, rejects and revises the plan, with every step visible.
5. Switches to a **Lean Survival plan** that protects safety, venue and AV, and gates everything discretionary behind cash.
6. Produces a **conflict-free schedule**, a **gated checklist** and a **pre-mortem risk list**, ready to export.

## The agent trio

| Agent                | Role                                                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Mastermind**       | Maps phases, dependencies and cash-flow gates. Decides what must happen before money is committed.               |
| **Workhorse**        | Calculates budgets, builds the schedule and assigns task owners. Produces both the optimistic and the lean plan. |
| **Devil's Advocate** | Audits the draft for deficit, lead-time risk and schedule clashes. Rejects Round 1 and demands a revision.       |

The negotiation trace is shown live in the "Agent negotiation" panel (glass-box design: you can see why the plan changed, not just the result). Round 1 is rejected, Workhorse revises, and Round 2 is approved as "Battle tested".

## Feature tour

- **Budget and break-even** – available funds, battle-tested cost, net position, funding coverage, donut cost split, cash-flow vs expense chart, break-even meter and full cost table (Essential / Discretionary / Reserve).
- **Execution schedule** – 12-block run-of-show with protected 15-minute reset buffers and critical-path markers. Adapts for hackathons.
- **Smart checklist** – owners, priorities, dependencies and "GATED" warnings (for example, no merchandise PO until 50% of sponsor money clears). Filter by phase and tick tasks off.
- **Pre-mortem risks** – "assume it fails, why?" cards with an observable trigger and a backup action for each risk, plus the audit verdict.
- **Re-balance via Agent Trio** – when the plan is in deficit, one click trims marketing, swag and awards, reduces the catering tier and re-audits.
- **Quick-load scenarios** – Impossible College Fest, Lean Paid Workshop, High-Stakes Hackathon.
- **Exports** – `.ics` calendar of the schedule, `.csv` of budget and checklist, and a clipboard-ready **sponsor pitch snapshot**.

## How the numbers work

All figures are recalculated from validated inputs in `src/utils/finance.js`. Nothing on screen is hard-coded.

```
ticket revenue   = expected guests × ticket price
sponsor realized = sponsorship target × realization %
available funds  = base budget + ticket revenue + sponsor realized

pre-tax cost     = sum of line items
GST buffer       = 18% of pre-tax cost
contingency      = 10% of (pre-tax cost + GST)
plan cost        = pre-tax cost + GST + contingency

net position     = available funds − plan cost
coverage         = available funds / plan cost (capped at 100%)
```

**Lean Survival mode** models a cautious world: only 60% of ticket and sponsor money is trusted, line items are scaled down, and discretionary categories are trimmed (marketing to 45%, swag and decor to 25%, awards to 50%, catering to 82%). Essentials stay protected.

Budget split (before trims): Venue 18%, Production and AV 16%, Catering 17%, People and security 12%, Marketing 9%, Travel 8%, Swag and decor 8%, Awards 7%, Tools 5%.

## Architecture

```
src/
├─ App.jsx                    state, layout, tabs, sponsor slider, toast
├─ components/
│  ├─ EventConfig.jsx         input form, presets, launch button
│  ├─ Overview.jsx            metrics, charts, break-even meter, cost table
│  ├─ Charts.jsx              donut + cash-flow (lazy-loaded)
│  ├─ Schedule.jsx            run-of-show timeline
│  ├─ Checklist.jsx           gated task list
│  ├─ Risks.jsx               pre-mortem + verdict
│  ├─ AgentFeed.jsx           live negotiation trace
│  └─ CountUp.jsx             animated numbers
├─ services/agentOrchestrator.js   agent flow, demo plan, optional AI call
├─ utils/finance.js           the financial model and input validation
├─ utils/exportHelpers.js     ICS, CSV and clipboard exports
├─ utils/palette.js           chart colors
└─ data/presets.js            scenario presets
```

`agentOrchestrator.js` is the single service boundary. Swap its internals for a real multi-agent backend without touching the UI.

## Demo mode vs AI mode

The app defaults to **Demo Mode**, so it works with no keys and no internet. In Demo Mode the agent negotiation is a scripted simulation that runs on top of the deterministic financial model. The plan, budget, schedule, checklist and risks are generated locally from your inputs.

Turn off Demo Mode in the top bar to call an LLM (Gemini or any OpenAI-compatible API). The model returns a strategic summary, key assumptions and audit concerns as structured JSON. Local math stays authoritative: the AI never overrides the numbers. If the provider fails, the app falls back to the offline simulation automatically.

> Current status: the AI response is attached to the plan object (`aiSummary`), but it is not yet rendered in the UI. Showing it in the Risks tab is a natural next step.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

```bash
npm run build     # production build
npm run preview   # serve the build
```

### Optional AI setup

Copy `.env.example` to `.env.local`:

```
VITE_AI_PROVIDER=gemini            # or openai
VITE_AI_API_KEY=your_key
VITE_AI_MODEL=gemini-2.0-flash     # optional
VITE_AI_BASE_URL=https://api.openai.com/v1   # OpenAI-compatible only
```

**Security:** `VITE_` variables are bundled into the browser, so users can see the key. This is fine for a local demo. For a public deployment, put the provider call behind your own server or serverless endpoint and keep the key there.

## Design and performance

- Black and lime-green theme, Bricolage Grotesque, Geist and Geist Mono.
- Micro-interactions: count-up metrics, cursor spotlight on panels, button shine, animated meter, sliding tab indicator, pop on task completion, scroll progress line.
- Animations use only `transform` and `opacity`, and respect `prefers-reduced-motion`.
- Charts and secondary tabs are lazy-loaded, with vendor chunks split in `vite.config.js`.
- Responsive from phone to wide desktop, with sticky side panels on large screens.

## Limitations and honest notes

- The cost split percentages, GST rate and contingency are planning assumptions, not quotes. Replace them with real vendor numbers before committing money.
- The schedule and checklist are templates adapted by event type, not optimized by a solver.
- This is a planning aid, not tax, legal or accounting advice. Check GST treatment with a professional.
- The break-even guest count is computed in the model (`breakEvenGuests`) but not yet shown in the UI.

## Roadmap

- Render the AI summary and assumptions in the UI.
- Show the break-even guest count and a "how many more tickets to survive" hint.
- Multi-event comparison and saved scenarios.
- Real agent backend with tool use (vendor quote parsing, sponsor tracking).
- Shareable read-only link for sponsors and faculty coordinators.

## Creator

Naman Vaish
live Url :- https://breakeventrio.vercel.app
