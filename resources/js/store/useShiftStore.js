// ─── Shift & Schedule Store ───────────────────────────────────────────────
// Time & attendance, clock in/out, shift roster, DTR generation.

import { create } from 'zustand';

const MOCK_SHIFTS = [
  { id: 'shift-001', employeeId: 'emp-002', employeeName: 'Marco Dela Cruz', date: '2026-04-10', clockIn: '07:58', clockOut: '16:02', hoursWorked: 8.07, breakMinutes: 30, status: 'completed', role: 'Manager', notes: '' },
  { id: 'shift-002', employeeId: 'emp-003', employeeName: 'Sofia Tan',        date: '2026-04-10', clockIn: '08:02', clockOut: null,    hoursWorked: null, breakMinutes: 0,  status: 'active',    role: 'Barista', notes: '' },
  { id: 'shift-003', employeeId: 'emp-004', employeeName: 'Carlo Reyes',      date: '2026-04-10', clockIn: '12:00', clockOut: null,    hoursWorked: null, breakMinutes: 0,  status: 'active',    role: 'Barista', notes: '' },
  { id: 'shift-004', employeeId: 'emp-005', employeeName: 'Anna Lim',         date: '2026-04-10', clockIn: null,    clockOut: null,    hoursWorked: null, breakMinutes: 0,  status: 'absent',    role: 'Kitchen', notes: 'Leave filed' },
  { id: 'shift-005', employeeId: 'emp-002', employeeName: 'Marco Dela Cruz', date: '2026-04-09', clockIn: '08:01', clockOut: '16:00', hoursWorked: 7.98, breakMinutes: 30, status: 'completed', role: 'Manager', notes: '' },
];

const MOCK_ROSTER = [
  { id: 'sched-001', employeeId: 'emp-002', employeeName: 'Marco Dela Cruz', dayOfWeek: 'Mon', startTime: '08:00', endTime: '16:00' },
  { id: 'sched-002', employeeId: 'emp-002', employeeName: 'Marco Dela Cruz', dayOfWeek: 'Tue', startTime: '08:00', endTime: '16:00' },
  { id: 'sched-003', employeeId: 'emp-003', employeeName: 'Sofia Tan',        dayOfWeek: 'Mon', startTime: '08:00', endTime: '16:00' },
  { id: 'sched-004', employeeId: 'emp-004', employeeName: 'Carlo Reyes',      dayOfWeek: 'Mon', startTime: '12:00', endTime: '20:00' },
];

export const useShiftStore = create((set, get) => ({
  shifts: MOCK_SHIFTS,
  roster: MOCK_ROSTER,
  activePin: null,  // For PIN-based clock in

  // ── Actions ──────────────────────────────────────────────────────────────
  clockIn: (employeeId, employeeName, role) => {
    const now = new Date();
    const entry = {
      id: `shift-${Date.now()}`,
      employeeId,
      employeeName,
      date: now.toISOString().split('T')[0],
      clockIn: now.toTimeString().slice(0, 5),
      clockOut: null,
      hoursWorked: null,
      breakMinutes: 0,
      status: 'active',
      role,
      notes: '',
    };
    set((s) => ({ shifts: [entry, ...s.shifts] }));
    return entry;
  },

  clockOut: (shiftId) => {
    const now = new Date();
    const timeStr = now.toTimeString().slice(0, 5);
    set((s) => ({
      shifts: s.shifts.map((sh) => {
        if (sh.id !== shiftId) return sh;
        const [inH, inM] = sh.clockIn.split(':').map(Number);
        const [outH, outM] = timeStr.split(':').map(Number);
        const hours = ((outH * 60 + outM) - (inH * 60 + inM)) / 60;
        return { ...sh, clockOut: timeStr, hoursWorked: Math.round(hours * 100) / 100, status: 'completed' };
      }),
    }));
  },

  getTodayShifts: () => {
    const today = new Date().toISOString().split('T')[0];
    return get().shifts.filter((s) => s.date === today);
  },

  getActiveShifts: () => get().shifts.filter((s) => s.status === 'active'),

  addSchedule: (entry) => {
    const item = { ...entry, id: `sched-${Date.now()}` };
    set((s) => ({ roster: [...s.roster, item] }));
  },

  removeSchedule: (id) => {
    set((s) => ({ roster: s.roster.filter((r) => r.id !== id) }));
  },
}));
