// ─── Shift & Schedule Page ────────────────────────────────────────────────
// Time & attendance, clock in/out, shift roster, DTR.

import { useState } from 'react';
import { useShiftStore } from '../../../store/useShiftStore';
import { useAlertStore } from '../../../store/useAlertStore';
import { useEmployees, useClockInByPin, useClockOutByPin, useShifts, useRoster, useAddSchedule } from '../../../hooks/useApi';
import { SectionHeader, Button, Badge, Card, StatCard, TabBar, EmptyState, Modal, Select } from '../../../components/ui/index';
import { downloadCsv } from '../../../utils/exportCsv';
import { Clock, UserCheck, UserX, CalendarDays, Download, Plus } from 'lucide-react';
import { clsx } from 'clsx';

// DAYS used in roster tab
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SchedulePage = () => {
    const { getTodayShifts, getActiveShifts } = useShiftStore();
    const { success } = useAlertStore();
    const { data: employeesData } = useEmployees();
    const { data: shiftsData } = useShifts();
    const { data: rosterData } = useRoster();
    const addScheduleMut = useAddSchedule();
    const clockInMut = useClockInByPin();
    const clockOutMut = useClockOutByPin();
    const [tab, setTab] = useState('attendance');
    const [pin, setPin] = useState('');
    const [pinError, setPinError] = useState('');
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [schedForm, setSchedForm] = useState({ employeeId: '', dayOfWeek: 'Mon', startTime: '09:00', endTime: '17:00' });

    const rosterEntries = Array.isArray(rosterData) ? rosterData : [];

    const employees = (employeesData?.items ?? employeesData ?? []).map(e => ({
        id: e.employeeId, employeeId: e.employeeId,
        employeeCode: e.employeeCode,
        firstName: e.fullName?.split(' ')[0] ?? '',
        lastName: e.fullName?.split(' ').slice(1).join(' ') ?? '',
        fullName: e.fullName, role: e.roleName,
    }));

    const apiShifts = (shiftsData?.items ?? shiftsData ?? []).map(s => ({
        id: s.shiftId ?? s.id, employeeId: s.employeeId,
        employeeName: s.employeeName ?? s.fullName ?? '',
        role: s.roleName ?? '', clockIn: s.clockInTime ?? s.clockIn ?? null,
        clockOut: s.clockOutTime ?? s.clockOut ?? null,
        hoursWorked: s.hoursWorked ?? null,
        status: s.status ?? (s.clockOut ? 'completed' : 'active'),
    }));

    const todayShifts = apiShifts.length > 0 ? apiShifts : getTodayShifts();
    const activeShifts = todayShifts.filter(s => s.status === 'active');
    const completedToday = todayShifts.filter((s) => s.status === 'completed').length;

    // PIN map uses the 6-digit PINs seeded in DatabaseSeeder.cs.
    // Format: '<pin>': { employeeCode, employeeName, role, employeeId }
    const handlePinDial = async (d) => {
        const next = (pin + d).slice(-6);
        setPin(next);
        setPinError('');
        if (next.length === 6) {
            try {
                const shift = await clockInMut.mutateAsync({ pin: next });
                success('Clocked In', `Welcome, ${shift?.employeeName ?? 'Employee'}!`);
            } catch {
                try {
                    const shift = await clockOutMut.mutateAsync({ pin: next });
                    success('Clocked Out', `${shift?.employeeName ?? 'Employee'} — shift ended.`);
                } catch {
                    setPinError('Invalid PIN. Please try again.');
                    setTimeout(() => { setPin(''); setPinError(''); }, 1500);
                    return;
                }
            }
            setPin('');
        }
    };

    const exportDtr = () => {
        downloadCsv(
            `dtr-${new Date().toISOString().slice(0, 10)}.csv`,
            ['Employee', 'Clock In', 'Clock Out', 'Hours', 'Status'],
            todayShifts.map((s) => [
                s.employeeName,
                s.clockIn ?? '',
                s.clockOut ?? '',
                s.hoursWorked ?? '',
                s.status,
            ]),
        );
        success('Export', 'DTR CSV downloaded.');
    };

    const saveSchedule = async () => {
        if (!schedForm.employeeId) return;
        await addScheduleMut.mutateAsync({
            employeeId: Number(schedForm.employeeId),
            dayOfWeek: schedForm.dayOfWeek,
            startTime: schedForm.startTime,
            endTime: schedForm.endTime,
        });
        setShowScheduleModal(false);
    };

    return (
        <div className="space-y-5 page-enter">
            <SectionHeader
                title="Shift & Schedule"
                subtitle="Track attendance, manage roster, generate DTR"
                actions={
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" leftIcon={<Download size={14} />} onClick={exportDtr}>Export DTR</Button>
                        {tab === 'roster' && <Button variant="brand" size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowScheduleModal(true)}>Add Schedule</Button>}
                    </div>
                }
            />

            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <StatCard label="Active Now" value={activeShifts.length} icon={<UserCheck size={20} />} color="success" />
                <StatCard label="Completed Today" value={completedToday} icon={<Clock size={20} />} color="primary" />
                <StatCard label="Total Staff" value={employees.length} icon={<UserCheck size={20} />} color="info" />
                <StatCard label="Absent Today" value={todayShifts.filter(s => s.status === 'absent').length} icon={<UserX size={20} />} color="error" />
            </div>

            <TabBar
                active={tab}
                onChange={setTab}
                tabs={[
                    { id: 'attendance', label: 'Today\'s Attendance', icon: Clock },
                    { id: 'clockin', label: 'PIN Clock-In', icon: UserCheck },
                    { id: 'roster', label: 'Weekly Roster', icon: CalendarDays },
                ]}
            />

            {/* Attendance Tab */}
            {tab === 'attendance' && (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Role</th>
                                <th>Clock In</th>
                                <th>Clock Out</th>
                                <th>Hours</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {todayShifts.map((sh) => (
                                <tr key={sh.id}>
                                    <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>{sh.employeeName}</td>
                                    <td><Badge variant="default" size="xs">{sh.role}</Badge></td>
                                    <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>{sh.clockIn ?? '—'}</td>
                                    <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>{sh.clockOut ?? '—'}</td>
                                    <td className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                                        {sh.hoursWorked ? `${sh.hoursWorked.toFixed(2)}h` : sh.status === 'active' ? '⏳' : '—'}
                                    </td>
                                    <td>
                                        <Badge
                                            variant={sh.status === 'active' ? 'success' : sh.status === 'completed' ? 'info' : 'danger'}
                                            size="xs"
                                        >
                                            {sh.status}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                            {todayShifts.length === 0 && (
                                <tr><td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>No shifts logged today.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* PIN Clock-In */}
            {tab === 'clockin' && (
                <div className="flex flex-col items-center max-w-xs mx-auto">
                    <Card className="w-full text-center">
                        <p className="text-sm font-bold mb-4" style={{ color: 'var(--text-secondary)' }}>Employee PIN Clock In/Out</p>
                        {/* PIN display */}
                        <div className="flex gap-3 justify-center mb-6">
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="w-10 h-10 rounded-xl border-2 flex items-center justify-center text-lg font-black"
                                    style={{ borderColor: pin.length > i ? 'var(--color-primary)' : 'var(--surface-border)', color: 'var(--text-primary)' }}>
                                    {pin.length > i ? '●' : ''}
                                </div>
                            ))}
                        </div>
                        {pinError && <p className="text-xs text-red-400 mb-3">{pinError}</p>}
                        {/* Numpad */}
                        <div className="grid grid-cols-3 gap-2">
                            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((d) => (
                                <button
                                    key={d}
                                    onClick={() => d === '⌫' ? setPin(pin.slice(0, -1)) : d && handlePinDial(d)}
                                    className={clsx('h-14 rounded-xl text-lg font-bold transition-all', d ? 'hover:opacity-80' : 'opacity-0')}
                                    style={{ background: d ? 'var(--surface-raised)' : 'transparent', color: 'var(--text-primary)' }}
                                    disabled={!d && d !== '0'}
                                >
                                    {d}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
                            Demo PINs: 550101 · 550202 · 550303 · 550404 · 550505
                        </p>
                    </Card>
                </div>
            )}

            {/* Roster Tab */}
            {tab === 'roster' && (
                <div className="table-container overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                {DAYS.map((d) => <th key={d} className="text-center">{d}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {employees.map((emp) => (
                                <tr key={emp.id}>
                                    <td className="font-semibold whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
                                        {emp.fullName || `${emp.firstName} ${emp.lastName}`}
                                    </td>
                                    {DAYS.map((day) => {
                                        const sched = rosterEntries.find((r) => r.employeeId === emp.employeeId && r.dayOfWeek === day);
                                        return (
                                            <td key={day} className="text-center">
                                                {sched ? (
                                                    <span className="text-xs font-mono px-2 py-1 rounded-lg" style={{ background: 'var(--color-primary)20', color: 'var(--color-primary)' }}>
                                                        {sched.startTime}–{sched.endTime}
                                                    </span>
                                                ) : (
                                                    <span className="text-xs" style={{ color: 'var(--text-disabled)' }}>—</span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showScheduleModal && (
                <Modal isOpen onClose={() => setShowScheduleModal(false)} title="Add Schedule" size="sm">
                    <div className="p-5 space-y-4">
                        <Select label="Employee" value={schedForm.employeeId} onChange={(e) => setSchedForm((f) => ({ ...f, employeeId: e.target.value }))}>
                            <option value="">Select employee</option>
                            {employees.map((e) => (
                                <option key={e.employeeId} value={e.employeeId}>{e.fullName}</option>
                            ))}
                        </Select>
                        <Select label="Day" value={schedForm.dayOfWeek} onChange={(e) => setSchedForm((f) => ({ ...f, dayOfWeek: e.target.value }))}>
                            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                        </Select>
                        <div className="grid grid-cols-2 gap-3">
                            <input className="input-base" type="time" value={schedForm.startTime} onChange={(e) => setSchedForm((f) => ({ ...f, startTime: e.target.value }))} />
                            <input className="input-base" type="time" value={schedForm.endTime} onChange={(e) => setSchedForm((f) => ({ ...f, endTime: e.target.value }))} />
                        </div>
                        <Button variant="brand" className="w-full" disabled={addScheduleMut.isPending} onClick={saveSchedule}>
                            {addScheduleMut.isPending ? 'Saving…' : 'Save Schedule'}
                        </Button>
                    </div>
                </Modal>
            )}
        </div>
    );
};
