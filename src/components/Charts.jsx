import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";
import { money } from "../utils/finance";

import { PALETTE as COLORS } from "../utils/palette";
const Tip = ({ active, payload, label }) =>
    active && payload?.length ? (
        <div className="chart-tip">
            <p>{label || payload[0].name}</p>
            <b>{money(payload[0].value)}</b>
        </div>
    ) : null;

export function BudgetDonut({ financials }) {
    const data = [
        ...financials.lineItems,
        {
            name: "GST + contingency",
            value: financials.gst + financials.contingency
        }
    ];
    return (
        <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        animationDuration={800}
                        animationEasing="ease-out"
                        dataKey="value"
                        nameKey="name"
                        innerRadius="62%"
                        outerRadius="88%"
                        paddingAngle={2}
                        stroke="none"
                    >
                        {data.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip content={<Tip />} />
                </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
                <span>PLAN TOTAL</span>
                <strong>{money(financials.total)}</strong>
            </div>
        </div>
    );
}

export function CashFlowChart({ financials }) {
    const data = [
        { phase: "Confirmed", funds: financials.base, spend: 0 },
        {
            phase: "Tickets",
            funds: financials.ticket,
            spend: financials.preTax * 0.22
        },
        {
            phase: "Sponsors",
            funds: financials.sponsor,
            spend: financials.preTax * 0.36
        },
        {
            phase: "Execution",
            funds: 0,
            spend:
                financials.preTax * 0.42 +
                financials.gst +
                financials.contingency
        }
    ];
    return (
        <div className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} barGap={5}>
                    <CartesianGrid
                        stroke="#1f2318"
                        strokeDasharray="3 4"
                        vertical={false}
                    />
                    <XAxis
                        dataKey="phase"
                        tick={{ fill: "#757b68", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis
                        tickFormatter={v => `₹${Math.round(v / 1000)}k`}
                        tick={{ fill: "#757b68", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        width={42}
                    />
                    <Tooltip
                        content={<Tip />}
                        cursor={{ fill: "rgba(198,255,61,.05)" }}
                    />
                    <Bar
                        dataKey="funds"
                        name="Cash inflow"
                        fill="#c6ff3d"
                        radius={[5, 5, 0, 0]}
                        animationDuration={800}
                    />
                    <Bar
                        dataKey="spend"
                        name="Planned outflow"
                        fill="#ff6b6b"
                        radius={[5, 5, 0, 0]}
                        animationDuration={800}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
