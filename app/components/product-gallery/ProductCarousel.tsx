import type {EmblaViewportRefType} from 'embla-carousel-react';
import {ProductVariantSlide} from './ProductVariantSlide';

interface ProductCarouselProps {
  products: any[];
  selectedVariants: Record<string, any>;
  selectedVariantName: string | null;
  activeIndex: number;
  emblaRef: EmblaViewportRefType;
  onPrevClick: () => void;
  onNextClick: () => void;
  prevDisabled: boolean;
  nextDisabled: boolean;
  onVariantSelect?: (productId: string, variant: any) => void;
  onVariantChange?: (productId: string, variant: any) => void;
}

export function ProductCarousel({
  products,
  selectedVariants,
  selectedVariantName,
  activeIndex,
  emblaRef,
  onPrevClick,
  onNextClick,
  prevDisabled,
  nextDisabled,
  onVariantSelect,
  onVariantChange,
}: ProductCarouselProps) {
  return (
    <div className="flex-1 flex relative min-h-0">
      {/* Main Product Image Carousel with Embedded Variant Carousels */}
      <div className="flex-1" ref={emblaRef}>
        <div className="flex h-full items-center">
          {products.map((product, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={product.id}
                className="flex-[0_0_auto] min-w-0 flex items-center justify-center h-full"
              >
                <div
                  className={[
                    'relative w-full h-full',
                    'transition-all duration-500 ease-out',
                    isActive
                      ? 'opacity-100'
                      : 'opacity-50 scale-90',
                  ].join(' ')}
                >
                  <ProductVariantSlide
                    product={product}
                    selectedVariant={selectedVariants[product.id]}
                    selectedVariantName={selectedVariantName}
                    isActive={isActive}
                    onVariantSelect={(variant) =>
                      onVariantSelect?.(product.id, variant)
                    }
                    onVariantChange={(variant) =>
                      onVariantChange?.(product.id, variant)
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
