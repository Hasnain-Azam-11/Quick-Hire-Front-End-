import { useState } from 'react';
import { CheckCircle2, Plus, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/Button';
import { StatusPill } from '../../components/StatusPill';
import ModalDialog from '../../components/ModalDialog';
import { ADMIN_ROLE_LABELS, usePlatform } from '../../context/PlatformContext';
import { formatDate } from '../../constants/hiring';

// Super Admin: Create & Manage Dispatcher and Finance Admin Staff Accounts (FR-12, BR-10)
export default function AdminStaff() {
  const { staffAccounts, createStaffAccount, toggleStaffStatus } = usePlatform();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: 'admin123',
    role: 'dispatcher',
  });
  const [toast, setToast] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.username.trim()) return;
    createStaffAccount(form);
    setToast(`Created ${ADMIN_ROLE_LABELS[form.role]} account (@${form.username.trim().toLowerCase()})!`);
    setTimeout(() => setToast(''), 3200);
    setForm({ name: '', username: '', email: '', password: 'admin123', role: 'dispatcher' });
    setOpen(false);
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">Super Admin · Django Groups (BR-10)</span>
          <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Staff Account Management</h1>
          <p className="text-sm text-gray-600 mt-1">
            Create Dispatcher and Finance Admin accounts with strictly segregated access permissions.
          </p>
        </div>
        <Button variant="primary" className="text-xs py-3 px-5 font-bold gap-2" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4" />
          Create Staff Account
        </Button>
      </div>

      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {toast}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
              <th className="px-5 py-3.5 font-semibold">Staff Member</th>
              <th className="px-5 py-3.5 font-semibold">Username</th>
              <th className="px-5 py-3.5 font-semibold">Django Group</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold">Created</th>
              <th className="px-5 py-3.5 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {staffAccounts.map((s) => (
              <tr key={s.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD]">
                <td className="px-5 py-3.5">
                  <div className="font-bold text-[#0A0A0A] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#FF6B00]" />
                    {s.name}
                  </div>
                  <div className="text-xs text-gray-400">{s.email}</div>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-gray-600">@{s.username}</td>
                <td className="px-5 py-3.5">
                  <StatusPill status={s.role}>{ADMIN_ROLE_LABELS[s.role]}</StatusPill>
                </td>
                <td className="px-5 py-3.5">
                  <StatusPill status={s.is_active ? 'active' : 'inactive'}>
                    {s.is_active ? 'ACTIVE' : 'REVOKED'}
                  </StatusPill>
                </td>
                <td className="px-5 py-3.5 text-xs text-gray-500">{formatDate(s.created_at)}</td>
                <td className="px-5 py-3.5 text-right">
                  {s.role !== 'super_admin' ? (
                    <Button variant="outline" className="text-xs py-1.5 px-3" onClick={() => toggleStaffStatus(s.id)}>
                      {s.is_active ? 'Revoke Access' : 'Restore'}
                    </Button>
                  ) : (
                    <span className="text-xs text-gray-400">Protected</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Create Staff Account"
        subtitle="Assign Dispatcher or Finance Admin Django Group"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0A0A0A] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Tariq Mahmood"
              className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0A0A0A] mb-1">Username</label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                placeholder="e.g. dispatch_2"
                className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0A0A0A] mb-1">Admin Group</label>
              <select
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm font-semibold"
              >
                <option value="dispatcher">Dispatcher</option>
                <option value="finance">Finance Admin</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0A0A0A] mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="staff@quickhire.pk"
                className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0A0A0A] mb-1">Initial Password</label>
              <input
                type="text"
                required
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" className="text-xs py-2 px-4" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="text-xs py-2.5 px-5 font-bold">
              Create Staff
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
