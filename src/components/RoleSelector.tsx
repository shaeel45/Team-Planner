'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Eye, ShieldCheck, UserCheck } from 'lucide-react';
import { TeamRole } from '@/types/task';

interface RoleSelectorProps {
  role: TeamRole;
  onChange: (role: TeamRole) => void;
}

const ROLES: { value: TeamRole; description: string; icon: React.ReactNode }[] = [
  {
    value: 'Owner',
    description: 'Full access: add, edit, move, and delete.',
    icon: <ShieldCheck className="h-3.5 w-3.5 text-olive" />,
  },
  {
    value: 'Member',
    description: 'Can add, edit, and move tasks, but not delete them.',
    icon: <UserCheck className="h-3.5 w-3.5 text-ink-soft" />,
  },
  {
    value: 'Guest',
    description: 'Read-only access to the board.',
    icon: <Eye className="h-3.5 w-3.5 text-clay" />,
  },
];

export function RoleSelector({ role, onChange }: RoleSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const active = ROLES.find((item) => item.value === role) ?? ROLES[0];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const selectRole = (nextRole: TeamRole) => {
    onChange(nextRole);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Viewing as ${active.value}. ${active.description}`}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setIsOpen(true);
          }
        }}
        className="inline-flex h-8 items-center gap-2 rounded-full border border-line-strong/80 bg-paper px-2.5 text-[12px] font-semibold text-ink shadow-[0_1px_2px_rgba(27,26,21,0.04)] transition hover:border-line-strong hover:bg-white"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-olive-soft">
          {active.icon}
        </span>
        <span>{active.value}</span>
        <ChevronDown
          aria-hidden
          className={`h-3.5 w-3.5 text-ink-faint transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Team role"
          className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-card border border-line-strong bg-paper p-1.5 shadow-[0_14px_35px_rgba(27,26,21,0.14)]"
        >
          {ROLES.map((item) => {
            const isActive = item.value === role;

            return (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => selectRole(item.value)}
                className={`group flex w-full items-start gap-3 rounded-[9px] px-2.5 py-2.5 text-left transition ${
                  isActive ? 'bg-olive-soft/70' : 'hover:bg-canvas'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    isActive ? 'bg-paper shadow-sm' : 'bg-canvas'
                  }`}
                >
                  {item.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                    {item.value}
                    {isActive && <Check aria-hidden className="ml-auto h-3.5 w-3.5 text-olive" />}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] leading-4 text-ink-soft">
                    {item.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
