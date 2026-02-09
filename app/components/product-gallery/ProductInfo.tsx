import { Money } from '@shopify/hydrogen';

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
    <div className="flex flex-col items-center">
      {/* Product Title */}
      <h1 className="text-3xl md:text-4xl font-serif text-[#1a1a1a] text-center m-0">
        {product?.title || ''}
      </h1>

      {/* Product Price */}
      <div className="text-lg text-[#666]">
        <Money data={displayPrice} />
      </div>
    </div>
  );
}
