export const presets = [
    {
        id: "impossible",
        label: "Impossible College Fest",
        icon: "flame",
        eventName: "Northstar Tech Fest",
        eventType: "College Tech Fest",
        daysRemaining: 14,
        guests: 650,
        budget: 180000,
        ticketPrice: 150,
        sponsorTarget: 240000,
        date: "2027-01-10"
    },
    {
        id: "lean",
        label: "Lean Paid Workshop",
        icon: "zap",
        eventName: "Build Lab: AI Workshop",
        eventType: "Paid Workshop",
        daysRemaining: 21,
        guests: 120,
        budget: 45000,
        ticketPrice: 799,
        sponsorTarget: 25000,
        date: "2027-01-17"
    },
    {
        id: "hackathon",
        label: "High-Stakes Hackathon",
        icon: "trophy",
        eventName: "Midnight Build Hackathon",
        eventType: "Hackathon",
        daysRemaining: 30,
        guests: 300,
        budget: 125000,
        ticketPrice: 499,
        sponsorTarget: 175000,
        date: "2027-01-26"
    }
];

export const initialEvent = { ...presets[0] };
