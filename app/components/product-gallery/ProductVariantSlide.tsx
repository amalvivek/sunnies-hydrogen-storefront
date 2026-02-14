import {Image} from '@shopify/hydrogen';
import {Button} from '~/components/ui/button';
import {ChevronUp, ChevronDown} from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import {WheelGesturesPlugin} from 'embla-carousel-wheel-gestures';
import {usePrevNextButtons} from '../EmblaCarouselArrowButtons';
import {useEffect, useCallback, useRef, useState} from 'react';

interface ProductVariantSlideProps {
  product: any;
  selectedVariant: any;
  selectedVariantName: string | null;
  isActive: boolean;
  onVariantSelect: (variant: any) => void;
  onVariantChange?: (variant: any) => void;
}

export function ProductVariantSlide({
  product,
  selectedVariant,
  selectedVariantName,
  isActive,
  onVariantSelect,
  onVariantChange,
}: ProductVariantSlideProps) {
  const variants = product?.variants?.nodes || [];
  
  // Don't render variant carousel if only one variant
  if (variants.length <= 1) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <ProductImageDisplay
          product={product}
          selectedVariant={selectedVariant}
          selectedVariantName={selectedVariantName}
          isActive={isActive}
        />
      </div>
    );
  }

  return (
    <EmbeddedVariantCarousel
      product={product}
      variants={variants}
      selectedVariant={selectedVariant}
      selectedVariantName={selectedVariantName}
      isActive={isActive}
      onVariantSelect={onVariantSelect}
      onVariantChange={onVariantChange}
    />
  );
}

interface EmbeddedVariantCarouselProps {
  product: any;
  variants: any[];
  selectedVariant: any;
  selectedVariantName: string | null;
  isActive: boolean;
  onVariantSelect: (variant: any) => void;
  onVariantChange?: (variant: any) => void;
}

function EmbeddedVariantCarousel({
  product,
  variants,
  selectedVariant,
  selectedVariantName,
  isActive,
  onVariantSelect,
  onVariantChange,
}: EmbeddedVariantCarouselProps) {
  // Embla carousel for vertical variant scrolling with loop
  // Disable loop when there are too few variants to fill the viewport
  const canLoop = variants.length > 2;
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: canLoop,
      axis: 'y',
      align: 'center',
      containScroll: false,
      skipSnaps: false,
      dragFree: false,
    },
    [WheelGesturesPlugin()],
  );

  const [isDragging, setIsDragging] = useState(false);

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  // Track drag state for cursor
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

  // Scroll to selected variant when it changes
  useEffect(() => {
    if (!emblaApi || !selectedVariant) return;

    const variantIndex = variants.findIndex((v) => v.id === selectedVariant.id);
    if (variantIndex >= 0) {
      emblaApi.scrollTo(variantIndex);
    }
  }, [emblaApi, selectedVariant, variants]);

  // Handle variant change from carousel scroll/settle
  useEffect(() => {
    if (!emblaApi || !isActive) return;

    const onSettle = () => {
      const selectedIndex = emblaApi.selectedScrollSnap();
      const actualIndex = selectedIndex % variants.length;
      const variant = variants[actualIndex];
      if (variant && onVariantChange) {
        onVariantChange(variant);
      }
    };

    // Use 'settle' event which fires after scroll animation completes
    emblaApi.on('settle', onSettle);
    // Also listen to 'select' for immediate feedback
    emblaApi.on('select', onSettle);

    return () => {
      emblaApi.off('settle', onSettle);
      emblaApi.off('select', onSettle);
    };
  }, [emblaApi, isActive, variants, onVariantChange]);

  // Handle variant selection from carousel
  const handleVariantClick = useCallback(
    (variant: any) => {
      onVariantSelect(variant);
      if (emblaApi) {
        const variantIndex = variants.findIndex((v) => v.id === variant.id);
        if (variantIndex >= 0) {
          emblaApi.scrollTo(variantIndex);
        }
      }
    },
    [emblaApi, onVariantSelect, variants],
  );

  // Handle keyboard navigation for variant carousel
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!isActive || !emblaApi) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle up/down when this slide is active
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        emblaApi.scrollPrev();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        emblaApi.scrollNext();
      }
    };

    // Add listener to window to catch keyboard events even when not focused
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [emblaApi, isActive]);

  // Determine cursor style based on active state and drag state
  const getCursorStyle = () => {
    if (!isActive) return 'default';
    if (isDragging) return 'grabbing';
    return 'grab';
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      {/* Up Arrow */}
      <Button
        onClick={onPrevButtonClick}
        disabled={prevBtnDisabled}
        variant="ghost"
        size="icon"
        className="w-8 h-8 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors shrink-0 z-10"
        aria-label="Previous variant"
      >
        <ChevronUp className="w-5 h-5" />
      </Button>

      {/* Vertical Variant Carousel */}
      <div
        className="flex-1 overflow-hidden w-full min-h-0"
        data-dragging={isDragging}
        ref={emblaRef}
        style={{
          cursor: getCursorStyle(),
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      >
        <div className="flex flex-col h-full">
          {variants.map((variant, index) => {
            const isVariantActive = variant.id === selectedVariant?.id;
            const displayImage = variant?.image || product?.featuredImage;
            
            if (!displayImage) return null;

            return (
              <div
                key={variant.id}
                className="flex-[0_0_auto] min-h-0 flex items-center justify-center"
              >
                <button
                  type="button"
                  disabled={!isActive}
                  className={[
                    'relative w-full h-full flex items-center justify-center',
                    'transition-all duration-500 ease-out',
                    'bg-transparent border-0 p-0',
                    isVariantActive && isActive
                      ? 'opacity-100 scale-100'
                      : 'opacity-40 scale-95',
                    isActive ? 'cursor-pointer' : 'cursor-default',
                  ].join(' ')}
                  onClick={() => handleVariantClick(variant)}
                  aria-label={`Select ${variant.title} variant`}
                >
                  <Image
                    alt={displayImage.altText || product.title || 'Variant image'}
                    data={displayImage}
                    className="w-full h-auto object-contain max-h-[35vh]"
                    sizes="(max-width: 768px) 100vw, 500px"
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Down Arrow */}
      <Button
        onClick={onNextButtonClick}
        disabled={nextBtnDisabled}
        variant="ghost"
        size="icon"
        className="w-8 h-8 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors shrink-0 z-10"
        aria-label="Next variant"
      >
        <ChevronDown className="w-5 h-5" />
      </Button>
    </div>
  );
}

interface ProductImageDisplayProps {
  product: any;
  selectedVariant?: any;
  selectedVariantName?: string | null;
  isActive?: boolean;
}

function ProductImageDisplay({
  product,
  selectedVariant,
}: ProductImageDisplayProps) {
  const image = selectedVariant?.image || product?.featuredImage;
  
  if (!image) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p>No image available</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center">
      <Image
        alt={image.altText || product.title || 'Product image'}
        data={image}
        className="w-full h-auto object-contain max-h-[50vh]"
        sizes="(max-width: 768px) 100vw, 500px"
      />
    </div>
  );
}
