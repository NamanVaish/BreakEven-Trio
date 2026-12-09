export const INR = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});
export const money = value =>
    INR.format(Number.isFinite(Number(value)) ? Number(value) : 0);
export const clamp = (n, min, max) =>
    Math.min(max, Math.max(min, Number(n) || 0));

export function buildFinancials(event, realization = 100, lean = false) {
    const guests = Math.max(0, Number(event.guests) || 0);
    const base = Math.max(0, Number(event.budget) || 0);
    const ticket = guests * Math.max(0, Number(event.ticketPrice) || 0);
    const sponsor =
        (Math.max(0, Number(event.sponsorTarget) || 0) *
            clamp(realization, 0, 100)) /
        100;
    const available = base + ticket + sponsor;
    const funding = lean ? base + (ticket + sponsor) * 0.6 : available;
    const scale = lean ? 0.72 : 1;
    const raw = [
        { name: "Venue & permits", value: 0.18, essential: true },
        { name: "Production & AV", value: 0.16, essential: true },
        { name: "Catering & water", value: 0.17, essential: true },
        { name: "People & security", value: 0.12, essential: true },
        { name: "Marketing", value: 0.09, essential: false },
        { name: "Travel & logistics", value: 0.08, essential: true },
        { name: "Swag & decor", value: 0.08, essential: false },
        { name: "Awards & activities", value: 0.07, essential: false },
        { name: "Tools & misc.", value: 0.05, essential: true }
    ];
    const trim = lean
        ? {
              Marketing: 0.45,
              "Swag & decor": 0.25,
              "Awards & activities": 0.5,
              "Catering & water": 0.82
          }
        : {};
    const lineItems = raw.map(item => ({
        ...item,
        value: Math.round(funding * item.value * scale * (trim[item.name] ?? 1))
    }));
    const preTax = lineItems.reduce((sum, item) => sum + item.value, 0);
    const gst = Math.round(preTax * 0.18);
    const contingency = Math.round((preTax + gst) * 0.1);
    const total = preTax + gst + contingency;
    const surplus = available - total;
    const breakEvenGuests =
        Number(event.ticketPrice) > 0
            ? Math.max(
                  0,
                  Math.ceil(
                      Math.max(0, total - base - sponsor) /
                          Number(event.ticketPrice)
                  )
              )
            : 0;
    return {
        base,
        ticket,
        sponsor,
        available,
        funding,
        lineItems,
        preTax,
        gst,
        contingency,
        total,
        surplus: funding - total,
        breakEvenGuests,
        coverage: total ? Math.min(100, (funding / total) * 100) : 100,
        gstRate: 18,
        contingencyRate: 10
    };
}

export function validateEvent(event) {
    const errors = [];
    if (!String(event.eventName || "").trim())
        errors.push("Event name is required.");
    if (!(Number(event.guests) > 0))
        errors.push("Expected guests must be greater than zero.");
    for (const field of ["budget", "ticketPrice", "sponsorTarget"]) {
        if (Number(event[field]) < 0 || !Number.isFinite(Number(event[field])))
            errors.push(`${field} must be a valid non-negative amount.`);
    }
    if (!event.date) errors.push("Choose an event date.");
    return errors;
}
