import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import UnifiedRequestForm from '../components/UnifiedRequestForm';
import { CATEGORY_ICONS } from '../components/Categories';
import { usePlatform } from '../context/PlatformContext';
import { formatPriceWithUnit } from '../constants/hiring';

// Category pages open directly into the Unified Service Request Form (Pro Team or Anonymous Freelancer Bidding).
// No direct worker directory is shown (BR-1: Strict Contact Masking & Anti-Leakage).
export default function CategoryPage() {
  const { categorySlug } = useParams();
  const { categories } = usePlatform();

  const category = categories.find(
    (c) => c.slug === categorySlug || c.slug === categorySlug?.replace(/-/g, '_')
  );

  if (!category || !category.is_active) {
    return (
      <div className="min-h-screen bg-white font-sans text-[#0A0A0A] flex flex-col justify-between">
        <Navbar />
        <div className="max-w-md mx-auto py-24 px-6 text-center space-y-4">
          <h1 className="text-3xl font-extrabold text-[#0A0A0A]">Category Not Found</h1>
          <p className="text-gray-500">This service category is not currently active.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#FF6B00] text-white font-bold rounded-xl"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const IconComp = CATEGORY_ICONS[category.slug];

  return (
    <div className="min-h-screen bg-[#FAFBFD] font-sans text-[#0A0A0A] flex flex-col justify-between">
      <div>
        <Navbar />

        <section className="bg-white border-b border-gray-200 py-10 px-6 sm:px-12">
          <div className="max-w-4xl mx-auto space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500! hover:text-[#FF6B00]! transition-colors"
            >
              <ArrowLeft size={16} />
              <span>Back to all categories</span>
            </Link>

            <div className="flex items-start gap-4">
              {IconComp && (
                <div className="w-16 h-16 rounded-2xl bg-[#FFF0E6] text-[#FF6B00] flex items-center justify-center shadow-xs border border-[#FF6B00]/20 flex-shrink-0">
                  <IconComp size={32} />
                </div>
              )}
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6B00] bg-[#FFF0E6] px-3 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Pro Fixed Rate: {formatPriceWithUnit(category.pro_fixed_price, category.price_unit)}
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A0A0A]">
                  Book {category.name}
                </h1>
                <p className="text-gray-500 text-sm sm:text-base">{category.description}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-10 px-6 sm:px-12">
          <div className="max-w-4xl mx-auto">
            <UnifiedRequestForm defaultCategorySlug={category.slug} />
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
