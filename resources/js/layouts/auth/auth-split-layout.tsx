import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-dvh flex-col">
            {/* 3px Bright Architectural Orange Top Bar */}
            <div className="fixed inset-x-0 top-0 z-50 h-[3px] bg-[#F97316]" />

            <div className="relative grid flex-1 flex-col items-center justify-center lg:max-w-none lg:grid-cols-2">
                {/* Left Editorial Brand Panel (50% Desktop — Vivid Photo like FigCraft Draft A2) */}
                <div className="relative hidden h-full flex-col justify-between overflow-hidden bg-[#0B172A] p-12 text-white lg:flex">
                    <img
                        src="/images/jmk/login-crane.webp"
                        alt="Tower crane konstruksi JMK Group"
                        className="jmk-ken-burns absolute inset-0 h-full w-full object-cover object-center opacity-100"
                    />
                    {/* Light gradient only at top & bottom so the crane and sunset sky stay crystal clear */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[#0B172A]/45 via-transparent to-[#0B172A]/85" />

                    <Link
                        href={home()}
                        className="relative z-20 inline-flex w-fit items-center focus:outline-none"
                        aria-label="Kembali ke Beranda JMK Group"
                    >
                        <img
                            src="/images/jmk/jmk-logo-on-dark.svg"
                            alt="JMK Group — PT Jaya Mandiri Konstruksi"
                            className="h-10 w-auto"
                        />
                    </Link>

                    <div className="jmk-fade-up relative z-20 max-w-lg border-l-[3px] border-[#F97316] pl-5">
                        <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-[#FB923C] uppercase">
                            PT Jaya Mandiri Konstruksi · AI-HR System
                        </p>
                        <p className="mt-2.5 text-2xl leading-snug font-bold tracking-tight text-white">
                            &ldquo;Tim luar biasa membangun proyek yang
                            menginspirasi — kelola rekrutmen dan SDM dengan
                            presisi.&rdquo;
                        </p>
                    </div>
                </div>

                {/* Right Login Form Panel (50% Desktop — Exact FigCraft Draft A2) */}
                <div className="flex min-h-dvh w-full flex-col justify-between bg-[#F8FAFC] px-6 py-9 sm:px-10 lg:p-12 dark:bg-[#09131D]">
                    <div className="flex items-center justify-end">
                        <Link
                            href={home()}
                            className="group inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-[#0B172A] dark:text-slate-300 dark:hover:text-white"
                        >
                            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
                            Kembali ke Beranda JMK
                        </Link>
                    </div>

                    <div className="jmk-fade-up mx-auto my-auto w-full max-w-[430px] py-8">
                        <div className="flex flex-col justify-center space-y-6 rounded-xl border border-slate-200/90 bg-white p-8 shadow-xs sm:p-9 dark:border-border/80 dark:bg-card">
                            <Link
                                href={home()}
                                className="flex items-center justify-start lg:hidden"
                            >
                                <img
                                    src="/images/jmk/jmk-logo-on-light.svg"
                                    alt="JMK Group"
                                    className="h-9 w-auto dark:hidden"
                                />
                                <img
                                    src="/images/jmk/jmk-logo-on-dark.svg"
                                    alt="JMK Group"
                                    className="hidden h-9 w-auto dark:block"
                                />
                            </Link>

                            <div className="flex flex-col items-start gap-1.5 text-left">
                                <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#EA580C] uppercase dark:text-[#FB923C]">
                                    Portal HR Internal
                                </span>
                                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                    {title}
                                </h1>
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {description}
                                </p>
                            </div>

                            {children}

                            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500 dark:border-border dark:bg-muted/40 dark:text-muted-foreground">
                                Akses khusus internal JMK Group. Registrasi
                                publik dinonaktifkan — hubungi Administrator HR
                                untuk pembuatan akun baru.
                            </div>
                        </div>
                    </div>

                    <p className="text-center text-xs text-slate-400 lg:text-right">
                        &copy; {new Date().getFullYear()} PT Jaya Mandiri
                        Konstruksi
                    </p>
                </div>
            </div>
        </div>
    );
}
