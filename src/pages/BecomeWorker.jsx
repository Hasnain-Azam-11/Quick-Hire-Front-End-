import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Clock, ShieldCheck, XCircle } from 'lucide-react';
import { Button } from '../components/Button';
import { StatusPill } from '../components/StatusPill';
import { useAuth } from '../context/AuthContext';
import { usePlatform } from '../context/PlatformContext';
import { CITIES } from '../constants/categories';
import { CNIC_PATTERN, GENDERS, formatCnic } from '../api/worker';

const controlClass = (error) =>
  `w-full px-4 py-3 bg-[#F5F5F5] border-2 rounded-xl text-sm transition-all focus:outline-none focus:ring-4 ${
    error
      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
      : 'border-gray-200 focus:border-[#FF6B00] focus:ring-[#FF6B00]/20'
  }`;

// FR-2: Single Worker Onboarding & Verification Gate.
// Submitting WorkerBio sets verification_status = pending; unverified workers cannot receive tasks or bid
// until Super Admin approves them as either a salaried Team Member or an independent Freelancer.
export default function BecomeWorker() {
  const { user, workerBio, isWorker, workerHomePath } = useAuth();
  const { categories, submitWorkerBio } = usePlatform();

  const activeCategories = categories.filter((c) => c.is_active);
  const [resubmitting, setResubmitting] = useState(false);

  const [form, setForm] = useState({
    cnic: workerBio?.cnic || '',
    age: workerBio?.age ? String(workerBio.age) : '',
    gender: workerBio?.gender || 'M',
    city: workerBio?.city || user?.city || CITIES[0],
    area: workerBio?.area || '',
    category_id: workerBio?.category_id || activeCategories[0]?.id || '',
    years_of_experience: workerBio?.years_of_experience != null ? String(workerBio.years_of_experience) : '',
    bio: workerBio?.bio || '',
  });
  const [errors, setErrors] = useState({});

  if (isWorker) {
    return <Navigate to={workerHomePath} replace />;
  }

  // Pending Verification Gate screen
  if (workerBio?.verification_status === 'pending' && !resubmitting) {
    const cat = categories.find((c) => c.id === workerBio.category_id);
    return (
      <div className="min-h-screen bg-[#F5F5F5] py-12 px-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <Link to="/my-requests" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500! hover:text-[#FF6B00]!">
            <ArrowLeft size={16} />
            Back to Client Dashboard
          </Link>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <StatusPill status="pending">VERIFICATION PENDING</StatusPill>
              <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Application Under Super Admin Review</h1>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                Your CNIC and worker profile have been submitted. Once Super Admin verifies your details, they will
                approve you as either a <strong>Salaried QuickHire Pro Team Member</strong> or an{' '}
                <strong>Independent Freelancer (15% fee)</strong>.
              </p>
            </div>

            <div className="bg-[#FAFBFD] border border-gray-100 rounded-2xl p-4 text-left grid sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-gray-400">Specialty Category</span>
                <div className="font-bold text-[#0A0A0A]">{cat?.name || '—'}</div>
              </div>
              <div>
                <span className="text-gray-400">City &amp; Area</span>
                <div className="font-bold text-[#0A0A0A]">{workerBio.area}, {workerBio.city}</div>
              </div>
              <div>
                <span className="text-gray-400">CNIC (Private)</span>
                <div className="font-mono font-bold text-[#0A0A0A]">{workerBio.cnic}</div>
              </div>
              <div>
                <span className="text-gray-400">Experience</span>
                <div className="font-bold text-[#0A0A0A]">{workerBio.years_of_experience} years</div>
              </div>
            </div>

            <div className="bg-sky-50 border border-sky-200 text-sky-800 rounded-xl p-3 text-xs">
              <strong>Demo Tip:</strong> Use the bottom-right <strong>Demo Switcher</strong> to switch to{' '}
              <strong>Super Admin</strong> and approve this application as Team or Freelancer — this tab updates live!
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Rejected screen with option to resubmit
  if (workerBio?.verification_status === 'rejected' && !resubmitting) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] py-12 px-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <Link to="/my-requests" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500! hover:text-[#FF6B00]!">
            <ArrowLeft size={16} />
            Back to Client Dashboard
          </Link>

          <div className="bg-white rounded-3xl border border-red-200 shadow-sm p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <XCircle className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <StatusPill status="rejected">APPLICATION REJECTED</StatusPill>
              <h1 className="text-2xl font-extrabold text-[#0A0A0A]">Changes Requested by Super Admin</h1>
              <p className="text-sm text-gray-600 max-w-md mx-auto">
                {workerBio.rejection_reason || 'Your worker application could not be verified. Please check your details and resubmit.'}
              </p>
            </div>
            <Button variant="primary" className="text-xs py-3 px-6 font-bold" onClick={() => setResubmitting(true)}>
              Update Details &amp; Resubmit
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const update = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach((k) => delete next[k]);
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = {};
    if (!CNIC_PATTERN.test(form.cnic)) found.cnic = 'Use format 12345-1234567-1.';
    const age = Number(form.age);
    if (!(age >= 18 && age <= 100)) found.age = 'Age must be between 18 and 100.';
    if (!form.area.trim()) found.area = 'Enter your primary working area.';
    if (form.years_of_experience === '' || Number(form.years_of_experience) < 0) {
      found.years_of_experience = 'Enter years of experience (0 or more).';
    }
    if (!form.category_id) found.category_id = 'Choose your primary trade category.';
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    submitWorkerBio(form, user);
    setResubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] py-10 px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          to="/my-requests"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500! hover:text-[#FF6B00]! transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Client Dashboard
        </Link>

        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF6B00] rounded-xl flex items-center justify-center text-white">
              <BadgeCheck size={22} />
            </div>
            <h1 className="text-3xl font-extrabold text-[#0A0A0A]">Apply as a QuickHire Worker</h1>
          </div>
          <p className="text-sm text-gray-600">
            Submit your CNIC and trade details, <strong>{user?.name}</strong>. Super Admin reviews every application
            and classifies approved workers into either <strong>QuickHire Pro Team (Salaried)</strong> or{' '}
            <strong>Freelancer (Task-Based · 15% Fee)</strong>.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-gray-100 space-y-5">
          <div className="bg-[#FFF0E6] border border-[#FF6B00]/20 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#C24E00]">
            <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Verification Gate:</strong> Your CNIC is kept strictly private and stripped from all client-facing
              views (NFR-2). Tasks and bidding unlock right after Super Admin approval.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-[#0A0A0A] mb-2">CNIC Number</label>
              <input
                type="text"
                inputMode="numeric"
                value={form.cnic}
                onChange={(e) => update({ cnic: formatCnic(e.target.value) })}
                placeholder="12345-1234567-1"
                className={controlClass(errors.cnic)}
              />
              {errors.cnic && <p className="mt-1 text-xs text-[#EF4444]">{errors.cnic}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0A0A0A] mb-2">Age</label>
              <input
                type="number"
                min="18"
                max="100"
                value={form.age}
                onChange={(e) => update({ age: e.target.value })}
                placeholder="e.g. 28"
                className={controlClass(errors.age)}
              />
              {errors.age && <p className="mt-1 text-xs text-[#EF4444]">{errors.age}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0A0A0A] mb-2">City</label>
              <select value={form.city} onChange={(e) => update({ city: e.target.value })} className={controlClass()}>
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0A0A0A] mb-2">Area / Sector</label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => update({ area: e.target.value })}
                placeholder="e.g. DHA Phase 5, Gulberg"
                className={controlClass(errors.area)}
              />
              {errors.area && <p className="mt-1 text-xs text-[#EF4444]">{errors.area}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0A0A0A] mb-2">Specialty Category</label>
              <select
                value={form.category_id}
                onChange={(e) => update({ category_id: e.target.value })}
                className={controlClass(errors.category_id)}
              >
                {activeCategories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.category_id && <p className="mt-1 text-xs text-[#EF4444]">{errors.category_id}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0A0A0A] mb-2">Years of Experience</label>
              <input
                type="number"
                min="0"
                value={form.years_of_experience}
                onChange={(e) => update({ years_of_experience: e.target.value })}
                placeholder="e.g. 5"
                className={controlClass(errors.years_of_experience)}
              />
              {errors.years_of_experience && <p className="mt-1 text-xs text-[#EF4444]">{errors.years_of_experience}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#0A0A0A] mb-2">Gender</label>
              <select value={form.gender} onChange={(e) => update({ gender: e.target.value })} className={controlClass()}>
                {GENDERS.filter((g) => g.value).map((g) => (
                  <option key={g.value} value={g.value}>{g.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#0A0A0A] mb-2">Short Bio &amp; Skills</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => update({ bio: e.target.value })}
              placeholder="Summarize your skills, certifications, and tools..."
              className={controlClass()}
            />
          </div>

          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <Button type="submit" variant="primary" className="px-8 py-3.5 font-bold text-sm">
              Submit for Super Admin Approval
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
