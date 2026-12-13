import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 shrink-0 items-center justify-center">
                <AppLogoIcon className="size-7 text-white" />
            </div>
            <div className="ml-1.5 grid flex-1 text-left leading-tight">
                <span className="truncate text-sm font-bold tracking-wider text-white">
                    JMK GROUP
                </span>
                <span className="truncate text-[10px] font-medium tracking-widest text-slate-300 uppercase">
                    AI-HR Portal
                </span>
            </div>
        </>
    );
}
