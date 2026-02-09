import { Image } from '@shopify/hydrogen';
import { Button } from '~/components/ui/button';
import { ChevronUp, ChevronDown } from 'lucide-react';
import type { EmblaViewportRefType } from 'embla-carousel-react';
import type { EmblaCarouselType } from 'embla-carousel';
import { useState, useEffect } from 'react';

interface VariantCarouselProps {
  product: any;
  variants: any[];
  selectedVariant: any;
  activeIndex: number;
  emblaRef: EmblaViewportRefType;
  emblaApi?: EmblaCarouselType;
  onPrevClick: () => void;
  onNextClick: () => void;
  prevDisabled: boolean;
  nextDisabled: boolean;
  onVariantSelect?: (variant: any) => void;
}

export function VariantCarousel({
  product,
  variants,
  selectedVariant,
  activeIndex,
  emblaRef,
  emblaApi,
  onPrevClick,
  onNextClick,
  prevDisabled,
  nextDisabled,
  onVariantSelect,
}: VariantCarouselProps) {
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
    <div className="flex flex-col items-center h-full">
      {/* Up Arrow */}
      <Button
        onClick={onPrevClick}
        disabled={prevDisabled}
        variant="ghost"
        size="icon"
        className="w-8 h-8 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors shrink-0"
        aria-label="Previous variant"
      >
        <ChevronUp className="w-5 h-5" />
      </Button>

      {/* Vertical Variant Carousel */}
      <div
        className={`flex-1 overflow-hidden w-full min-h-0 cursor-grab ${isDragging ? 'cursor-grabbing' : ''}`}
        data-dragging={isDragging}
        ref={emblaRef}
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      >
        <div className="flex flex-col h-full">
          {variants.map((variant, index) => {
            const isActive = index === activeIndex;
            const displayImage = variant?.image || product?.featuredImage;
            
            if (!displayImage) return null;

            return (
              <div
                key={variant.id}
                className="flex-[0_0_65%] min-h-0 flex items-center justify-center py-2"
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`Select variant ${variant.title || ''}`}
                  className={[
                    'relative w-full h-full flex items-center justify-center cursor-pointer',
                    'transition-all duration-500 ease-out',
                    isActive
                      ? 'opacity-100 scale-100'
                      : 'opacity-50 scale-90',
                  ].join(' ')}
                  onClick={() => onVariantSelect?.(variant)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onVariantSelect?.(variant);
                    }
                  }}
                >
                  <Image
                    alt={displayImage.altText || product.title || 'Variant image'}
                    data={displayImage}
                    className="w-full h-auto object-contain max-h-[30vh]"
                    sizes="(max-width: 768px) 100vw, 300px"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Down Arrow */}
      <Button
        onClick={onNextClick}
        disabled={nextDisabled}
        variant="ghost"
        size="icon"
        className="w-8 h-8 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors shrink-0"
        aria-label="Next variant"
      >
        <ChevronDown className="w-5 h-5" />
      </Button>
    </div>
  );
}
