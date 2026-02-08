import { Image } from '@shopify/hydrogen-react';import { Button } from '~/components/ui/button';

interface VariantSelectorProps {
  variants: any[];
  selectedVariant: any;
  onSelectVariant: (variant: any) => void;
}

export function VariantSelector({
  variants,
  selectedVariant,
  onSelectVariant,
}: VariantSelectorProps) {
  const formatVariantTitle = (variant: any) => {
    if (!variant.title || variant.title === 'Default Title') {
      return 'Default';
    }
    return variant.title;
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
      {variants.map((variant) => {
        const isSelected = selectedVariant?.id === variant.id;
        const isAvailable = variant.availableForSale;

        return (
          <Button
            key={variant.id}
            onClick={() => isAvailable && onSelectVariant(variant)}
            disabled={!isAvailable}
            variant={isSelected ? 'default' : 'outline'}
            size="sm"
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
              isSelected
                ? 'bg-[#1a1a1a] text-white border-[#1a1a1a] hover:bg-[#1a1a1a]/90'
                : 'bg-white text-[#333] border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            } ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {formatVariantTitle(variant)}
          </Button>
        );
      })}
    </div>
  );
}
