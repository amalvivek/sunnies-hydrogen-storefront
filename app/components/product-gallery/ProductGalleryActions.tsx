import { AddToCartButton } from '~/components/AddToCartButton';
import { BuyNowButton } from '~/components/BuyNowButton';
import { DotButton } from '~/components/EmblaCarouselDotButton';

interface ProductGalleryActionsProps {
  selectedVariant: any;
  scrollSnaps: number[];
  selectedIndex: number;
  onDotClick: (index: number) => void;
}

export function ProductGalleryActions({
  selectedVariant,
  scrollSnaps,
  selectedIndex,
  onDotClick,
}: ProductGalleryActionsProps) {
  const isAvailable = selectedVariant?.availableForSale;

  return (
    <div className="flex flex-col items-center pb-8 pt-4 shrink-0">
      {/* Buy Now Button */}
      <div className="w-full max-w-md px-8 mb-3">
        <div className="shopify-buy-now-wrapper">
          <BuyNowButton
            variantId={selectedVariant?.id || ''}
            disabled={!isAvailable}
          >
            Buy Now
          </BuyNowButton>
        </div>
      </div>

      {/* Add to Cart Link */}
      <div className="mb-4">
        <AddToCartButton
          lines={
            selectedVariant
              ? [
                  {
                    merchandiseId: selectedVariant.id,
                    quantity: 1,
                  },
                ]
              : []
          }
          disabled={!isAvailable}
        >
          <span className="text-[#1a1a1a] underline underline-offset-4 hover:no-underline text-sm font-medium">
            Add to Cart
          </span>
        </AddToCartButton>
      </div>

      {/* Dot Indicators */}
      <div className="flex items-center gap-2">
        {scrollSnaps.map((_, index) => (
          <DotButton
            key={index}
            onClick={() => onDotClick(index)}
            selected={index === selectedIndex}
            aria-label={`Go to product ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
