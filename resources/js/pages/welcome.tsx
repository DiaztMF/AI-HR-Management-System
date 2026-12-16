import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    Menu,
    Pause,
    Play,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CountUp } from '@/components/motion/count-up';
import { Reveal } from '@/components/motion/reveal';
import { LanguageSwitcher } from '@/components/welcome/language-switcher';
import { formatPublicEmploymentType, WELCOME_COPY } from '@/data/welcome-i18n';
import type { Locale, PublicJobVacancy } from '@/data/welcome-i18n';
import { cn } from '@/lib/utils';
import { dashboard, login } from '@/routes';
import { apply as careersApply } from '@/routes/careers';

const HR_EMAIL = 'recruitment@jmkgroup.co.id';
const LOCALE_STORAGE_KEY = 'jmk_public_locale';

const CONTAINER = 'mx-auto w-full max-w-[1840px] px-[clamp(1.25rem,4vw,4rem)]';

export default function Welcome({
    openJobs = [],
}: {
    openJobs?: PublicJobVacancy[];
}) {
    const { auth } = usePage().props;
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [locale, setLocale] = useState<Locale>('id');
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [motionPaused, setMotionPaused] = useState(false);

    const [activeHeroIdx, setActiveHeroIdx] = useState(0);
    const [activeRoleIdx, setActiveRoleIdx] = useState(0);
    const [activeYearIdx, setActiveYearIdx] = useState(3);

    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
            if (saved === 'id' || saved === 'en') {
                setLocale(saved);
            }
        } catch {
            // Ignore storage errors in restricted environments
        }
    }, []);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleLocaleChange = (next: Locale) => {
        setLocale(next);
        try {
            window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
        } catch {
            // Ignore storage errors
        }
    };

    const toggleHeroMotion = () => {
        const nextPaused = !motionPaused;
        setMotionPaused(nextPaused);
        if (videoRef.current) {
            if (nextPaused) {
                videoRef.current.pause();
            } else {
                void videoRef.current.play().catch(() => {});
            }
        }
    };

    const t = WELCOME_COPY[locale];
    const activeSlide = t.heroSlides[activeHeroIdx];
    const featuredJobs = openJobs.slice(0, 4);
    const safeRoleIdx =
        featuredJobs.length > 0 ? activeRoleIdx % featuredJobs.length : 0;
    const activeJob = featuredJobs[safeRoleIdx] ?? null;
    const activeTimeline = t.legacy.items[activeYearIdx];

    return (
        <>
            <Head title={t.headTitle} />

            <div className="min-h-screen bg-white text-[#0B172A] antialiased selection:bg-[#F97316]/15 selection:text-[#0B172A]">
                {/* Transparent-to-Crisp Header (Original Authentic JMK Logo + ID | EN Switcher) */}
                <header
                    className={cn(
                        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
                        scrolled
                            ? 'border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-md'
                            : 'bg-gradient-to-b from-[#0B172A]/80 to-transparent',
                    )}
                >
                    <div
                        className={cn(
                            CONTAINER,
                            'flex h-18 items-center justify-between lg:h-20',
                        )}
                    >
                        <a
                            href="#"
                            className="flex items-center focus:outline-none"
                            aria-label="JMK Group Home"
                        >
                            <img
                                src={
                                    scrolled
                                        ? '/images/jmk/jmk-logo-on-light.svg'
                                        : '/images/jmk/jmk-logo-on-dark.svg'
                                }
                                alt="JMK Group — PT Jaya Mandiri Konstruksi"
                                className="h-8 w-auto sm:h-9"
                            />
                        </a>

                        <nav
                            aria-label="Main navigation"
                            className="hidden items-center gap-8 lg:flex"
                        >
                            {t.navLinks.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        'text-xs font-semibold tracking-wider uppercase transition-colors',
                                        scrolled
                                            ? 'text-slate-600 hover:text-[#EA580C]'
                                            : 'text-slate-200 hover:text-white',
                                    )}
                                >
                                    {item.label}
                                </a>
                            ))}
                        </nav>

                        <div className="hidden items-center lg:flex">
                            <LanguageSwitcher
                                locale={locale}
                                onChange={handleLocaleChange}
                                scrolled={scrolled}
                            />
                        </div>

                        <div className="flex items-center gap-2 lg:hidden">
                            <LanguageSwitcher
                                locale={locale}
                                onChange={handleLocaleChange}
                                scrolled={scrolled}
                            />
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen((v) => !v)}
                                className={cn(
                                    'inline-flex items-center justify-center rounded-sm p-2',
                                    scrolled
                                        ? 'text-slate-700 hover:bg-slate-100'
                                        : 'text-white hover:bg-white/10',
                                )}
                                aria-label="Toggle navigation menu"
                            >
                                {mobileMenuOpen ? (
                                    <X className="size-5" />
                                ) : (
                                    <Menu className="size-5" />
                                )}
                            </button>
                        </div>
                    </div>

                    {mobileMenuOpen && (
                        <div className="border-t border-slate-200 bg-white px-5 py-4 shadow-lg lg:hidden">
                            <div className="flex flex-col gap-2">
                                {t.navLinks.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="py-2 text-sm font-semibold text-slate-700 hover:text-[#EA580C]"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </header>

                {/* Section 1: Full-Bleed 4-Slide Interactive Hero (1 Video Slot + 3 Real Photos + AECOM Tab Bar) */}
                <section className="relative flex flex-col">
                    <div className="relative isolate flex min-h-[86svh] flex-col justify-end overflow-hidden bg-[#0B172A] pt-28 pb-12 text-white lg:pb-16">
                        {/* Slide 1: Video-ready slot */}
                        <div
                            className={cn(
                                'absolute inset-0 -z-20 transition-opacity duration-700',
                                activeHeroIdx === 0
                                    ? 'opacity-100'
                                    : 'pointer-events-none opacity-0',
                            )}
                        >
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                loop
                                playsInline
                                poster="/images/jmk/hero-cranes.webp"
                                className={cn(
                                    'h-full w-full object-cover object-center transition-transform duration-[12s] ease-out',
                                    motionPaused ? 'scale-100' : 'scale-105',
                                )}
                            >
                                {/* Drop your 1 company video at public/videos/jmk-hero.mp4 when ready */}
                                <source
                                    src="/videos/jmk-hero.mp4"
                                    type="video/mp4"
                                />
                            </video>
                        </div>

                        {/* Slides 2–4: High-resolution Real WebP Photography */}
                        {t.heroSlides.slice(1).map((slide, i) => {
                            const slideIdx = i + 1;
                            const isCurrent = activeHeroIdx === slideIdx;
                            return (
                                <img
                                    key={slide.mediaSrc}
                                    src={slide.mediaSrc}
                                    alt={slide.headline}
                                    className={cn(
                                        'absolute inset-0 -z-20 h-full w-full object-cover object-center transition-all duration-700',
                                        isCurrent
                                            ? motionPaused
                                                ? 'scale-100 opacity-100'
                                                : 'scale-[1.03] opacity-100'
                                            : 'pointer-events-none scale-100 opacity-0',
                                    )}
                                />
                            );
                        })}

                        {/* Architectural Navy Directional Gradient */}
                        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B172A]/95 via-[#0B172A]/68 to-[#0B172A]/20" />
                        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B172A]/88 via-transparent to-[#0B172A]/35" />

                        <div
                            className={cn(
                                CONTAINER,
                                'grid gap-10 lg:grid-cols-12 lg:items-end',
                            )}
                        >
                            {/* Left Hero Copy */}
                            <div
                                key={`${locale}-${activeHeroIdx}`}
                                className="jmk-fade-up lg:col-span-8"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="h-[2px] w-8 bg-[#F97316]" />
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#FB923C] uppercase">
                                        {activeSlide.eyebrow}
                                    </p>
                                </div>

                                <h1 className="font-editorial mt-5 max-w-3xl text-[clamp(2.5rem,5vw,4.3rem)] leading-[1.06] font-medium tracking-[-0.02em] text-white">
                                    {activeSlide.headline}
                                </h1>

                                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                                    {activeSlide.subcopy}
                                </p>

                                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                                    <a
                                        href={activeSlide.ctaHref}
                                        className="group inline-flex items-center gap-2 rounded-sm bg-[#F97316] px-6 py-3.5 text-sm font-bold text-[#0B172A] transition-colors hover:bg-[#EA580C] hover:text-white"
                                    >
                                        {activeSlide.ctaLabel}
                                        <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </a>
                                    <a
                                        href="#tentang"
                                        className="inline-flex items-center gap-2 rounded-sm border border-white/35 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
                                    >
                                        {t.heroSecondaryCta}
                                        <ArrowDown className="size-4" />
                                    </a>
                                </div>
                            </div>

                            {/* Floating Highlight Card + Pause/Play Control */}
                            <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
                                <div className="w-full max-w-sm rounded-sm bg-white p-6 text-[#0B172A] shadow-2xl">
                                    <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#EA580C] uppercase">
                                        {activeSlide.cardEyebrow}
                                    </p>
                                    <h2 className="mt-2 text-base leading-snug font-bold text-[#0B172A]">
                                        {activeSlide.cardTitle}
                                    </h2>
                                    <a
                                        href={activeSlide.cardHref}
                                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-[#EA580C]"
                                    >
                                        {activeSlide.cardLinkLabel}
                                        <ArrowRight className="size-3.5" />
                                    </a>
                                </div>

                                <button
                                    type="button"
                                    onClick={toggleHeroMotion}
                                    aria-label={
                                        motionPaused
                                            ? t.heroPlayLabel
                                            : t.heroPauseLabel
                                    }
                                    title={
                                        motionPaused
                                            ? t.heroPlayLabel
                                            : t.heroPauseLabel
                                    }
                                    className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-[#0B172A]/60 text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-[#0B172A]"
                                >
                                    {motionPaused ? (
                                        <Play className="size-4" />
                                    ) : (
                                        <Pause className="size-4" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* AECOM-Inspired Warm Stone Horizontal Hero Tab Bar */}
                    <div className="border-b border-[#DCDAD1] bg-[#ECEAE4]">
                        <div
                            className={cn(
                                CONTAINER,
                                'grid grid-cols-2 divide-x divide-[#D6D3C9] lg:grid-cols-4',
                            )}
                        >
                            {t.heroSlides.map((slide, idx) => {
                                const active = idx === activeHeroIdx;
                                return (
                                    <button
                                        key={slide.tabLabel}
                                        type="button"
                                        onClick={() => setActiveHeroIdx(idx)}
                                        className={cn(
                                            'relative px-3 py-4 text-center font-mono text-[11px] font-bold tracking-wider uppercase transition-colors sm:px-4',
                                            active
                                                ? 'bg-white/60 text-[#0B172A]'
                                                : 'text-slate-600 hover:bg-white/35 hover:text-[#0B172A]',
                                        )}
                                    >
                                        {active && (
                                            <span className="absolute inset-x-0 top-0 h-[3px] bg-[#F97316]" />
                                        )}
                                        {slide.tabLabel}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Section 2: 01 / About PT Jaya Mandiri Konstruksi */}
                <section id="tentang" className="bg-white py-20 lg:py-28">
                    <div className={CONTAINER}>
                        <Reveal direction="up">
                            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                                <div className="lg:col-span-5">
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                        {t.about.eyebrow}
                                    </p>
                                    <h2 className="font-editorial mt-3 text-[clamp(2rem,3.4vw,3rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                        {t.about.headline}
                                    </h2>
                                </div>
                                <div className="lg:col-span-7 lg:pt-6">
                                    <p className="max-w-2xl text-base leading-relaxed text-slate-600">
                                        {t.about.body}
                                    </p>
                                    <p className="mt-5 font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        {t.about.certs}
                                    </p>
                                </div>
                            </div>
                        </Reveal>

                        {/* Clean 1px Hairline + 4 Borderless Typographic Numbers */}
                        <div className="mt-14 grid grid-cols-2 gap-8 border-t border-slate-200 pt-10 lg:grid-cols-4">
                            {t.about.stats.map((stat, idx) => (
                                <Reveal
                                    key={stat.label}
                                    direction="up"
                                    delay={idx * 70}
                                >
                                    <p
                                        className={cn(
                                            'text-[clamp(2rem,3.4vw,3rem)] leading-none font-bold tracking-tight tabular-nums',
                                            stat.accent
                                                ? 'text-[#EA580C]'
                                                : 'text-[#0B172A]',
                                        )}
                                    >
                                        <CountUp
                                            end={stat.end}
                                            suffix={stat.suffix}
                                        />
                                    </p>
                                    <p className="mt-2.5 text-xs font-medium text-slate-500">
                                        {stat.label}
                                    </p>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 3: 02 / Business Lines & Value Chain */}
                <section
                    id="lini-bisnis"
                    className="border-t border-slate-100 bg-white py-20 lg:py-24"
                >
                    <div className={CONTAINER}>
                        <Reveal direction="up">
                            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
                                <div className="lg:col-span-7">
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                        {t.divisions.eyebrow}
                                    </p>
                                    <h2 className="font-editorial mt-2.5 text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                        {t.divisions.headline}
                                    </h2>
                                </div>
                                <p className="text-sm leading-relaxed text-slate-500 lg:col-span-5">
                                    {t.divisions.subcopy}
                                </p>
                            </div>
                        </Reveal>

                        {/* 4-Photo Asymmetric Mosaic */}
                        <div className="mt-10 grid gap-5 lg:grid-cols-12">
                            <div className="group relative overflow-hidden rounded-sm bg-[#0B172A] lg:col-span-4 lg:row-span-2">
                                <img
                                    src="/images/jmk/real-cable-bridge-2.webp"
                                    alt={t.divisions.items[0].title}
                                    className="h-80 w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 lg:h-full lg:min-h-[540px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/95 via-[#0B172A]/35 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        {t.divisions.items[0].eyebrow}
                                    </p>
                                    <h3 className="mt-1.5 text-xl leading-snug font-bold">
                                        {t.divisions.items[0].title}
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                                        {t.divisions.items[0].desc}
                                    </p>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-sm bg-[#0B172A] lg:col-span-8">
                                <img
                                    src="/images/jmk/real-glass-tower-2.webp"
                                    alt={t.divisions.items[1].title}
                                    className="h-64 w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 lg:h-[260px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/92 via-[#0B172A]/30 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        {t.divisions.items[1].eyebrow}
                                    </p>
                                    <h3 className="mt-1.5 text-xl font-bold">
                                        {t.divisions.items[1].title}
                                    </h3>
                                    <p className="mt-1.5 max-w-xl text-xs text-slate-300">
                                        {t.divisions.items[1].desc}
                                    </p>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-sm bg-[#0B172A] lg:col-span-4">
                                <img
                                    src="/images/jmk/real-steel-facility.webp"
                                    alt={t.divisions.items[2].title}
                                    className="h-60 w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 lg:h-[260px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/92 via-[#0B172A]/30 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        {t.divisions.items[2].eyebrow}
                                    </p>
                                    <h3 className="mt-1.5 text-lg font-bold">
                                        {t.divisions.items[2].title}
                                    </h3>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-sm bg-[#0B172A] lg:col-span-4">
                                <img
                                    src="/images/jmk/project-safety.webp"
                                    alt={t.divisions.items[3].title}
                                    className="h-60 w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 lg:h-[260px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/92 via-[#0B172A]/30 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        {t.divisions.items[3].eyebrow}
                                    </p>
                                    <h3 className="mt-1.5 text-lg font-bold">
                                        {t.divisions.items[3].title}
                                    </h3>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 4: 03 / Careers at JMK Group (Single Dedicated Recruitment Hub) */}
                <section id="karir" className="bg-[#F6F8FB] py-20 lg:py-24">
                    <div className={CONTAINER}>
                        <Reveal direction="up">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                        {t.careers.eyebrow}
                                    </p>
                                    <h2 className="font-editorial mt-2 text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                        {t.careers.headline}
                                    </h2>
                                </div>

                                <Link
                                    href={careersApply()}
                                    className="group inline-flex w-fit items-center gap-2 rounded-sm bg-[#0B172A] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#F97316]"
                                >
                                    {t.careers.sendCvBtn}
                                    <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </Link>
                            </div>
                        </Reveal>

                        {/* Dynamic Open Jobs Split Feature Banner (synced live from HR/Admin) */}
                        {activeJob ? (
                            <>
                                <div className="mt-8 grid overflow-hidden rounded-sm bg-[#0B172A] text-white lg:h-[420px] lg:grid-cols-12">
                                    <div className="flex flex-col justify-between p-8 lg:col-span-6 lg:p-11">
                                        <div>
                                            <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#FB923C] uppercase">
                                                {t.careers.positionPrefix}{' '}
                                                {String(
                                                    safeRoleIdx + 1,
                                                ).padStart(2, '0')}{' '}
                                                · {activeJob.department}
                                            </p>
                                            <h3 className="font-editorial mt-3 text-2xl leading-snug font-medium sm:text-3xl">
                                                {activeJob.title}
                                            </h3>
                                            <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-300">
                                                {activeJob.description}
                                            </p>
                                        </div>

                                        <div>
                                            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
                                                <div>
                                                    <p className="font-mono text-sm font-bold text-[#FB923C] sm:text-base">
                                                        {activeJob.min_experience_years >
                                                        0
                                                            ? `${activeJob.min_experience_years}+ ${locale === 'id' ? 'Tahun' : 'Years'}`
                                                            : locale === 'id'
                                                              ? 'Terbuka'
                                                              : 'Open'}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                                        {t.careers.expLabel}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="truncate font-mono text-sm font-bold text-[#FB923C] sm:text-base">
                                                        {activeJob.must_have_skills
                                                            .slice(0, 2)
                                                            .join(' · ') || '—'}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                                        {t.careers.credLabel}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="font-mono text-sm font-bold text-[#FB923C] sm:text-base">
                                                        {formatPublicEmploymentType(
                                                            activeJob.employment_type,
                                                            locale,
                                                        )}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                                        {t.careers.typeLabel}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                                                <span className="text-xs text-slate-400">
                                                    {t.careers.locationPrefix}{' '}
                                                    <strong className="text-slate-200">
                                                        {activeJob.location}
                                                    </strong>
                                                </span>
                                                <Link
                                                    href={`${careersApply().url}?job=${encodeURIComponent(activeJob.id)}`}
                                                    className="group inline-flex items-center gap-2 rounded-sm bg-[#F97316] px-5 py-2.5 text-xs font-bold text-[#0B172A] transition-colors hover:bg-[#EA580C] hover:text-white"
                                                >
                                                    {t.careers.applyRoleBtn}
                                                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="relative min-h-[260px] lg:col-span-6">
                                        <img
                                            src="/images/jmk/real-corporate-office.webp"
                                            alt="JMK Group Modern Engineering Office"
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                </div>

                                {/* Horizontal Open Role Tabs */}
                                <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                                    {featuredJobs.map((jobItem, idx) => {
                                        const active = idx === safeRoleIdx;
                                        const code = String(idx + 1).padStart(
                                            2,
                                            '0',
                                        );
                                        return (
                                            <button
                                                key={jobItem.id}
                                                type="button"
                                                onClick={() =>
                                                    setActiveRoleIdx(idx)
                                                }
                                                className={cn(
                                                    'border-t-2 pt-3 text-left transition-colors',
                                                    active
                                                        ? 'border-[#EA580C]'
                                                        : 'border-slate-300 hover:border-slate-400',
                                                )}
                                            >
                                                <p
                                                    className={cn(
                                                        'font-mono text-[11px] font-bold',
                                                        active
                                                            ? 'text-[#EA580C]'
                                                            : 'text-slate-400',
                                                    )}
                                                >
                                                    {code}
                                                    {active
                                                        ? t.careers.activeTag
                                                        : ''}
                                                </p>
                                                <p
                                                    className={cn(
                                                        'mt-1 line-clamp-1 text-xs leading-snug sm:text-sm',
                                                        active
                                                            ? 'font-bold text-[#0B172A]'
                                                            : 'font-medium text-slate-600',
                                                    )}
                                                >
                                                    {jobItem.title}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                            </>
                        ) : (
                            <div className="mt-8 rounded-sm border border-slate-200 bg-white p-10 text-center">
                                <p className="font-editorial text-xl font-medium text-[#0B172A]">
                                    {locale === 'id'
                                        ? 'Saat ini belum ada lowongan terbuka.'
                                        : 'No open positions at this moment.'}
                                </p>
                                <p className="mt-2 text-xs text-slate-500">
                                    {locale === 'id'
                                        ? 'Silakan kunjungi halaman karir kami secara berkala untuk pembaruan kebutuhan proyek terbaru.'
                                        : 'Please check our careers page periodically for upcoming project openings.'}
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Section 5: 04 / Featured Projects */}
                <section id="proyek" className="bg-white py-20 lg:py-24">
                    <div className={CONTAINER}>
                        <Reveal direction="up">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                        {t.projects.eyebrow}
                                    </p>
                                    <h2 className="font-editorial mt-2 text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                        {t.projects.headline}
                                    </h2>
                                </div>
                                <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                                    {t.projects.counter}
                                </span>
                            </div>
                        </Reveal>

                        <div className="mt-10 grid gap-6 md:grid-cols-3">
                            {t.projects.items.map((project, idx) => (
                                <Reveal
                                    key={project.image}
                                    direction="up"
                                    delay={idx * 90}
                                >
                                    <article className="group relative aspect-[4/4.6] overflow-hidden rounded-sm bg-[#0B172A]">
                                        <img
                                            src={project.image}
                                            alt={project.title}
                                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/95 via-[#0B172A]/30 to-transparent" />
                                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
                                            <div>
                                                <p className="font-mono text-[10px] font-bold tracking-widest text-[#FDBA74] uppercase">
                                                    {project.meta}
                                                </p>
                                                <h3 className="mt-1.5 text-lg leading-snug font-bold">
                                                    {project.title}
                                                </h3>
                                                <p className="mt-1 text-xs text-slate-300">
                                                    {project.scope}
                                                </p>
                                            </div>
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#F97316] text-[#0B172A] transition-transform duration-200 group-hover:scale-105">
                                                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                            </span>
                                        </div>
                                    </article>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 6: 05 / People & HSE Culture */}
                <section
                    id="sdm"
                    className="relative isolate flex min-h-[480px] items-end overflow-hidden bg-[#0B172A] text-white lg:min-h-[560px]"
                >
                    <img
                        src="/images/jmk/real-engineers-k3.webp"
                        alt={t.peopleHse.headline}
                        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B172A]/92 via-[#0B172A]/40 to-[#0B172A]/15" />

                    <div
                        className={cn(
                            CONTAINER,
                            'grid gap-8 py-14 lg:grid-cols-12 lg:items-end lg:py-20',
                        )}
                    >
                        <div className="lg:col-span-6">
                            <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#FB923C] uppercase">
                                {t.peopleHse.eyebrow}
                            </p>
                            <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] font-medium tracking-[-0.02em]">
                                {t.peopleHse.headline}
                            </h2>
                        </div>
                        <div className="lg:col-span-6">
                            <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                                {t.peopleHse.body}
                            </p>
                            <a
                                href="#proyek"
                                className="group mt-5 inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#FB923C] hover:text-white"
                            >
                                {t.peopleHse.linkLabel}
                                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                            </a>
                        </div>
                    </div>
                </section>

                {/* Section 7: 06 / Operational Scale Snapshot */}
                <section className="bg-[#0F1E2E] py-16 text-white lg:py-20">
                    <div
                        className={cn(
                            CONTAINER,
                            'grid gap-10 lg:grid-cols-12 lg:items-center',
                        )}
                    >
                        <div className="lg:col-span-4">
                            <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#FDBA74] uppercase">
                                {t.scale.eyebrow}
                            </p>
                            <h2 className="font-editorial mt-2.5 text-2xl leading-snug font-medium sm:text-3xl">
                                {t.scale.headline}
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 gap-x-10 gap-y-8 lg:col-span-8">
                            {t.scale.items.map((item) => (
                                <div key={item.label}>
                                    <p
                                        className={cn(
                                            'text-3xl font-bold tracking-tight tabular-nums sm:text-4xl',
                                            item.accent && 'text-[#FDBA74]',
                                        )}
                                    >
                                        {item.value}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-300">
                                        {item.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section 8: 07 / Legacy & Digital Modernization */}
                <section className="bg-blueprint-grid bg-white py-20 lg:py-28">
                    <div
                        className={cn(
                            CONTAINER,
                            'grid gap-10 lg:grid-cols-12 lg:items-center',
                        )}
                    >
                        <div className="lg:col-span-4">
                            <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                {t.legacy.eyebrow}
                            </p>
                            <h2 className="font-editorial mt-3 text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                {t.legacy.headline}
                            </h2>
                            <p className="mt-4 text-sm leading-relaxed text-slate-600">
                                {t.legacy.body}
                            </p>
                            <a
                                href="#lini-bisnis"
                                className="group mt-7 inline-flex items-center gap-2 rounded-sm bg-[#0B172A] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#F97316]"
                            >
                                {t.legacy.ctaLabel}
                                <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </a>
                        </div>

                        <div className="flex flex-row justify-start gap-2 overflow-x-auto lg:col-span-2 lg:flex-col lg:items-center lg:gap-3">
                            {t.legacy.items.map((item, idx) => {
                                const active = idx === activeYearIdx;
                                return (
                                    <button
                                        key={item.year}
                                        type="button"
                                        onClick={() => setActiveYearIdx(idx)}
                                        className={cn(
                                            'inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs font-bold tabular-nums transition-all',
                                            active
                                                ? 'bg-[#F97316] text-[#0B172A] shadow-xs'
                                                : 'text-slate-400 hover:text-[#0B172A]',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'size-1.5 rounded-full',
                                                active
                                                    ? 'bg-white'
                                                    : 'bg-slate-300',
                                            )}
                                        />
                                        {item.year}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="lg:col-span-6">
                            <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-[#0B172A] shadow-lg">
                                <img
                                    src="/images/jmk/legacy-timeline.webp"
                                    alt={activeTimeline.title}
                                    className="h-full w-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/95 via-[#0B172A]/40 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        {activeTimeline.eyebrow}
                                    </p>
                                    <h3 className="font-editorial mt-1.5 text-xl font-medium sm:text-2xl">
                                        {activeTimeline.title}
                                    </h3>
                                    <p className="mt-2 max-w-lg text-xs leading-relaxed text-slate-300 sm:text-sm">
                                        {activeTimeline.summary}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 9: Architectural Footer + Giant JMK GROUP Watermark */}
                <footer className="overflow-hidden bg-[#0B172A] text-slate-300">
                    <div className={cn(CONTAINER, 'pt-16 pb-8')}>
                        <div className="grid gap-10 md:grid-cols-12">
                            <div className="md:col-span-4">
                                <p className="font-mono text-xs font-bold tracking-wider text-white uppercase">
                                    PT Jaya Mandiri Konstruksi
                                </p>
                                <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
                                    {t.footer.address}
                                </p>
                            </div>

                            <div className="md:col-span-3">
                                <p className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                    {t.footer.colCompany}
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                                    {t.footer.companyLinks.map((lnk) => (
                                        <li key={lnk.label}>
                                            <a
                                                href={lnk.href}
                                                className="hover:text-[#FB923C]"
                                            >
                                                {lnk.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="md:col-span-3">
                                <p className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                    {t.footer.colBusiness}
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                                    {t.footer.businessLinks.map((lnk) => (
                                        <li key={lnk.label}>
                                            <a
                                                href={lnk.href}
                                                className="hover:text-[#FB923C]"
                                            >
                                                {lnk.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="md:col-span-2">
                                <p className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                    {t.footer.colContact}
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                                    <li>
                                        <a
                                            href="#karir"
                                            className="hover:text-[#FB923C]"
                                        >
                                            {t.footer.openRolesLabel}
                                        </a>
                                    </li>
                                    <li>
                                        <Link
                                            href={careersApply()}
                                            className="hover:text-[#FB923C]"
                                        >
                                            {t.footer.cvGuideLabel}
                                        </Link>
                                    </li>
                                    <li className="text-slate-400">
                                        {HR_EMAIL}
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div
                            aria-hidden="true"
                            className="mt-14 py-4 text-center text-[clamp(3.6rem,13.5vw,13rem)] leading-[0.9] font-extrabold tracking-[-0.03em] text-white/95 select-none"
                        >
                            JMK GROUP
                        </div>

                        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
                            <p>
                                &copy; {new Date().getFullYear()}{' '}
                                {t.footer.copyright}
                            </p>

                            <Link
                                href={auth.user ? dashboard() : login()}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-[#FB923C]"
                            >
                                {auth.user
                                    ? t.footer.workspaceLabel
                                    : t.footer.staffLoginLabel}
                            </Link>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
