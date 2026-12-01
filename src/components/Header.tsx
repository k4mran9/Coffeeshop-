import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenConsole: (tab: 'orders' | 'account') => void;
}

export function Header({ bagCount, onOpenBag, onOpenConsole }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ label: string; href?: string; onClick?: () => void }> = [
    { label: 'Menu', href: '#menu' },
    { label: 'About', href: '#about' },
    { label: 'Locations', href: '#locations' },
    { label: 'Orders', onClick: () => onOpenConsole('orders') },
    { label: 'Contact', href: '#contact' },
  ];

  const linkClass =
    'text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap cursor-pointer';

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-[#EEE9E2]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap"
        >
          CoffeeShop
        </a>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
          {navItems.map((item) =>
            item.href ? (
              <a key={item.label} href={item.href} className={linkClass}>
                {item.label}
              </a>
            ) : (
              <button key={item.label} type="button" onClick={item.onClick} className={linkClass}>
                {item.label}
              </button>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1C1917] hover:bg-[#3A2B22] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums text-xs bg-white/20 px-1.5 rounded-full">{bagCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-[#1C1917] hover:bg-[#F3EEE8] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-white border-t border-[#EEE9E2] px-6 py-3 flex flex-col"
        >
          {navItems.map((item) =>
            item.href ? (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-sm font-medium text-[#1C1917]"
              >
                {item.label}
              </a>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  item.onClick?.();
                }}
                className="py-3 text-left text-sm font-medium text-[#1C1917]"
              >
                {item.label}
              </button>
            ),
          )}
        </nav>
      )}
    </header>
  );
}
