import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

const OFFSET_MAP: Record<Direction, string> = {
    up: 'translate-y-7',
    down: '-translate-y-7',
    left: 'translate-x-7',
    right: '-translate-x-7',
    none: '',
};

export function Reveal({
    children,
    className,
    direction = 'up',
    delay = 0,
    threshold = 0.12,
}: {
    children: ReactNode;
    className?: string;
    direction?: Direction;
    delay?: number;
    threshold?: number;
}) {
    const ref = useRef<HTMLDivElement | null>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const prefersReduced = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        if (prefersReduced || !('IntersectionObserver' in window)) {
            setVisible(true);
            return;
        }

        const el = ref.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        setVisible(true);
                        observer.unobserve(entry.target);
                    }
                }
            },
            { threshold, rootMargin: '0px 0px -40px 0px' },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [threshold]);

    return (
        <div
            ref={ref}
            style={{
                transitionDelay: delay > 0 ? `${delay}ms` : undefined,
            }}
            className={cn(
                'transition-all duration-700 ease-out will-change-transform motion-reduce:transition-none',
                visible
                    ? 'translate-x-0 translate-y-0 opacity-100'
                    : cn('opacity-0', OFFSET_MAP[direction]),
                className,
            )}
        >
            {children}
        </div>
    );
}
