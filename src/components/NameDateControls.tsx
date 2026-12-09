'use client';

import type { HeaderSlot } from '@/lib/grid';

const SLOT_OPTIONS: { id: HeaderSlot; label: string }[] = [
  { id: 'top-left', label: 'Top · Left' },
  { id: 'top-right', label: 'Top · Right' },
  { id: 'bottom-left', label: 'Bottom · Left' },
  { id: 'bottom-right', label: 'Bottom · Right' },
];

export function oppositeHorizontalSlot(slot: HeaderSlot): HeaderSlot {
  switch (slot) {
    case 'top-left':
      return 'top-right';
    case 'top-right':
      return 'top-left';
    case 'bottom-left':
      return 'bottom-right';
    case 'bottom-right':
      return 'bottom-left';
  }
}

export interface NameDateState {
  showName: boolean;
  showDate: boolean;
  namePos: HeaderSlot;
  datePos: HeaderSlot;
  nameValue: string;
  dateValue: string;
}

interface NameDateControlsProps extends NameDateState {
  onChange: (next: NameDateState) => void;
  compact?: boolean;
}

export function NameDateControls({
  showName,
  showDate,
  namePos,
  datePos,
  nameValue,
  dateValue,
  onChange,
  compact = false,
}: NameDateControlsProps) {
  const toggleName = (checked: boolean) => {
    let nextNamePos = namePos;
    if (checked && showDate && nextNamePos === datePos) {
      nextNamePos = oppositeHorizontalSlot(datePos);
    }
    onChange({ showName: checked, showDate, namePos: nextNamePos, datePos, nameValue, dateValue });
  };

  const toggleDate = (checked: boolean) => {
    let nextDatePos = datePos;
    if (checked && showName && nextDatePos === namePos) {
      nextDatePos = oppositeHorizontalSlot(namePos);
    }
    onChange({ showName, showDate: checked, namePos, datePos: nextDatePos, nameValue, dateValue });
  };

  const changeNamePos = (next: HeaderSlot) => {
    if (showDate && next === datePos) {
      onChange({ showName, showDate, namePos: next, datePos: namePos, nameValue, dateValue });
      return;
    }
    onChange({ showName, showDate, namePos: next, datePos, nameValue, dateValue });
  };

  const changeDatePos = (next: HeaderSlot) => {
    if (showName && next === namePos) {
      onChange({ showName, showDate, namePos: datePos, datePos: next, nameValue, dateValue });
      return;
    }
    onChange({ showName, showDate, namePos, datePos: next, nameValue, dateValue });
  };

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-slate-700">
            <input
              type="checkbox"
              checked={showName}
              onChange={(e) => toggleName(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <span>Name line</span>
          </label>
          {showName ? (
            <select
              aria-label="Name position"
              value={namePos}
              onChange={(e) => changeNamePos(e.target.value as HeaderSlot)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[12px] font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              {SLOT_OPTIONS.map((opt) => {
                const takenByDate = showDate && opt.id === datePos;
                return (
                  <option key={opt.id} value={opt.id} disabled={takenByDate}>
                    {takenByDate ? `${opt.label} (Date)` : opt.label}
                  </option>
                );
              })}
            </select>
          ) : null}
        </div>
        {showName ? (
          <input
            type="text"
            maxLength={40}
            value={nameValue}
            onChange={(e) => onChange({ showName, showDate, namePos, datePos, nameValue: e.target.value, dateValue })}
            placeholder="Optional: pre-fill Name on line (leave blank for handwriting)"
            aria-label="Pre-fill Name text"
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        ) : null}
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-slate-700">
            <input
              type="checkbox"
              checked={showDate}
              onChange={(e) => toggleDate(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <span>Date line</span>
          </label>
          {showDate ? (
            <select
              aria-label="Date position"
              value={datePos}
              onChange={(e) => changeDatePos(e.target.value as HeaderSlot)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[12px] font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              {SLOT_OPTIONS.map((opt) => {
                const takenByName = showName && opt.id === namePos;
                return (
                  <option key={opt.id} value={opt.id} disabled={takenByName}>
                    {takenByName ? `${opt.label} (Name)` : opt.label}
                  </option>
                );
              })}
            </select>
          ) : null}
        </div>
        {showDate ? (
          <input
            type="text"
            maxLength={32}
            value={dateValue}
            onChange={(e) => onChange({ showName, showDate, namePos, datePos, nameValue, dateValue: e.target.value })}
            placeholder="Optional: pre-fill Date on line (e.g. Dec 9, 2026)"
            aria-label="Pre-fill Date text"
            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        ) : null}
      </div>
    </div>
  );
}
