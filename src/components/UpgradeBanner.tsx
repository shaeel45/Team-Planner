'use client';

import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { SpaceType } from '@/types/task';

interface UpgradeBannerProps {
  space: SpaceType;
  onDismiss?: () => void;
}

export function UpgradeBanner({ space, onDismiss }: UpgradeBannerProps) {
  return (
    <div className="relative flex flex-col justify-between gap-4 rounded-card border border-[#e6d8bd] bg-[#f7f0e2] p-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <span className="mt-px grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-clay text-paper">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold text-ink">Free plan limit reached</p>
          <p className="mt-0.5 max-w-xl text-[12px] leading-relaxed text-ink-soft">
            You are using all <strong className="font-semibold">5 tasks</strong> in the{' '}
            <span className="capitalize">{space}</span> space. Upgrade for unlimited tasks, custom
            workflows, and priority support.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 self-end sm:self-center">
        <button
          type="button"
          onClick={() => alert('Upgrade flow triggered! (Demo mode)')}
          className="whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-[12px] font-medium text-canvas transition-colors hover:bg-ink/85"
        >
          Upgrade plan
        </button>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss upgrade message"
            className="grid h-7 w-7 place-items-center rounded-full text-ink-faint transition-colors hover:bg-ink/[0.07] hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
