import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FilterActionsProps {
    onReset: () => void;
    hasActiveFilters: boolean;
    showSubmit?: boolean;
}

export function FilterActions({
    onReset,
    hasActiveFilters,
    showSubmit = true,
}: FilterActionsProps) {
    return (
        <div className="flex items-center gap-2">
            {showSubmit && (
                <Button
                    type="submit"
                    variant="secondary"
                    className="flex-1 gap-1.5"
                >
                    <SlidersHorizontal className="size-3.5" />
                    Filter
                </Button>
            )}
            <Button
                type="button"
                variant="outline"
                onClick={onReset}
                disabled={!hasActiveFilters}
                title={
                    hasActiveFilters
                        ? 'Reset semua filter aktif'
                        : 'Tidak ada filter aktif'
                }
                className={showSubmit ? 'gap-1.5' : 'w-full gap-1.5'}
            >
                <RotateCcw className="size-3.5" />
                Reset
            </Button>
        </div>
    );
}
