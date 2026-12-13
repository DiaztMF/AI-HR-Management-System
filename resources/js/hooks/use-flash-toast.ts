import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import type { FlashMessages } from '@/types';
import type { FlashToast } from '@/types/ui';

export function useFlashToast(): void {
    useEffect(() => {
        const removeSuccess = router.on('success', (event) => {
            const flash = event.detail.page.props.flash as
                | FlashMessages
                | undefined;

            if (flash?.success) {
                toast.success(flash.success);
            }

            if (flash?.error) {
                toast.error(flash.error);
            }
        });

        const removeFlash = router.on('flash', (event) => {
            const detailFlash = (event as CustomEvent).detail?.flash;
            const data = detailFlash?.toast as FlashToast | undefined;

            if (!data) {
                return;
            }

            toast[data.type](data.message);
        });

        return () => {
            removeSuccess();
            removeFlash();
        };
    }, []);
}
