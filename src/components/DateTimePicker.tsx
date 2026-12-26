import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

interface DatePickerFieldProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseYMD(str: string): Date {
  const parts = (str || '').split('-').map(Number);
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date();
}

function formatDisplayDate(ymd: string): string {
  if (!ymd) return 'Select date';
  const d = parseYMD(ymd);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function getNextWeekday(targetDay: number): string {
  const now = new Date();
  const diff = (targetDay - now.getDay() + 7) % 7;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
  return toYMD(d);
}

export function DatePickerField({ value, onChange, label = 'Date' }: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseYMD(value);
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = parseYMD(value);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayStr = toYMD(new Date());

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const quickDays = [
    { label: 'Today', get: () => toYMD(new Date()) },
    { label: 'Tomorrow', get: () => { const d = new Date(); d.setDate(d.getDate() + 1); return toYMD(d); } },
    { label: 'Wed', get: () => getNextWeekday(3) },
    { label: 'Fri', get: () => getNextWeekday(5) },
    { label: 'Sat', get: () => getNextWeekday(6) },
    { label: 'Sun', get: () => getNextWeekday(0) },
  ];

  return (
    <div ref={containerRef} className="relative space-y-1 text-left">
      {label && (
        <label className="text-[11px] font-mono uppercase font-bold text-zinc-400 block">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full p-2.5 bg-[#090A0F] border rounded-xl text-white text-xs font-mono flex items-center justify-between gap-2 cursor-pointer transition-colors ${
          open ? 'border-amber-500 ring-1 ring-amber-500/30' : 'border-[#1E202B] hover:border-amber-500/40'
        }`}
      >
        <span className="font-bold truncate">{formatDisplayDate(value)}</span>
        <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 z-[70] w-72 bg-[#12131A] border border-[#2A2D3D] rounded-2xl p-3.5 shadow-2xl space-y-3">
          {/* Quick any-day shortcuts */}
          <div className="flex items-center gap-1 flex-wrap">
            {quickDays.map((q) => {
              const target = q.get();
              const active = value === target;
              return (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => {
                    onChange(target);
                    setOpen(false);
                  }}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-black border-amber-500'
                      : 'bg-[#090A0F] text-zinc-300 hover:text-amber-400 border-[#1E202B]'
                  }`}
                >
                  {q.label}
                </button>
              );
            })}
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between pt-1 border-t border-[#1E202B]">
            <button
              type="button"
              onClick={prevMonth}
              className="p-1.5 rounded-lg hover:bg-[#1A1C26] text-zinc-400 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-white">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="p-1.5 rounded-lg hover:bg-[#1A1C26] text-zinc-400 hover:text-white cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map(d => (
              <div key={d} className="text-[10px] font-mono font-bold text-zinc-500 py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const cellStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = value === cellStr;
              const isToday = todayStr === cellStr;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => {
                    onChange(cellStr);
                    setOpen(false);
                  }}
                  className={`h-8 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                      : isToday
                        ? 'bg-amber-500/15 text-amber-400 border border-amber-500/40'
                        : 'text-zinc-300 hover:bg-[#1A1C26] hover:text-white'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

interface TimePickerFieldProps {
  value: string; // e.g. "09:00 AM"
  onChange: (value: string) => void;
  label?: string;
}

function parseTimeString(str: string): { hour: number; minute: number; period: 'AM' | 'PM' } {
  const match = (str || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match) {
    let h = parseInt(match[1], 10);
    let m = parseInt(match[2], 10);
    const p = match[3].toUpperCase() === 'PM' ? 'PM' : 'AM';
    if (h < 1 || h > 12) h = 9;
    if (m < 0 || m > 59) m = 0;
    return { hour: h, minute: m, period: p };
  }
  return { hour: 9, minute: 0, period: 'AM' };
}

function formatTimeString(hour: number, minute: number, period: 'AM' | 'PM'): string {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
}

export function TimePickerField({ value, onChange, label = 'Time' }: TimePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const parsed = parseTimeString(value);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const hours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  return (
    <div ref={containerRef} className="relative space-y-1 text-left">
      {label && (
        <label className="text-[11px] font-mono uppercase font-bold text-zinc-400 block">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className={`w-full p-2.5 bg-[#090A0F] border rounded-xl text-white text-xs font-mono flex items-center justify-between gap-2 cursor-pointer transition-colors ${
          open ? 'border-amber-500 ring-1 ring-amber-500/30' : 'border-[#1E202B] hover:border-amber-500/40'
        }`}
      >
        <span className="font-bold truncate">{value || 'Select time'}</span>
        <Clock className="w-4 h-4 text-amber-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute right-0 sm:left-0 top-full mt-2 z-[70] w-72 bg-[#12131A] border border-[#2A2D3D] rounded-2xl p-3.5 shadow-2xl space-y-3">
          {/* Live Clock Readout + AM/PM Switch */}
          <div className="flex items-center justify-between bg-[#090A0F] p-2.5 rounded-xl border border-[#1E202B]">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span className="text-base font-mono font-black text-white tracking-wider">
                {formatTimeString(parsed.hour, parsed.minute, parsed.period)}
              </span>
            </div>
            <div className="flex items-center bg-[#12131A] p-0.5 rounded-lg border border-[#1E202B]">
              {(['AM', 'PM'] as const).map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChange(formatTimeString(parsed.hour, parsed.minute, p))}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold cursor-pointer transition-colors ${
                    parsed.period === p ? 'bg-amber-500 text-black' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Hour Grid */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold">Hour</span>
            <div className="grid grid-cols-6 gap-1">
              {hours.map(h => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onChange(formatTimeString(h, parsed.minute, parsed.period))}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                    parsed.hour === h
                      ? 'bg-amber-500 text-black'
                      : 'bg-[#090A0F] text-zinc-300 hover:bg-[#1A1C26] hover:text-white border border-[#1E202B]'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          {/* Minute Grid */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold">Minute</span>
            <div className="grid grid-cols-6 gap-1">
              {minutes.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChange(formatTimeString(parsed.hour, m, parsed.period))}
                  className={`py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors ${
                    parsed.minute === m
                      ? 'bg-amber-500 text-black'
                      : 'bg-[#090A0F] text-zinc-300 hover:bg-[#1A1C26] hover:text-white border border-[#1E202B]'
                  }`}
                >
                  {String(m).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>

          {/* Done button */}
          <div className="flex justify-end pt-1 border-t border-[#1E202B]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-lg cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
