import { MapPin } from 'lucide-react';
import type { CafeLocation } from '../types/commerce';
import { ResilientImage } from './ResilientImage';

interface AboutAndLocationsProps {
  locations: CafeLocation[];
}

const HIGHLIGHTS = [
  {
    title: 'Single-origin beans',
    body: 'Direct-trade coffee from Ethiopia, Colombia and Costa Rica, roasted weekly.',
  },
  {
    title: 'Fresh bakery daily',
    body: 'Cultured-butter croissants and Belgian waffles, made every morning.',
  },
  {
    title: 'Easy pickup',
    body: 'Order ahead and collect at the counter. Power at every seat if you stay.',
  },
];

export function AboutAndLocations({ locations }: AboutAndLocationsProps) {
  return (
    <>
      <section id="about" className="py-20 lg:py-24 bg-[#FAF8F5]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="overflow-hidden rounded-2xl bg-[#F3EEE8] aspect-[4/3]">
            <ResilientImage
              src="/images/about_roastery_cafe_1795852737306.jpg"
              alt="CoffeeShop roastery interior with walnut bar and brass espresso machine"
              fallbackLabel="CoffeeShop Roastery"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] [text-wrap:balance]">
              Roasted in small batches, served like a neighbor.
            </h2>
            <p className="mt-5 text-base text-[#57534E] leading-relaxed">
              Every morning starts at 5:30 AM: roasting micro-lots in cast-iron
              drums and baking pastries from scratch. Simple ingredients, careful
              work, and a warm place to sit.
            </p>

            <dl className="mt-8 space-y-5">
              {HIGHLIGHTS.map((item) => (
                <div key={item.title}>
                  <dt className="text-sm font-semibold text-[#1C1917]">{item.title}</dt>
                  <dd className="mt-1 text-sm text-[#57534E] leading-relaxed">{item.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="locations" className="py-20 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              Our cafes
            </h2>
            <p className="mt-3 text-base text-[#57534E]">
              Order online and pick up at any location, free.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {locations.map((loc) => (
              <div key={loc.id} className="rounded-2xl border border-[#EEE9E2] p-6">
                <div className="flex items-center gap-1.5 text-xs text-[#6F4E37]">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{loc.neighborhood}</span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#1C1917]">{loc.name}</h3>
                <p className="mt-1 text-sm text-[#57534E]">{loc.address}</p>
                <p className="mt-4 text-sm text-[#1C1917]">{loc.hours}</p>
                <p className="mt-1 text-sm text-[#78716C] tabular-nums">{loc.phone}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
