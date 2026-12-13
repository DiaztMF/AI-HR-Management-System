import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowRight,
    ArrowUpRight,
    Check,
    CheckCircle2,
    Copy,
    FileText,
    Mail,
    Menu,
    Pause,
    Play,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { CountUp } from '@/components/motion/count-up';
import { Reveal } from '@/components/motion/reveal';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useClipboard } from '@/hooks/use-clipboard';
import { cn } from '@/lib/utils';
import { dashboard, login } from '@/routes';

const HR_EMAIL = 'recruitment@jmkgroup.co.id';

const CONTAINER =
    'mx-auto w-full max-w-[1380px] px-[clamp(1.25rem,4vw,3.5rem)]';

const NAV_LINKS = [
    { href: '#tentang', label: 'Tentang JMK' },
    { href: '#lini-bisnis', label: 'Lini Bisnis' },
    { href: '#proyek', label: 'Proyek' },
    { href: '#sdm', label: 'SDM & K3' },
    { href: '#karir', label: 'Karir & Rekrutmen' },
];

type HeroSlide = {
    tabLabel: string;
    eyebrow: string;
    headline: string;
    subcopy: string;
    ctaLabel: string;
    ctaHref: string;
    kind: 'video' | 'image';
    mediaSrc: string;
    cardEyebrow: string;
    cardTitle: string;
    cardLinkLabel: string;
    cardHref: string;
};

const HERO_SLIDES: HeroSlide[] = [
    {
        tabLabel: 'Profil & Visi JMK',
        eyebrow: 'Engineering · Construction · Project Management',
        headline:
            'Membangun Infrastruktur Tangguh, Digerakkan Talenta Terbaik.',
        subcopy:
            'PT Jaya Mandiri Konstruksi memadukan presisi rekayasa sipil, standar keselamatan K3 internasional, dan komitmen mutu untuk proyek strategis nasional.',
        ctaLabel: 'Lihat Lowongan & Karir',
        ctaHref: '#karir',
        kind: 'video',
        mediaSrc: '/images/jmk/hero-cranes.jpg',
        cardEyebrow: 'We Are Hiring · Rekrutmen 2026',
        cardTitle: 'Bergabung Bersama Tim Insinyur & Proyek JMK Group',
        cardLinkLabel: 'Lihat Pengumuman Karir',
        cardHref: '#karir',
    },
    {
        tabLabel: 'Infrastruktur Nasional',
        eyebrow: 'Divisi Sipil & Jembatan · 14 Provinsi',
        headline:
            'Menghubungkan Koridor Ekonomi Lewat Rekayasa Struktur Bentang Panjang.',
        subcopy:
            'Dari jembatan prategang hingga jalan akses kawasan industri berat, setiap struktur dirancang untuk ketahanan jangka panjang dan efisiensi logistik.',
        ctaLabel: 'Eksplorasi Portofolio',
        ctaHref: '#proyek',
        kind: 'image',
        mediaSrc: '/images/jmk/real-cable-bridge-1.jpg',
        cardEyebrow: 'Rekam Jejak Infrastruktur',
        cardTitle: '45+ Proyek Sipil, Jembatan & Kawasan Industri Tuntas',
        cardLinkLabel: 'Lihat Proyek Unggulan',
        cardHref: '#proyek',
    },
    {
        tabLabel: 'Gedung & Struktur Baja',
        eyebrow: 'Commercial Building & Industrial EPC',
        headline:
            'Presisi Arsitektur Kaca-Baja untuk Gedung Komersial & Manufaktur.',
        subcopy:
            'Menerapkan koordinasi BIM 3D dan kontrol QA/QC ketat guna menghadirkan fasilitas industri dan gedung bertingkat yang efisien energi serta tepat jadwal.',
        ctaLabel: 'Lihat Lini Bisnis',
        ctaHref: '#lini-bisnis',
        kind: 'image',
        mediaSrc: '/images/jmk/real-glass-tower-1.jpg',
        cardEyebrow: 'Kualifikasi BUJK Besar B2',
        cardTitle: 'Tersertifikasi ISO 9001:2015, ISO 45001 & SMK3 Kemnaker',
        cardLinkLabel: 'Pelajari Kapabilitas Kami',
        cardHref: '#lini-bisnis',
    },
    {
        tabLabel: 'Rekrutmen 2026',
        eyebrow: 'Human Capital · Keselamatan & Pengembangan Karir',
        headline:
            'Kembangkan Karir Teknik Anda di Lingkungan Kerja Zero Accident.',
        subcopy:
            'Kami membuka peluang bagi insinyur sipil, koordinator QHSE/K3, dan manajer proyek berpengalaman untuk memimpin eksekusi konstruksi berskala nasional.',
        ctaLabel: 'Lihat Posisi Terbuka',
        ctaHref: '#karir',
        kind: 'image',
        mediaSrc: '/images/jmk/real-crane-construction.jpg',
        cardEyebrow: '2,4 Juta Jam Kerja Aman',
        cardTitle: 'Dukungan Sertifikasi SKA/SKK & Rotasi Proyek Nasional',
        cardLinkLabel: 'Kirim CV (PDF) ke HR',
        cardHref: '#karir',
    },
];

type RoleTab = {
    code: string;
    shortTitle: string;
    title: string;
    department: string;
    location: string;
    type: string;
    description: string;
    experience: string;
    credential: string;
};

const ROLE_TABS: RoleTab[] = [
    {
        code: '01',
        shortTitle: 'Senior Civil & Structural Engineer',
        title: 'Senior Civil & Structural Engineer',
        department: 'Engineering & Infrastruktur',
        location: 'Jakarta Selatan / Proyek Nasional',
        type: 'Penuh Waktu',
        description:
            'Memimpin perhitungan struktur jembatan & beton prategang, peninjauan shop drawing BIM 3D, serta supervisi QA/QC teknis di lapangan sesuai SNI dan ISO 9001.',
        experience: '5+ Tahun',
        credential: 'SKA Madya · SAP2000/BIM',
    },
    {
        code: '02',
        shortTitle: 'HSE / K3 Project Coordinator',
        title: 'HSE / K3 Project Coordinator',
        department: 'QHSE & Keselamatan Kerja',
        location: 'Bekasi & Jawa Barat',
        type: 'Penuh Waktu',
        description:
            'Mengawal kepatuhan ISO 45001 & SMK3 Kemnaker, inspeksi alat berat harian, penyusunan HIRADC, dan pemeliharaan rekor Zero Lost Time Injury (LTI) di site.',
        experience: '3+ Tahun',
        credential: 'AK3 Umum · ISO 45001',
    },
    {
        code: '03',
        shortTitle: 'Site Project Manager',
        title: 'Site Project Manager',
        department: 'Operasional Konstruksi',
        location: 'Surabaya / Penempatan Proyek',
        type: 'Kontrak Proyek',
        description:
            'Memimpin eksekusi end-to-end proyek fasilitas manufaktur baja dan gedung bertingkat, mengendalikan jadwal kurva-S, subkontraktor, serta koordinasi owner.',
        experience: '6+ Tahun',
        credential: 'SKA Madya · Primavera',
    },
    {
        code: '04',
        shortTitle: 'Talent Acquisition & HR Generalist',
        title: 'Talent Acquisition & HR Generalist',
        department: 'Human Capital',
        location: 'Kantor Pusat Jakarta',
        type: 'Penuh Waktu',
        description:
            'Mengelola rekrutmen tenaga teknik bersertifikat SKA/SKK, onboarding tim proyek lintas wilayah, dan administrasi SDM berbasis sistem digital JMK Group.',
        experience: '2+ Tahun',
        credential: 'S1 Psikologi/SDM · HRIS',
    },
];

const FEATURED_PROJECTS = [
    {
        meta: 'JAWA BARAT · 2025 · BENTANG 420M',
        title: 'Jembatan Layang Koridor Industri Cikarang',
        scope: 'Struktur Beton Prategang & Akses Logistik Berat',
        image: '/images/jmk/real-cable-bridge-2.jpg',
    },
    {
        meta: 'DKI JAKARTA · 2025 · 28 LANTAI',
        title: 'Menara Perkantoran & Fasad Baja-Kaca Sudirman',
        scope: '1,2 Juta Jam Kerja Aman · Efisiensi Energi',
        image: '/images/jmk/real-glass-tower-1.jpg',
    },
    {
        meta: 'JAWA TENGAH · 2026 · 18.500 M²',
        title: 'Struktur Utama & Fasilitas Manufaktur Kendal',
        scope: 'Konstruksi Beton Bertulang & EPC Terpadu',
        image: '/images/jmk/real-crane-construction.jpg',
    },
];

const TIMELINE_ITEMS = [
    {
        year: '2014',
        eyebrow: 'TONGGAK 2014 · PENDIRIAN PERUSAHAAN',
        title: 'Fondasi Awal PT Jaya Mandiri Konstruksi',
        summary:
            'Berdiri di Jakarta sebagai kontraktor struktur sipil dan gedung komersial dengan komitmen pada ketepatan mutu konstruksi serta serah terima tepat waktu.',
    },
    {
        year: '2018',
        eyebrow: 'TONGGAK 2018 · SERTIFIKASI INTERNASIONAL',
        title: 'ISO 9001, ISO 45001 & Ekspansi Infrastruktur',
        summary:
            'Meraih sertifikasi mutu dan keselamatan kerja internasional sekaligus memperluas kiprah ke proyek jembatan serta jalan akses kawasan industri.',
    },
    {
        year: '2022',
        eyebrow: 'TONGGAK 2022 · KUALIFIKASI BUJK BESAR B2',
        title: 'Jangkauan 14 Provinsi & Rekor Zero Accident',
        summary:
            'Dipercaya menangani proyek infrastruktur dan fasilitas manufaktur baja multi-tahun lintas pulau dengan capaian 2,4 juta jam kerja aman.',
    },
    {
        year: '2026',
        eyebrow: 'TONGGAK 2026 · TRANSFORMASI DIGITAL',
        title: 'Konstruksi BIM 3D & Ekosistem Talenta Modern',
        summary:
            'Mengintegrasikan pemodelan BIM 3D, pengawasan mutu digital di lapangan, serta sistem rekrutmen dan pengelolaan SDM terpadu bagi seluruh tim JMK Group.',
    },
];

export default function Welcome() {
    const { auth } = usePage().props;
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [motionPaused, setMotionPaused] = useState(false);

    const [activeHeroIdx, setActiveHeroIdx] = useState(0);
    const [activeRoleIdx, setActiveRoleIdx] = useState(0);
    const [activeYearIdx, setActiveYearIdx] = useState(
        TIMELINE_ITEMS.length - 1,
    );

    const [applyModalOpen, setApplyModalOpen] = useState(false);
    const [selectedPosition, setSelectedPosition] = useState<string>(
        'Posisi yang Dilamar',
    );
    const [copiedField, setCopiedField] = useState<'email' | 'subject' | null>(
        null,
    );
    const [, copy] = useClipboard();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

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

    const activeSlide = HERO_SLIDES[activeHeroIdx];
    const activeRole = ROLE_TABS[activeRoleIdx];
    const activeTimeline = TIMELINE_ITEMS[activeYearIdx];

    const emailSubject = `Lamaran - ${selectedPosition} - [Nama Lengkap Anda]`;
    const mailtoHref = `mailto:${HR_EMAIL}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(
        `Yth. Tim Rekrutmen PT Jaya Mandiri Konstruksi (JMK Group),\n\nBersama email ini saya melampirkan CV (PDF) untuk melamar posisi ${selectedPosition}.\n\nNama Lengkap:\nNo. WhatsApp/Telepon:\nDomisili:\n\nTerima kasih atas perhatiannya.`,
    )}`;

    const openApplyModal = (position = 'Posisi yang Dilamar') => {
        setSelectedPosition(position);
        setCopiedField(null);
        setApplyModalOpen(true);
    };

    const handleCopy = async (value: string, field: 'email' | 'subject') => {
        const ok = await copy(value);
        if (ok) {
            setCopiedField(field);
            toast.success(
                field === 'email'
                    ? 'Alamat email HR berhasil disalin.'
                    : 'Format subjek email berhasil disalin.',
            );
            setTimeout(() => setCopiedField(null), 2500);
        }
    };

    return (
        <>
            <Head title="PT Jaya Mandiri Konstruksi" />

            <div className="min-h-screen bg-white text-[#0B172A] antialiased selection:bg-[#F97316]/15 selection:text-[#0B172A]">
                {/* Transparent-to-Crisp Header (Original Authentic JMK Logo, No Scroll Progress Bar) */}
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
                            aria-label="Beranda JMK Group"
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
                            aria-label="Navigasi utama"
                            className="hidden items-center gap-8 lg:flex"
                        >
                            {NAV_LINKS.map((item) => (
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
                            <a
                                href="#karir"
                                className="group inline-flex items-center gap-1.5 rounded-sm bg-[#F97316] px-4 py-2 text-xs font-bold tracking-wide text-[#0B172A] transition-colors hover:bg-[#EA580C] hover:text-white"
                            >
                                Lihat Karir
                                <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </a>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            className={cn(
                                'inline-flex items-center justify-center rounded-sm p-2 lg:hidden',
                                scrolled
                                    ? 'text-slate-700 hover:bg-slate-100'
                                    : 'text-white hover:bg-white/10',
                            )}
                            aria-label="Buka menu navigasi"
                        >
                            {mobileMenuOpen ? (
                                <X className="size-5" />
                            ) : (
                                <Menu className="size-5" />
                            )}
                        </button>
                    </div>

                    {mobileMenuOpen && (
                        <div className="border-t border-slate-200 bg-white px-5 py-4 shadow-lg lg:hidden">
                            <div className="flex flex-col gap-2">
                                {NAV_LINKS.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="py-2 text-sm font-semibold text-slate-700 hover:text-[#EA580C]"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                                <a
                                    href="#karir"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#F97316] px-4 py-2.5 text-sm font-bold text-[#0B172A]"
                                >
                                    Lihat Karir
                                    <ArrowUpRight className="size-4" />
                                </a>
                            </div>
                        </div>
                    )}
                </header>

                {/* Section 1: Full-Bleed 4-Slide Interactive Hero (1 Video Slot + 3 Real Photos + AECOM Tab Bar) */}
                <section className="relative flex flex-col">
                    <div className="relative isolate flex min-h-[86svh] flex-col justify-end overflow-hidden bg-[#0B172A] pt-28 pb-12 text-white lg:pb-16">
                        {/* Slide 1: Video-ready slot (always mounted so video plays smoothly when Slide 1 is active) */}
                        <video
                            ref={videoRef}
                            autoPlay
                            muted
                            loop
                            playsInline
                            poster="/images/jmk/hero-cranes.jpg"
                            className={cn(
                                'absolute inset-0 -z-20 h-full w-full object-cover object-center transition-opacity duration-700',
                                activeHeroIdx === 0
                                    ? 'opacity-100'
                                    : 'opacity-0',
                                !motionPaused &&
                                    activeHeroIdx === 0 &&
                                    'jmk-ken-burns',
                            )}
                        />

                        {/* Slides 2-4: Real High-Res Wikimedia Commons Infrastructure Photos */}
                        {HERO_SLIDES.map((slide, idx) =>
                            slide.kind === 'image' ? (
                                <img
                                    key={slide.tabLabel}
                                    src={slide.mediaSrc}
                                    alt={slide.headline}
                                    className={cn(
                                        'absolute inset-0 -z-20 h-full w-full object-cover object-center transition-opacity duration-700',
                                        activeHeroIdx === idx
                                            ? 'opacity-100'
                                            : 'opacity-0',
                                        !motionPaused &&
                                            activeHeroIdx === idx &&
                                            'jmk-ken-burns',
                                    )}
                                />
                            ) : null,
                        )}

                        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B172A]/90 via-[#0B172A]/68 to-[#0B172A]/30" />
                        <div className="absolute inset-x-0 bottom-0 -z-10 h-36 bg-gradient-to-t from-[#0B172A]/80 to-transparent" />

                        <div
                            className={cn(
                                CONTAINER,
                                'my-auto grid gap-10 py-8 lg:grid-cols-12 lg:items-end',
                            )}
                        >
                            <div
                                key={activeSlide.tabLabel}
                                className="jmk-fade-up lg:col-span-8"
                            >
                                <div className="mb-5 flex items-center gap-3">
                                    <span className="h-0.5 w-8 bg-[#FB923C]" />
                                    <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FB923C] uppercase">
                                        {activeSlide.eyebrow}
                                    </span>
                                </div>

                                <h1 className="font-editorial max-w-3xl text-[clamp(2.5rem,5.2vw,4.6rem)] leading-[1.06] font-medium tracking-[-0.02em] text-white">
                                    {activeSlide.headline}
                                </h1>

                                <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                                    {activeSlide.subcopy}
                                </p>

                                <div className="mt-9 flex flex-wrap items-center gap-3.5">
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
                                        Eksplorasi Profil JMK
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
                                            ? 'Putar latar hero'
                                            : 'Jeda latar hero'
                                    }
                                    title={
                                        motionPaused
                                            ? 'Putar latar hero'
                                            : 'Jeda latar hero'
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
                            {HERO_SLIDES.map((slide, idx) => {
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

                {/* Section 2: 01 / Tentang PT Jaya Mandiri Konstruksi (Pure White, Editorial Serif + Credibility Specs) */}
                <section id="tentang" className="bg-white py-20 lg:py-28">
                    <div className={CONTAINER}>
                        <Reveal direction="up">
                            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                                <div className="lg:col-span-5">
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                        01 / Tentang PT Jaya Mandiri Konstruksi
                                    </p>
                                    <h2 className="font-editorial mt-3 text-[clamp(2rem,3.4vw,3rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                        Keras di Fondasi, Halus di Eksekusi.
                                    </h2>
                                </div>
                                <div className="lg:col-span-7 lg:pt-6">
                                    <p className="max-w-2xl text-base leading-relaxed text-slate-600">
                                        Sejak 2014, PT Jaya Mandiri Konstruksi
                                        (JMK Group) merancang dan menuntaskan
                                        infrastruktur vital, fasilitas
                                        manufaktur baja, serta gedung komersial
                                        di 14 provinsi Indonesia. Didukung
                                        insinyur bersertifikat SKA dan tata
                                        kelola mutu terukur, kami memastikan
                                        setiap proyek selesai tepat waktu, tepat
                                        biaya, dan nihil kecelakaan kerja.
                                    </p>
                                    <p className="mt-5 font-mono text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        ISO 9001:2015 · ISO 45001:2018 · SMK3
                                        Kemnaker RI · BUJK Kualifikasi Besar B2
                                    </p>
                                </div>
                            </div>
                        </Reveal>

                        {/* Clean 1px Hairline + 4 Borderless Typographic Numbers */}
                        <div className="mt-14 grid grid-cols-2 gap-8 border-t border-slate-200 pt-10 lg:grid-cols-4">
                            {[
                                {
                                    end: 150,
                                    suffix: '+',
                                    label: 'Insinyur & Tenaga Ahli Aktif',
                                    accent: false,
                                },
                                {
                                    end: 45,
                                    suffix: '+',
                                    label: 'Proyek Infrastruktur & Gedung',
                                    accent: false,
                                },
                                {
                                    end: 12,
                                    suffix: '+ Thn',
                                    label: 'Rekam Jejak Konstruksi Nasional',
                                    accent: false,
                                },
                                {
                                    end: 99,
                                    suffix: '.4%',
                                    label: 'Kepatuhan Standar K3 & ISO',
                                    accent: true,
                                },
                            ].map((stat, idx) => (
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

                {/* Section 3: 02 / Lini Bisnis & Rantai Nilai (4-Photo Asymmetric Mosaic with Real Photography) */}
                <section
                    id="lini-bisnis"
                    className="border-t border-slate-100 bg-white py-20 lg:py-24"
                >
                    <div className={CONTAINER}>
                        <Reveal direction="up">
                            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
                                <div className="lg:col-span-7">
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                        02 / Lini Bisnis &amp; Rantai Nilai
                                    </p>
                                    <h2 className="font-editorial mt-2.5 text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                        Kapabilitas Terpadu di Setiap Tahap
                                        Konstruksi
                                    </h2>
                                </div>
                                <p className="text-sm leading-relaxed text-slate-500 lg:col-span-5">
                                    Dari jembatan bentang panjang hingga gedung
                                    bertingkat kaca-baja, empat divisi spesialis
                                    kami bekerja dalam satu komando terpadu.
                                </p>
                            </div>
                        </Reveal>

                        {/* 4-Photo Asymmetric Mosaic (Real Wikimedia Commons + Curated Photos) */}
                        <div className="mt-10 grid gap-5 lg:grid-cols-12">
                            <div className="group relative overflow-hidden rounded-sm bg-[#0B172A] lg:col-span-4 lg:row-span-2">
                                <img
                                    src="/images/jmk/real-cable-bridge-2.jpg"
                                    alt="Jembatan, Jalan Layang dan Infrastruktur Vital"
                                    className="h-80 w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 lg:h-full lg:min-h-[540px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/95 via-[#0B172A]/35 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        Divisi 01 · Infrastruktur Sipil
                                    </p>
                                    <h3 className="mt-1.5 text-xl leading-snug font-bold">
                                        Jembatan, Jalan Layang &amp;
                                        Infrastruktur Vital
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                                        Rekayasa struktur bentang panjang dan
                                        jalan akses logistik berstandar
                                        nasional.
                                    </p>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-sm bg-[#0B172A] lg:col-span-8">
                                <img
                                    src="/images/jmk/real-glass-tower-2.jpg"
                                    alt="Fasad Kaca-Baja dan Bangunan Ramah Energi"
                                    className="h-64 w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 lg:h-[260px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/92 via-[#0B172A]/30 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        Divisi 02 · Gedung Komersial &amp;
                                        Perkantoran
                                    </p>
                                    <h3 className="mt-1.5 text-xl font-bold">
                                        Fasad Kaca-Baja &amp; Bangunan Ramah
                                        Energi
                                    </h3>
                                    <p className="mt-1.5 max-w-xl text-xs text-slate-300">
                                        Perancangan BIM 3D hingga serah terima
                                        kunci untuk gedung perkantoran Grade-A.
                                    </p>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-sm bg-[#0B172A] lg:col-span-4">
                                <img
                                    src="/images/jmk/real-crane-construction.jpg"
                                    alt="Fasilitas Pabrik dan Logistik Baja"
                                    className="h-60 w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 lg:h-[260px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/92 via-[#0B172A]/30 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        Divisi 03 · Industri &amp; Baja
                                    </p>
                                    <h3 className="mt-1.5 text-lg font-bold">
                                        Fasilitas Pabrik &amp; Struktur Beton
                                        Berat
                                    </h3>
                                </div>
                            </div>

                            <div className="group relative overflow-hidden rounded-sm bg-[#0B172A] lg:col-span-4">
                                <img
                                    src="/images/jmk/project-safety.jpg"
                                    alt="Pengawasan Proyek dan Zero Accident"
                                    className="h-60 w-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105 lg:h-[260px]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/92 via-[#0B172A]/30 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                                    <p className="font-mono text-[10px] font-bold tracking-widest text-[#FB923C] uppercase">
                                        Divisi 04 · EPC &amp; Keselamatan K3
                                    </p>
                                    <h3 className="mt-1.5 text-lg font-bold">
                                        Pengawasan Proyek &amp; Zero Accident
                                    </h3>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 4: 03 / Karir & Rekrutmen (Pola 1 — FigCraft Split Feature + 4 Interactive Tabs) */}
                <section id="karir" className="bg-[#F6F8FB] py-20 lg:py-24">
                    <div className={CONTAINER}>
                        <Reveal direction="up">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                        03 / Karir &amp; Rekrutmen JMK Group
                                    </p>
                                    <h2 className="font-editorial mt-2 text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                        Peluang Berkarir Bersama Tim Insinyur
                                        Kami
                                    </h2>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => openApplyModal()}
                                    className="group inline-flex w-fit items-center gap-2 rounded-sm bg-[#0B172A] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#F97316]"
                                >
                                    Kirim CV (PDF) ke HR
                                    <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </button>
                            </div>
                        </Reveal>

                        {/* Split Feature Banner (fixed desktop height so switching tabs never jumps) */}
                        <div className="mt-8 grid overflow-hidden rounded-sm bg-[#0B172A] text-white lg:h-[420px] lg:grid-cols-12">
                            <div className="flex flex-col justify-between p-8 lg:col-span-6 lg:p-11">
                                <div>
                                    <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#FB923C] uppercase">
                                        Posisi {activeRole.code} ·{' '}
                                        {activeRole.department}
                                    </p>
                                    <h3 className="font-editorial mt-3 text-2xl leading-snug font-medium sm:text-3xl">
                                        {activeRole.title}
                                    </h3>
                                    <p className="mt-4 text-sm leading-relaxed text-slate-300">
                                        {activeRole.description}
                                    </p>
                                </div>

                                <div>
                                    <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
                                        <div>
                                            <p className="font-mono text-sm font-bold text-[#FB923C] sm:text-base">
                                                {activeRole.experience}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-400">
                                                Pengalaman
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-mono text-sm font-bold text-[#FB923C] sm:text-base">
                                                {activeRole.credential}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-400">
                                                Kualifikasi Utama
                                            </p>
                                        </div>
                                        <div>
                                            <p className="font-mono text-sm font-bold text-[#FB923C] sm:text-base">
                                                {activeRole.type}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-400">
                                                Status Kerja
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                                        <span className="text-xs text-slate-400">
                                            Penempatan:{' '}
                                            <strong className="text-slate-200">
                                                {activeRole.location}
                                            </strong>
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openApplyModal(activeRole.title)
                                            }
                                            className="group inline-flex items-center gap-2 rounded-sm bg-[#F97316] px-5 py-2.5 text-xs font-bold text-[#0B172A] transition-colors hover:bg-[#EA580C] hover:text-white"
                                        >
                                            Lamar Posisi Ini
                                            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="relative min-h-[260px] lg:col-span-6">
                                <img
                                    src="/images/jmk/corporate-office.jpg"
                                    alt="Tim Engineering dan Manajemen JMK Group"
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>

                        {/* 4 Horizontal Role Tabs with Top Active Bar */}
                        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {ROLE_TABS.map((role, idx) => {
                                const active = idx === activeRoleIdx;
                                return (
                                    <button
                                        key={role.code}
                                        type="button"
                                        onClick={() => setActiveRoleIdx(idx)}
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
                                            {role.code}
                                            {active ? ' · AKTIF' : ''}
                                        </p>
                                        <p
                                            className={cn(
                                                'mt-1 text-xs leading-snug sm:text-sm',
                                                active
                                                    ? 'font-bold text-[#0B172A]'
                                                    : 'font-medium text-slate-600',
                                            )}
                                        >
                                            {role.shortTitle}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Section 5: 04 / Proyek Unggulan Terpilih (Bechtel 3 Tall Full-Bleed Portrait Cards + Real Photos) */}
                <section id="proyek" className="bg-white py-20 lg:py-24">
                    <div className={CONTAINER}>
                        <Reveal direction="up">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                        04 / Proyek Unggulan Terpilih
                                    </p>
                                    <h2 className="font-editorial mt-2 text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                        Rekam Jejak di Berbagai Sektor Strategis
                                    </h2>
                                </div>
                                <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                                    01 — 03 / 45+ PROYEK
                                </span>
                            </div>
                        </Reveal>

                        <div className="mt-10 grid gap-6 md:grid-cols-3">
                            {FEATURED_PROJECTS.map((project, idx) => (
                                <Reveal
                                    key={project.title}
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

                {/* Section 6: 05 / SDM & Budaya Keselamatan K3 (100% Full-Bleed Edge-to-Edge Band) */}
                <section
                    id="sdm"
                    className="relative isolate flex min-h-[480px] items-end overflow-hidden bg-[#0B172A] text-white lg:min-h-[560px]"
                >
                    <img
                        src="/images/jmk/people-blueprint.jpg"
                        alt="Tim insinyur JMK Group meninjau blueprint konstruksi"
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
                                05 / SDM &amp; Budaya Keselamatan K3
                            </p>
                            <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] font-medium tracking-[-0.02em]">
                                Digerakkan Kualitas SDM &amp; Budaya Zero
                                Accident.
                            </h2>
                        </div>
                        <div className="lg:col-span-6">
                            <p className="max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                                Insinyur bersertifikat SKA, manajer proyek
                                berpengalaman, dan tenaga ahli lapangan adalah
                                fondasi utama JMK Group. Kami berinvestasi pada
                                keselamatan kerja (SMK3) dan rekrutmen berbasis
                                kompetensi agar setiap proyek dikerjakan oleh
                                tim terbaik.
                            </p>
                            <a
                                href="#karir"
                                className="group mt-5 inline-flex items-center gap-2 text-xs font-bold tracking-wide text-[#FB923C] hover:text-white"
                            >
                                Bergabung dengan Tim Kami
                                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                            </a>
                        </div>
                    </div>
                </section>

                {/* Section 7: 06 / Snapshot Skala Bisnis (Skanska Royal Cobalt Band #17397E) */}
                <section className="bg-[#0F1E2E] py-16 text-white lg:py-20">
                    <div
                        className={cn(
                            CONTAINER,
                            'grid gap-10 lg:grid-cols-12 lg:items-center',
                        )}
                    >
                        <div className="lg:col-span-4">
                            <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#FDBA74] uppercase">
                                06 / Snapshot Skala Bisnis
                            </p>
                            <h2 className="font-editorial mt-2.5 text-2xl leading-snug font-medium sm:text-3xl">
                                Skala Operasional &amp; Komitmen Mutu JMK Group
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 gap-x-10 gap-y-8 lg:col-span-8">
                            <div>
                                <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                                    Rp 1.8 T
                                </p>
                                <p className="mt-1 text-xs text-slate-300">
                                    Akumulasi Nilai Proyek Konstruksi &amp; EPC
                                </p>
                            </div>
                            <div>
                                <p className="text-3xl font-bold tracking-tight text-[#FDBA74] tabular-nums sm:text-4xl">
                                    2.4 Jt
                                </p>
                                <p className="mt-1 text-xs text-slate-300">
                                    Jam Kerja Aman Tanpa Kecelakaan (Zero LTI)
                                </p>
                            </div>
                            <div>
                                <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                                    14 Provinsi
                                </p>
                                <p className="mt-1 text-xs text-slate-300">
                                    Cakupan Lokasi Proyek di Seluruh Indonesia
                                </p>
                            </div>
                            <div>
                                <p className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                                    94%
                                </p>
                                <p className="mt-1 text-xs text-slate-300">
                                    Tingkat Retensi Insinyur &amp; Staf Inti
                                    Tahunan
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 8: 07 / Jejak & Modernisasi Perusahaan (Bechtel 3-Column Legacy Timeline) */}
                <section className="bg-blueprint-grid bg-white py-20 lg:py-28">
                    <div
                        className={cn(
                            CONTAINER,
                            'grid gap-10 lg:grid-cols-12 lg:items-center',
                        )}
                    >
                        <div className="lg:col-span-4">
                            <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#EA580C] uppercase">
                                07 / Jejak &amp; Modernisasi Perusahaan
                            </p>
                            <h2 className="font-editorial mt-3 text-[clamp(2rem,3.2vw,2.75rem)] leading-[1.12] font-medium tracking-[-0.02em] text-[#0B172A]">
                                Membangun Reputasi, Menyambut Era Digital.
                            </h2>
                            <p className="mt-4 text-sm leading-relaxed text-slate-600">
                                Berawal dari kontraktor struktur sipil di 2014,
                                PT Jaya Mandiri Konstruksi terus bertumbuh
                                menjadi grup rekayasa modern yang menggabungkan
                                ketangguhan lapangan dengan digitalisasi
                                manajemen.
                            </p>
                            <button
                                type="button"
                                onClick={() => openApplyModal()}
                                className="group mt-7 inline-flex items-center gap-2 rounded-sm bg-[#0B172A] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#F97316]"
                            >
                                Bergabung Bersama JMK
                                <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </button>
                        </div>

                        <div className="flex flex-row justify-start gap-2 overflow-x-auto lg:col-span-2 lg:flex-col lg:items-center lg:gap-3">
                            {TIMELINE_ITEMS.map((item, idx) => {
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
                                    src="/images/jmk/legacy-timeline.jpg"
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

                {/* Section 9: Architectural Footer + Giant JMK GROUP Watermark (Pola 1) */}
                <footer className="overflow-hidden bg-[#0B172A] text-slate-300">
                    <div className={cn(CONTAINER, 'pt-16 pb-8')}>
                        <div className="grid gap-10 md:grid-cols-12">
                            <div className="md:col-span-4">
                                <p className="font-mono text-xs font-bold tracking-wider text-white uppercase">
                                    PT Jaya Mandiri Konstruksi
                                </p>
                                <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
                                    Menara Konstruksi JMK Lt. 12, Jl. TB
                                    Simatupang Kav. 88, Jakarta Selatan 12520.
                                </p>
                            </div>

                            <div className="md:col-span-3">
                                <p className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                    Perusahaan
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                                    <li>
                                        <a
                                            href="#tentang"
                                            className="hover:text-[#FB923C]"
                                        >
                                            Tentang JMK Group
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="#sdm"
                                            className="hover:text-[#FB923C]"
                                        >
                                            Budaya &amp; Nilai K3
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="#proyek"
                                            className="hover:text-[#FB923C]"
                                        >
                                            Portofolio Proyek
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            <div className="md:col-span-3">
                                <p className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                    Lini Bisnis
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                                    <li>
                                        <a
                                            href="#lini-bisnis"
                                            className="hover:text-[#FB923C]"
                                        >
                                            Infrastruktur Sipil
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="#lini-bisnis"
                                            className="hover:text-[#FB923C]"
                                        >
                                            Gedung Komersial
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="#lini-bisnis"
                                            className="hover:text-[#FB923C]"
                                        >
                                            Struktur Baja &amp; EPC
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            <div className="md:col-span-2">
                                <p className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                    Karir &amp; Kontak
                                </p>
                                <ul className="mt-3 space-y-2 text-xs text-slate-300">
                                    <li>
                                        <a
                                            href="#karir"
                                            className="hover:text-[#FB923C]"
                                        >
                                            Lowongan Terbuka
                                        </a>
                                    </li>
                                    <li>
                                        <button
                                            type="button"
                                            onClick={() => openApplyModal()}
                                            className="hover:text-[#FB923C]"
                                        >
                                            Panduan Kirim CV
                                        </button>
                                    </li>
                                    <li className="text-slate-400">
                                        {HR_EMAIL}
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div
                            aria-hidden="true"
                            className="mt-12 text-[clamp(3.2rem,11vw,9.5rem)] leading-none font-extrabold tracking-tight text-white/[0.05] select-none"
                        >
                            JMK GROUP
                        </div>

                        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
                            <p>
                                &copy; {new Date().getFullYear()} PT Jaya
                                Mandiri Konstruksi (JMK Group). Hak cipta
                                dilindungi.
                            </p>

                            <Link
                                href={auth.user ? dashboard() : login()}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-[#FB923C]"
                            >
                                {auth.user
                                    ? 'Buka Workspace HR →'
                                    : 'Staff / HR Login →'}
                            </Link>
                        </div>
                    </div>
                </footer>

                {/* Modal Panduan Lamar */}
                <Dialog open={applyModalOpen} onOpenChange={setApplyModalOpen}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <div className="mb-1 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#F97316]/30 bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-bold text-[#C2410C]">
                                <FileText className="size-3" />
                                Panduan Pengiriman Lamaran
                            </div>
                            <DialogTitle className="text-lg font-bold text-[#0B172A] dark:text-white">
                                Kirim CV (PDF) ke Tim HR JMK Group
                            </DialogTitle>
                            <DialogDescription className="text-xs leading-relaxed">
                                Anda dapat mengirim lamaran melalui Gmail web,
                                Outlook, atau aplikasi email pilihan Anda dengan
                                detail di bawah ini.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4 py-2">
                            <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    Alamat Email Resmi HR
                                </p>
                                <div className="mt-1.5 flex items-center justify-between gap-2">
                                    <code className="text-sm font-bold text-foreground">
                                        {HR_EMAIL}
                                    </code>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            handleCopy(HR_EMAIL, 'email')
                                        }
                                        className="h-8 gap-1.5 text-xs"
                                    >
                                        {copiedField === 'email' ? (
                                            <>
                                                <Check className="size-3.5 text-emerald-600" />
                                                Tersalin
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="size-3.5" />
                                                Salin Email
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="rounded-lg border border-border bg-muted/40 p-3.5">
                                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                    Format Subjek Email
                                </p>
                                <div className="mt-1.5 flex items-center justify-between gap-2">
                                    <p className="truncate text-xs font-semibold text-foreground">
                                        {emailSubject}
                                    </p>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            handleCopy(emailSubject, 'subject')
                                        }
                                        className="h-8 shrink-0 gap-1.5 text-xs"
                                    >
                                        {copiedField === 'subject' ? (
                                            <>
                                                <Check className="size-3.5 text-emerald-600" />
                                                Tersalin
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="size-3.5" />
                                                Salin Subjek
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/30">
                                <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                                    Persyaratan Berkas Lamaran
                                </p>
                                <ul className="mt-2 space-y-1.5 text-xs text-emerald-800 dark:text-emerald-200/90">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                                        CV dalam format{' '}
                                        <strong>PDF (maksimal 5 MB)</strong>,
                                        teks terbaca jelas.
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                                        Cantumkan nomor telepon/WhatsApp aktif
                                        &amp; pengalaman proyek utama.
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                                        Lampirkan sertifikat keahlian (SKA/K3)
                                        jika relevan dengan posisi.
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setApplyModalOpen(false)}
                            >
                                Tutup
                            </Button>
                            <Button
                                asChild
                                className="bg-[#F97316] font-bold text-[#0B172A] hover:bg-[#EA580C] hover:text-white"
                            >
                                <a href={mailtoHref}>
                                    <Mail className="size-4" />
                                    Buka Aplikasi Email
                                </a>
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
