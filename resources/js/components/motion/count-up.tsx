import { useEffect, useRef, useState } from 'react';

export function CountUp({
    end,
    suffix = '',
    duration = 1200,
    className,
}: {
    end: number;
    suffix?: string;
    duration?: number;
    className?: string;
}) {
    const ref = useRef<HTMLSpanElement | null>(null);
    const [value, setValue] = useState<number>(end);
    const hasAnimated = useRef(false);

    useEffect(() => {
        if (typeof window === 'undefined' || end === 0) {
            return;
        }

        const prefersReduced = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        if (prefersReduced || !('IntersectionObserver' in window)) {
            return;
        }

        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting && !hasAnimated.current) {
                        hasAnimated.current = true;
                        observer.unobserve(entry.target);

                        const start = performance.now();
                        const step = (now: number) => {
                            const progress = Math.min(
                                (now - start) / duration,
                                1,
                            );
                            const eased = 1 - Math.pow(1 - progress, 3);
                            setValue(Math.round(eased * end));
                            if (progress < 1) {
                                requestAnimationFrame(step);
                            }
                        };
                        setValue(0);
                        requestAnimationFrame(step);
                    }
                }
            },
            { threshold: 0.35 },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [end, duration]);

    return (
        <span ref={ref} className={className}>
            {value}
            {suffix}
        </span>
    );
}
