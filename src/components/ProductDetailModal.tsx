import { useEffect, useState } from 'react';
import { Minus, Plus, Star, X } from 'lucide-react';
import type { Product } from '../types/commerce';
import { formatCurrency, roundCurrency } from '../utils/commerce';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (productId: string, variantId: string, quantity: number) => Promise<void>;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToBag,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const unitPrice = roundCurrency(
    Math.max(0.5, product.price + (activeVariant?.priceDelta ?? 0)),
  );
  const outOfStock = product.stock <= 0;

  const handleSubmit = async () => {
    if (outOfStock || !activeVariant) return;
    setSubmitting(true);
    try {
      await onAddToBag(product.id, activeVariant.id, quantity);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FAF8F5] rounded-xl border border-[#E7DFD6] overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1C1917] flex items-center justify-center border border-[#E7DFD6] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Media */}
        <div className="md:col-span-6 bg-[#EFEAE2] aspect-[4/3] md:aspect-auto">
          <ResilientImage
            src={product.imageUrl}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6F4E37]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-[#575049]">
                <Star className="w-3.5 h-3.5 fill-[#C59B27] text-[#C59B27]" aria-hidden="true" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]"
            >
              {product.name}
            </h2>

            <p className="mt-2 text-xl font-semibold text-[#1C1917] tabular-nums">
              {formatCurrency(unitPrice)}
            </p>

            <p className="mt-4 text-sm text-[#4A433C] leading-relaxed">
              {product.description}
            </p>

            <div className="mt-4 pt-4 border-t border-[#E7DFD6] text-xs text-[#575049] space-y-1">
              <p>
                <span className="font-semibold text-[#1C1917]">Origin:</span> {product.origin}
                {' · '}
                <span className="font-semibold text-[#1C1917]">Roast:</span> {product.roastLevel}
              </p>
              <p>
                <span className="font-semibold text-[#1C1917]">Tasting Notes:</span>{' '}
                {product.tastingNotes.join(' / ')}
              </p>
            </div>

            {/* Variant Selector */}
            <div className="mt-6">
              <p className="text-xs font-semibold text-[#1C1917] mb-2.5">
                Select Size / Option
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  const deltaText =
                    variant.priceDelta === 0
                      ? ''
                      : variant.priceDelta > 0
                        ? ` (+${formatCurrency(variant.priceDelta)})`
                        : ` (-${formatCurrency(Math.abs(variant.priceDelta))})`;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`px-3 py-2.5 rounded-md border text-left text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#1C1917] bg-[#1C1917] text-white'
                          : 'border-[#DED5CA] bg-white text-[#1C1917] hover:border-[#6F4E37]'
                      }`}
                    >
                      <span>{variant.label}</span>
                      {deltaText && (
                        <span
                          className={`tabular-nums ${
                            selected ? 'text-[#D4AF37]' : 'text-[#6B635B]'
                          }`}
                        >
                          {deltaText}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quantity & Buy CTA */}
          <div className="mt-8 pt-5 border-t border-[#E7DFD6]">
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="text-[#575049]">Live Inventory Service</span>
              <span
                className={`font-medium tabular-nums ${
                  outOfStock ? 'text-red-700' : 'text-[#3F6212]'
                }`}
              >
                {outOfStock ? 'Currently Sold Out' : `${product.stock} available`}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#DED5CA] rounded-md bg-white">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-11 flex items-center justify-center text-[#1C1917] hover:bg-[#F3EEE8] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= Math.min(20, product.stock)}
                  onClick={() => setQuantity((q) => Math.min(20, product.stock, q + 1))}
                  className="w-10 h-11 flex items-center justify-center text-[#1C1917] hover:bg-[#F3EEE8] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock || submitting}
                onClick={handleSubmit}
                className="flex-1 h-11 px-5 rounded-md bg-[#1C1917] hover:bg-[#3A2B22] disabled:bg-[#CFC7BE] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed tabular-nums"
              >
                {submitting
                  ? 'Adding to Bag...'
                  : `Add to Bag · ${formatCurrency(unitPrice * quantity)}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
