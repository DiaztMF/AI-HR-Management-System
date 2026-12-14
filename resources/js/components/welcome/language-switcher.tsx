import { Globe } from 'lucide-react';
import type { Locale } from '@/data/welcome-i18n';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({
    locale,
    onChange,
    scrolled,
}: {
    locale: Locale;
    onChange: (next: Locale) => void;
    scrolled: boolean;
}) {
    return (
        <div
            role="group"
            aria-label="Language switcher"
            className={cn(
                'inline-flex items-center gap-1 rounded-sm border p-0.5 text-[11px] font-bold tracking-wider transition-colors',
                scrolled
                    ? 'border-slate-200 bg-slate-100/80 text-slate-600'
                    : 'border-white/25 bg-white/10 text-slate-200 backdrop-blur-sm',
            )}
        >
            <Globe
                className={cn(
                    'mr-0.5 ml-1.5 size-3.5',
                    scrolled ? 'text-slate-500' : 'text-slate-300',
                )}
                aria-hidden="true"
            />
            {(['id', 'en'] as const).map((code) => {
                const active = locale === code;
                return (
                    <button
                        key={code}
                        type="button"
                        onClick={() => onChange(code)}
                        aria-pressed={active}
                        className={cn(
                            'rounded-[2px] px-2.5 py-1 uppercase transition-colors',
                            active
                                ? 'bg-[#F97316] text-[#0B172A] shadow-2xs'
                                : scrolled
                                  ? 'text-slate-600 hover:text-[#0B172A]'
                                  : 'text-slate-200 hover:text-white',
                        )}
                    >
                        {code}
                    </button>
                );
            })}
        </div>
    );
}
