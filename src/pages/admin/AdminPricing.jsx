import { useState } from 'react';
import { Pencil, Plus, Search, Tag, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button';
import { CategoryChip } from '../../components/CategoryChip';
import ModalDialog from '../../components/ModalDialog';
import { useTeam } from '../../context/TeamContext';
import { BACKEND_CATEGORIES } from '../../api/categories';
import {
  PRICE_UNIT_CHOICES,
  formatDate,
  formatPKR,
  priceUnitLabel,
  subcategoriesFor,
} from '../../constants/hiring';

const inputCls =
  'w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]';

const EMPTY_RULE = {
  id: null,
  category: BACKEND_CATEGORIES[0],
  service: '',
  durationUnit: 'flat',
  clientPrice: '2500',
  notes: '',
};

export default function AdminPricing() {
  const { pricingRules, upsertPricingRule, deletePricingRule } = useTeam();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_RULE);

  const q = query.trim().toLowerCase();
  const visible = pricingRules.filter((r) => {
    if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
    if (!q) return true;
    return (
      r.category.toLowerCase().includes(q) ||
      (r.service || 'category default').toLowerCase().includes(q) ||
      (r.notes || '').toLowerCase().includes(q)
    );
  });

  const serviceOptions = subcategoriesFor(form.category);

  const openAdd = () => {
    setForm(EMPTY_RULE);
    setModalOpen(true);
  };

  const openEdit = (rule) => {
    setForm({
      id: rule.id,
      category: rule.category,
      service: rule.service || '',
      durationUnit: rule.durationUnit,
      clientPrice: String(rule.clientPrice),
      notes: rule.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!(Number(form.clientPrice) > 0)) return;
    upsertPricingRule({
      ...form,
      clientPrice: Number(form.clientPrice),
    });
    setModalOpen(false);
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#0A0A0A]">Fixed Team Pricing</h1>
          <p className="text-gray-600 mt-1">
            Set the upfront fixed price clients pay for QuickHire Team services. Changes update client quotes
            immediately.
          </p>
        </div>

        <Button variant="primary" className="text-sm py-2.5 px-5 font-bold gap-2 flex-shrink-0" onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Price Rule
        </Button>
      </div>

      <search className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="search"
            aria-label="Search fixed prices"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by category, service, or note..."
            className="w-full pl-9 pr-3 py-2 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#FF6B00]"
        >
          <option value="All">All Categories</option>
          {BACKEND_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </search>

      {visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 space-y-2">
          <Tag className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="text-sm text-gray-500">No pricing rules match your search.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="visually-hidden">QuickHire Team Fixed Pricing Table</caption>
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th scope="col" className="px-5 py-3.5 font-semibold">Category</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Service / Scope</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Unit</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Fixed Client Price</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Notes</th>
                <th scope="col" className="px-5 py-3.5 font-semibold">Updated</th>
                <th scope="col" className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((rule) => (
                <tr key={rule.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD]">
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <CategoryChip variant="orange">{rule.category}</CategoryChip>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#0A0A0A]">
                    {rule.service || <span className="text-gray-400 font-normal">Category Default</span>}
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 capitalize whitespace-nowrap">
                    {priceUnitLabel(rule.durationUnit)}
                  </td>
                  <td className="px-5 py-3.5 font-extrabold text-[#FF6B00] whitespace-nowrap">
                    {formatPKR(rule.clientPrice)}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-500 max-w-xs truncate">{rule.notes || '—'}</td>
                  <td className="px-5 py-3.5 text-xs text-gray-400 whitespace-nowrap">
                    {formatDate(rule.updatedAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(rule)}
                        aria-label={`Edit price for ${rule.service || rule.category}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:text-[#FF6B00] hover:bg-[#FFF0E6] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePricingRule(rule.id)}
                        aria-label={`Delete price for ${rule.service || rule.category}`}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Fixed Price Rule' : 'Add Fixed Price Rule'}
        subtitle="Clients booking QuickHire Team will see this fixed price automatically."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="pr-cat" className="block text-xs font-semibold text-gray-700 mb-1">
              Category
            </label>
            <select
              id="pr-cat"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value, service: '' })}
              className={inputCls}
            >
              {BACKEND_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pr-svc" className="block text-xs font-semibold text-gray-700 mb-1">
              Specific Service (optional — leave blank for Category Default)
            </label>
            <select
              id="pr-svc"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              className={inputCls}
            >
              <option value="">Category Default (all services)</option>
              {serviceOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pr-unit" className="block text-xs font-semibold text-gray-700 mb-1">
                Duration Unit
              </label>
              <select
                id="pr-unit"
                value={form.durationUnit}
                onChange={(e) => setForm({ ...form, durationUnit: e.target.value })}
                className={inputCls}
              >
                {PRICE_UNIT_CHOICES.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pr-price" className="block text-xs font-semibold text-gray-700 mb-1">
                Fixed Price (PKR)
              </label>
              <input
                id="pr-price"
                type="number"
                min="100"
                step="100"
                required
                value={form.clientPrice}
                onChange={(e) => setForm({ ...form, clientPrice: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="pr-notes" className="block text-xs font-semibold text-gray-700 mb-1">
              Notes (optional)
            </label>
            <input
              id="pr-notes"
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Standard 3-bedroom apartment"
              className={inputCls}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <Button type="button" variant="ghost" className="text-xs py-2 px-4" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="text-xs py-2.5 px-6 font-bold">
              {form.id ? 'Save Changes' : 'Add Rule'}
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
