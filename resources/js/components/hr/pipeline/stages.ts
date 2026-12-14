import {
    closestCorners,
    defaultDropAnimationSideEffects,
    pointerWithin,
} from '@dnd-kit/core';
import type { CollisionDetection, DropAnimation } from '@dnd-kit/core';
import type { ApplicationStage } from '@/types';

export const PIPELINE_STAGES: Array<{
    key: ApplicationStage;
    label: string;
    accent: string;
}> = [
    { key: 'applied', label: 'Melamar', accent: 'bg-slate-400' },
    { key: 'screening', label: 'Screening', accent: 'bg-sky-500' },
    { key: 'interview', label: 'Wawancara', accent: 'bg-amber-500' },
    { key: 'offering', label: 'Penawaran', accent: 'bg-violet-500' },
    { key: 'hired', label: 'Diterima', accent: 'bg-emerald-500' },
    { key: 'rejected', label: 'Ditolak', accent: 'bg-rose-500' },
];

export const kanbanDropAnimation: DropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
        styles: {
            active: {
                opacity: '0.4',
            },
        },
    }),
};

export const kanbanCollisionDetection: CollisionDetection = (args) => {
    const pointerCollisions = pointerWithin(args);
    if (pointerCollisions.length > 0) {
        return pointerCollisions;
    }
    return closestCorners(args);
};
