import { useState } from 'react';
import { CheckCircle2, Pencil, Plus, Tags } from 'lucide-react';
import { Button } from '../../components/Button';
import { StatusPill } from '../../components/StatusPill';
import ModalDialog from '../../components/ModalDialog';
import { usePlatform } from '../../context/PlatformContext';
import { formatPriceWithUnit } from '../../constants/hiring';

const PRICE_UNITS = [
  { value: 'flat', label: 'Flat (per job)' },
  { value: 'hour', label: 'Per hour' },
  { value: 'day', label: 'Per day' },
];

// Super Admin: Full ServiceCategory & Pro Fixed Price Catalog CRUD (FR-12, BR-5)
export default function AdminCategories() {
  const { categories, createCategory, updateCategory } = usePlatform();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', pro_fixed_price: '2500', price_unit: 'flat' });
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', description: '', pro_fixed_price: '2500', price_unit: 'flat' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description || '',
      pro_fixed_price: String(cat.pro_fixed_price),
      price_unit: cat.price_unit || 'flat',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !(Number(form.pro_fixed_price) > 0)) return;
    if (editing) {
      updateCategory(editing.id, form);
      showToast(`Updated ${form.name} fixed Pro rate!`);
    } else {
      createCategory(form);
      showToast(`Created category "${form.name}"!`);
    }
    setModalOpen(false);
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">Super Admin · Catalog &amp; Fixed Pro Rates</span>
          <h1 className="text-3xl font-extrabold text-[#0A0A0A] mt-1">Service Categories &amp; Pro Fixed Pricing</h1>
          <p className="text-sm text-gray-600 mt-1">
            Configure official service categories and strictly fixed Pro Tier rates (BR-5). Changes update the Client Request Form immediately.
          </p>
        </div>
        <Button variant="primary" className="text-xs py-3 px-5 font-bold gap-2" onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Service Category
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
              <th className="px-5 py-3.5 font-semibold">Category</th>
              <th className="px-5 py-3.5 font-semibold">Slug</th>
              <th className="px-5 py-3.5 font-semibold">Pro Fixed Price</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} className="border-b border-gray-50 last:border-0 hover:bg-[#FAFBFD]">
                <td className="px-5 py-3.5">
                  <div className="font-bold text-[#0A0A0A] flex items-center gap-2">
                    <Tags className="w-4 h-4 text-[#FF6B00]" />
                    {cat.name}
                  </div>
                  <div className="text-xs text-gray-400 max-w-md truncate">{cat.description}</div>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{cat.slug}</td>
                <td className="px-5 py-3.5 font-extrabold text-[#FF6B00]">
                  {formatPriceWithUnit(cat.pro_fixed_price, cat.price_unit)}
                </td>
                <td className="px-5 py-3.5">
                  <StatusPill status={cat.is_active ? 'active' : 'inactive'}>
                    {cat.is_active ? 'ACTIVE' : 'INACTIVE'}
                  </StatusPill>
                </td>
                <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                  <Button variant="outline" className="text-xs py-1.5 px-3 gap-1" onClick={() => openEdit(cat)}>
                    <Pencil className="w-3.5 h-3.5" />
                    Edit Rate
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-xs py-1.5 px-3"
                    onClick={() => updateCategory(cat.id, { is_active: !cat.is_active })}
                  >
                    {cat.is_active ? 'Deactivate' : 'Activate'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'New Service Category'}
        subtitle="Fixed Pro tier price is strictly enforced on all Pro bookings (BR-5)"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0A0A0A] mb-1.5">Category Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Plumbing, AC Repair"
              className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#0A0A0A] mb-1.5">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0A0A0A] mb-1.5">Pro Fixed Price (PKR)</label>
              <input
                type="number"
                min="100"
                required
                value={form.pro_fixed_price}
                onChange={(e) => setForm((p) => ({ ...p, pro_fixed_price: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0A0A0A] mb-1.5">Price Unit</label>
              <select
                value={form.price_unit}
                onChange={(e) => setForm((p) => ({ ...p, price_unit: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#F5F5F5] border border-gray-200 rounded-xl text-sm"
              >
                {PRICE_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>{u.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" className="text-xs py-2 px-4" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="text-xs py-2.5 px-5 font-bold">
              Save Category
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
