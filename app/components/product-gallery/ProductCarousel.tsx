import type {EmblaViewportRefType} from 'embla-carousel-react';
import type {EmblaCarouselType} from 'embla-carousel';
import {ProductVariantSlide} from './ProductVariantSlide';
import {Button} from '~/components/ui/button';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {useState, useEffect} from 'react';

interface ProductCarouselProps {
  products: any[];
  selectedVariants: Record<string, any>;
  selectedVariantName: string | null;
  activeIndex: number;
  emblaRef: EmblaViewportRefType;
  emblaApi?: EmblaCarouselType;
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
  emblaApi,
  onPrevClick,
  onNextClick,
  prevDisabled,
  nextDisabled,
  onVariantSelect,
  onVariantChange,
}: ProductCarouselProps) {
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!emblaApi) return;

    const onPointerDown = () => setIsDragging(true);
    const onPointerUp = () => setIsDragging(false);

    emblaApi.on('pointerDown', onPointerDown);
    emblaApi.on('pointerUp', onPointerUp);

    return () => {
      emblaApi.off('pointerDown', onPointerDown);
      emblaApi.off('pointerUp', onPointerUp);
    };
  }, [emblaApi]);

  return (
    <div className="flex-1 flex relative min-h-0">
      {/* Left Arrow */}
      <Button
        onClick={onPrevClick}
        disabled={prevDisabled}
        variant="ghost"
        size="icon"
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors"
        aria-label="Previous product"
      >
        <ChevronLeft className="w-5 h-5" />
      </Button>

      {/* Main Product Image Carousel with Embedded Variant Carousels */}
      <div
        className={`flex-1 cursor-grab ${isDragging ? 'cursor-grabbing' : ''}`}
        data-dragging={isDragging}
        ref={emblaRef}
      >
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

      {/* Right Arrow */}
      <Button
        onClick={onNextClick}
        disabled={nextDisabled}
        variant="ghost"
        size="icon"
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors"
        aria-label="Next product"
      >
        <ChevronRight className="w-5 h-5" />
      </Button>
    </div>
  );
}
