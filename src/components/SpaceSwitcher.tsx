'use client';

import React from 'react';
import { User, Users } from 'lucide-react';
import { SpaceType } from '@/types/task';

interface SpaceSwitcherProps {
  activeSpace: SpaceType;
  onSwitch: (space: SpaceType) => void;
  disabled?: boolean;
}

const SPACES: { value: SpaceType; label: string; icon: React.ReactNode }[] = [
  { value: 'personal', label: 'Personal', icon: <User className="h-3.5 w-3.5" /> },
  { value: 'team', label: 'Team', icon: <Users className="h-3.5 w-3.5" /> },
];

export function SpaceSwitcher({ activeSpace, onSwitch, disabled }: SpaceSwitcherProps) {
  return (
    <div
      role="tablist"
      aria-label="Workspace"
      className="inline-flex items-center gap-0.5 rounded-full border border-line bg-ink/[0.04] p-[3px]"
    >
      {SPACES.map((space) => {
        const isActive = activeSpace === space.value;
        return (
          <button
            key={space.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => onSwitch(space.value)}
            className={[
              'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium transition-all duration-150',
              isActive
                ? 'bg-paper text-ink shadow-[0_1px_2px_rgba(27,26,21,0.12)]'
                : 'text-ink-faint hover:text-ink',
              'disabled:cursor-not-allowed disabled:opacity-50',
            ].join(' ')}
          >
            {space.icon}
            <span>{space.label}</span>
          </button>
        );
      })}
    </div>
  );
}
