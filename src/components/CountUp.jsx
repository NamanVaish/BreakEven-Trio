import { useEffect, useRef, useState } from "react";

// Smoothly animates between numeric values (ease-out), respects reduced motion.
export default function CountUp({
    value,
    format = v => Math.round(v).toLocaleString("en-IN"),
    duration = 700
}) {
    const end = Number(value) || 0;
    const [shown, setShown] = useState(end);
    const from = useRef(0);
    const first = useRef(true);

    useEffect(() => {
        const reduce = window.matchMedia?.(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        const start = first.current ? 0 : from.current;
        first.current = false;
        if (reduce || start === end) {
            from.current = end;
            setShown(end);
            return;
        }
        let raf, t0;
        const tick = t => {
            if (t0 === undefined) t0 = t;
            const p = Math.min(1, (t - t0) / duration);
            const v = start + (end - start) * (1 - Math.pow(1 - p, 4));
            from.current = v;
            setShown(v);
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [end, duration]);

    return <>{format(shown)}</>;
}
