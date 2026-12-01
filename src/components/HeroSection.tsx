import { ArrowRight } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  return (
    <section id="top" className="bg-white">
      <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-sm font-medium text-[#6F4E37] mb-4">
              Small-batch roastery · Fresh online orders
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.08] font-semibold text-[#1C1917] [text-wrap:balance]">
              Coffee, roasted fresh and made with care.
            </h1>

            <p className="mt-6 text-lg text-[#57534E] leading-relaxed max-w-lg">
              Single-origin beans, house espresso and daily-baked pastries. Order
              online for delivery or pick up at your nearest cafe.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1917] hover:bg-[#3A2B22] text-white text-sm font-medium transition-colors"
              >
                <span>View menu</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#locations"
                className="inline-flex items-center px-6 py-3 rounded-full border border-[#DED5CA] hover:border-[#1C1917] text-[#1C1917] text-sm font-medium transition-colors"
              >
                Find a cafe
              </a>
            </div>

            <p className="mt-8 text-sm text-[#78716C]">
              Free local delivery over $25 · Use code{' '}
              <span className="font-semibold text-[#1C1917]">KAMRAN15</span> for 15% off
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl bg-[#F3EEE8] aspect-[4/3]">
            <ResilientImage
              src="/images/hero_coffee_waffles_1795852730063.jpg"
              alt="Steaming artisan latte served beside crisp Belgian waffles at CoffeeShop by Kamran"
              fallbackLabel="Artisan Latte & Waffles"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
