import { Money } from '@shopify/hydrogen';
import { VariantSelector } from './VariantSelector';

interface ProductInfoProps {
  product: any;
  selectedVariant: any;
  variants: any[];
  onSelectVariant: (variant: any) => void;
}

export function ProductInfo({
  product,
  selectedVariant,
  variants,
  onSelectVariant,
}: ProductInfoProps) {
  const displayPrice = selectedVariant?.price || product?.priceRange?.minVariantPrice;

  return (
    <div className="flex flex-col items-center pt-6 pb-4 px-4 shrink-0">
      {/* Product Title */}
      <h1 className="text-3xl md:text-4xl font-serif text-[#1a1a1a] mb-2 text-center">
        {product?.title || ''}
      </h1>

      {/* Product Price */}
      <div className="text-lg text-[#666] mb-4">
        <Money data={displayPrice} />
      </div>

      {/* Variant Selector Pills */}
      {variants.length > 1 && (
        <VariantSelector
          variants={variants}
          selectedVariant={selectedVariant}
          onSelectVariant={onSelectVariant}
        />
      )}
    </div>
  );
}
