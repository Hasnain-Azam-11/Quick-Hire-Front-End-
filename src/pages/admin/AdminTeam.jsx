import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Plus,
  Search,
  Trash2,
  Users2,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import { StatusPill } from '../../components/StatusPill';
import VerifiedTeamBadge from '../../components/VerifiedTeamBadge';
import ModalDialog from '../../components/ModalDialog';
import AvailabilityCalendar from '../../components/AvailabilityCalendar';
import { useTeam } from '../../context/TeamContext';
import { BACKEND_CATEGORIES } from '../../api/categories';
import { CITIES } from '../../constants/categories';
import { formatCnic } from '../../api/worker';
import { formatDate, formatPKR, todayISO } from '../../constants/hiring';

const inputCls =
  'w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]';

const EMPTY_MEMBER = {
  name: '',
  phone: '',
  email: '',
  cnic: '',
  city: CITIES[0],
  experience: '2',
  categories: ['Cleaning'],
  payModel: 'salary',
  monthlySalary: '40000',
  availableDates: [],
};

export default function AdminTeam() {
  const {
    teamMembers,
    teamRequests,
    getMemberPenalties,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    updateMemberAvailability,
    recordPenalty,
  } = useTeam();

  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [payFilter, setPayFilter] = useState('all'); // 'all' | 'salary' | 'task'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'

  // Modals
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_MEMBER);
  const [formError, setFormError] = useState('');

  const [editingDatesMember, setEditingDatesMember] = useState(null);
  const [draftDates, setDraftDates] = useState([]);

  const [penaltyMember, setPenaltyMember] = useState(null);
  const [penaltyForm, setPenaltyForm] = useState({ reason: '', amount: '1000' });

  const [removingMember, setRemovingMember] = useState(null);

  const today = todayISO();
  const q = query.trim().toLowerCase();

  const visible = teamMembers.filter((m) => {
    if (cityFilter !== 'All' && m.city !== cityFilter) return false;
    if (payFilter !== 'all' && m.payModel !== payFilter) return false;
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.city.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      (m.categories || []).some((c) => c.toLowerCase().includes(q))
    );
  });

  const toggleFormCategory = (cat) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Enter the team member’s full name.');
      return;
    }
    if (!form.categories.length) {
      setFormError('Select at least one category.');
      return;
    }
    addTeamMember(form);
    setForm(EMPTY_MEMBER);
    setFormError('');
    setAddOpen(false);
  };

  const openDatesModal = (member) => {
    setEditingDatesMember(member);
    setDraftDates(member.availableDates || []);
  };

  const saveDatesModal = () => {
    if (!editingDatesMember) return;
    updateMemberAvailability(editingDatesMember.id, draftDates);
    setEditingDatesMember(null);
  };

  const handleAddPenalty = (e) => {
    e.preventDefault();
    if (!penaltyMember || !penaltyForm.reason.trim()) return;
    recordPenalty({
      workerId: penaltyMember.id,
      workerName: penaltyMember.name,
      reason: penaltyForm.reason,
      amount: Number(penaltyForm.amount) || 0,
    });
    setPenaltyForm({ reason: '', amount: '1000' });
  };

  const lockedDatesFor = (memberId) =>
    teamRequests.reduce((acc, req) => {
      if (
        ['assigned', 'in_progress'].includes(req.status) &&
        (req.primaryWorkerId === memberId || req.backupWorkerId === memberId) &&
        req.startDate
      ) {
        acc[req.startDate] = req.title;
      }
      return acc;
    }, {});

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#0A0A0A]">QuickHire Team Members</h1>
          <p className="text-gray-600 mt-1">
            Manage in-house salaried and task-based workers, available dates, status, and attendance penalties
          </p>
        </div>

        <Button
          variant="primary"
          className="text-sm py-2.5 px-5 font-bold gap-2 flex-shrink-0"
          onClick={() => {
            setForm(EMPTY_MEMBER);
            setFormError('');
            setAddOpen(true);
          }}
        >
          <Plus className="w-4 h-4" />
          Add Team Member
        </Button>
      </div>

      {/* Filters */}
      <search className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="search"
            aria-label="Search team members"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, city, phone, or category..."
            className="w-full pl-9 pr-3 py-2 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
          />
        </div>

        <select
          aria-label="Filter by city"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="px-3 py-2 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
        >
          <option value="All">All Cities</option>
          {CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by pay model"
          value={payFilter}
          onChange={(e) => setPayFilter(e.target.value)}
          className="px-3 py-2 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
        >
          <option value="all">All Pay Models</option>
          <option value="salary">Monthly Salary</option>
          <option value="task">Task-Based</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </search>

      {/* Roster Table */}
      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 space-y-3">
          <div className="w-16 h-16 bg-[#F5F5F5] rounded-full flex items-center justify-center mx-auto text-gray-400">
            <Users2 className="w-8 h-8" />
          </div>
          <p className="text-sm text-gray-500">No team members match these filters.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="visually-hidden">QuickHire Team Members Roster</caption>
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th scope="col" className="px-5 py-3.5 font-semibold">Team Member</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Categories</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Pay Model</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Available Dates</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Penalties</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((m) => {
                const memberPenalties = getMemberPenalties(m.id);
                const penaltySum = memberPenalties.reduce((s, p) => s + (Number(p.amount) || 0), 0);
                const upcomingDates = (m.availableDates || []).filter((d) => d >= today);

                return (
                  <tr key={m.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar src={m.picture} name={m.name} size="sm" verified />
                        <div className="min-w-0">
                          <div className="font-bold text-[#0A0A0A] whitespace-nowrap">{m.name}</div>
                          <div className="text-xs text-gray-500 whitespace-nowrap">
                            {m.city} • {m.phone || 'No phone'}
                          </div>
                          <div className="mt-1">
                            <VerifiedTeamBadge size="sm" />
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {(m.categories || []).map((cat) => (
                          <CategoryChip key={cat} variant="orange">
                            {cat}
                          </CategoryChip>
                        ))}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <StatusPill status={m.payModel}>
                          {m.payModel === 'salary' ? 'SALARY' : 'TASK-BASED'}
                        </StatusPill>
                        <div className="text-xs text-gray-600 font-medium">
                          {m.payModel === 'salary'
                            ? `${formatPKR(m.monthlySalary || 0)}/mo`
                            : 'Paid per job'}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openDatesModal(m)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF0E6] text-[#C24E00] text-xs font-bold hover:bg-[#FF6B00] hover:text-white transition-colors cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {upcomingDates.length} upcoming
                      </button>
                      {upcomingDates[0] && (
                        <div className="text-[11px] text-gray-400 mt-1">
                          Next: {formatDate(upcomingDates[0])}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPenaltyMember(m)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          memberPenalties.length > 0
                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {memberPenalties.length > 0
                          ? `${memberPenalties.length} (${formatPKR(penaltySum)})`
                          : '0'}
                      </button>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={m.status === 'active'}
                        aria-label={`Toggle active status for ${m.name}`}
                        onClick={() =>
                          updateTeamMember(m.id, {
                            status: m.status === 'active' ? 'inactive' : 'active',
                          })
                        }
                        className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                          m.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        {m.status === 'active' ? 'ACTIVE' : 'INACTIVE'}
                      </button>
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setRemovingMember(m)}
                        aria-label={`Remove ${m.name} from team`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Team Member Modal */}
      <ModalDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add QuickHire Team Member"
        subtitle="Create an active QuickHire Verified Team member directly."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleAddMember} className="space-y-5">
          {formError && (
            <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-xs">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="add-tm-name" className="block text-xs font-semibold text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                id="add-tm-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Bilal Siddiqui"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="add-tm-phone" className="block text-xs font-semibold text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                id="add-tm-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0300-1234567"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="add-tm-city" className="block text-xs font-semibold text-gray-700 mb-1">
                City
              </label>
              <select
                id="add-tm-city"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className={inputCls}
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="add-tm-cnic" className="block text-xs font-semibold text-gray-700 mb-1">
                CNIC (optional)
              </label>
              <input
                id="add-tm-cnic"
                type="text"
                inputMode="numeric"
                value={form.cnic}
                onChange={(e) => setForm({ ...form, cnic: formatCnic(e.target.value) })}
                placeholder="42101-1234567-1"
                className={inputCls}
              />
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-gray-700">Pay Model</legend>
            <div className="grid grid-cols-2 gap-3">
              <label
                htmlFor="admin-pay-salary"
                className={`flex items-center gap-2.5 p-3 rounded-xl border-2 cursor-pointer text-xs font-semibold ${
                  form.payModel === 'salary'
                    ? 'border-[#FF6B00] bg-[#FFF0E6]/60 text-[#0A0A0A]'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                <input
                  id="admin-pay-salary"
                  type="radio"
                  name="adminPayModel"
                  checked={form.payModel === 'salary'}
                  onChange={() => setForm({ ...form, payModel: 'salary' })}
                  className="accent-[#FF6B00]"
                />
                Monthly Salary
              </label>

              <label
                htmlFor="admin-pay-task"
                className={`flex items-center gap-2.5 p-3 rounded-xl border-2 cursor-pointer text-xs font-semibold ${
                  form.payModel === 'task'
                    ? 'border-[#FF6B00] bg-[#FFF0E6]/60 text-[#0A0A0A]'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                <input
                  id="admin-pay-task"
                  type="radio"
                  name="adminPayModel"
                  checked={form.payModel === 'task'}
                  onChange={() => setForm({ ...form, payModel: 'task' })}
                  className="accent-[#FF6B00]"
                />
                Task-Based (Per Job)
              </label>
            </div>
          </fieldset>

          {form.payModel === 'salary' && (
            <div>
              <label htmlFor="add-tm-salary" className="block text-xs font-semibold text-gray-700 mb-1">
                Monthly Base Salary (PKR)
              </label>
              <input
                id="add-tm-salary"
                type="number"
                min="0"
                step="1000"
                value={form.monthlySalary}
                onChange={(e) => setForm({ ...form, monthlySalary: e.target.value })}
                className={inputCls}
              />
            </div>
          )}

          <div>
            <div className="text-xs font-semibold text-gray-700 mb-2">Service Categories *</div>
            <div className="flex flex-wrap gap-1.5">
              {BACKEND_CATEGORIES.map((cat) => {
                const active = form.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFormCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      active
                        ? 'bg-[#FF6B00] border-[#FF6B00] text-white'
                        : 'bg-white border-gray-200 text-gray-600 hover:border-[#FF6B00]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-gray-700 mb-2">
              Initial Available Dates (defaults to next 10 days if left empty)
            </div>
            <div className="border border-gray-200 rounded-xl p-3 bg-[#FAFBFD]">
              <AvailabilityCalendar
                selectedDates={form.availableDates}
                onChange={(dates) => setForm({ ...form, availableDates: dates })}
                compact
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <Button type="button" variant="ghost" className="text-xs py-2 px-4" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="text-xs py-2.5 px-6 font-bold">
              Add to QuickHire Team
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Edit Availability Modal */}
      <ModalDialog
        open={Boolean(editingDatesMember)}
        onClose={() => setEditingDatesMember(null)}
        title={`Available Dates — ${editingDatesMember?.name || ''}`}
        subtitle="Update which dates this team member can be auto-matched for client requests."
        maxWidth="max-w-xl"
      >
        <div className="space-y-5">
          <AvailabilityCalendar
            selectedDates={draftDates}
            onChange={setDraftDates}
            lockedDates={editingDatesMember ? lockedDatesFor(editingDatesMember.id) : {}}
          />
          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <Button
              type="button"
              variant="ghost"
              className="text-xs py-2 px-4"
              onClick={() => setEditingDatesMember(null)}
            >
              Cancel
            </Button>
            <Button type="button" variant="primary" className="text-xs py-2.5 px-6 font-bold" onClick={saveDatesModal}>
              Save Dates
            </Button>
          </div>
        </div>
      </ModalDialog>

      {/* Penalties History & Add Penalty Modal */}
      <ModalDialog
        open={Boolean(penaltyMember)}
        onClose={() => setPenaltyMember(null)}
        title={`Penalties — ${penaltyMember?.name || ''}`}
        subtitle="Recorded penalties are deducted from the worker's next payout."
        maxWidth="max-w-lg"
      >
        {penaltyMember && (
          <div className="space-y-5">
            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {getMemberPenalties(penaltyMember.id).length === 0 ? (
                <p className="text-sm text-gray-500">No penalties recorded for this worker.</p>
              ) : (
                getMemberPenalties(penaltyMember.id).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-start justify-between gap-3 bg-red-50 border border-red-200 rounded-xl p-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-red-900">{p.requestTitle || 'Manual Penalty'}</div>
                      <p className="text-red-800 mt-0.5">{p.reason}</p>
                      <div className="text-[11px] text-red-600 mt-1">{formatDate(p.createdAt)}</div>
                    </div>
                    <div className="font-extrabold text-red-700 whitespace-nowrap">− {formatPKR(p.amount)}</div>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddPenalty} className="space-y-3 pt-4 border-t border-gray-100">
              <div className="text-xs font-bold uppercase tracking-wider text-gray-500">Record New Penalty</div>
              <div>
                <label htmlFor="pen-reason" className="block text-xs font-semibold text-gray-700 mb-1">
                  Reason
                </label>
                <input
                  id="pen-reason"
                  type="text"
                  required
                  value={penaltyForm.reason}
                  onChange={(e) => setPenaltyForm({ ...penaltyForm, reason: e.target.value })}
                  placeholder="e.g. Late arrival / Unexcused absence"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="pen-amount" className="block text-xs font-semibold text-gray-700 mb-1">
                  Deduction Amount (PKR)
                </label>
                <input
                  id="pen-amount"
                  type="number"
                  min="0"
                  step="100"
                  required
                  value={penaltyForm.amount}
                  onChange={(e) => setPenaltyForm({ ...penaltyForm, amount: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  className="text-xs py-2 px-4"
                  onClick={() => setPenaltyMember(null)}
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  variant="outline"
                  className="text-xs py-2 px-5 border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white font-bold"
                >
                  Add Penalty
                </Button>
              </div>
            </form>
          </div>
        )}
      </ModalDialog>

      {/* Remove Member Confirmation Modal */}
      <ModalDialog
        open={Boolean(removingMember)}
        onClose={() => setRemovingMember(null)}
        title="Remove Team Member?"
        subtitle={removingMember?.name}
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          <p className="text-sm text-gray-600">
            Removing <strong>{removingMember?.name}</strong> stops them from receiving QuickHire Team assignments. They
            can still operate as an independent worker on the marketplace.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              className="text-xs py-2 px-4"
              onClick={() => setRemovingMember(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              className="text-xs py-2 px-5 border-[#EF4444] text-[#EF4444] hover:bg-[#EF4444] hover:text-white font-bold"
              onClick={() => {
                removeTeamMember(removingMember.id);
                setRemovingMember(null);
              }}
            >
              Remove Member
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
