import {useState, useEffect, useCallback, useRef} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import useEmblaCarousel from 'embla-carousel-react';
import {BuyNowButton} from './BuyNowButton';
import {AddToCartButton} from './AddToCartButton';
import {
  PrevButton,
  NextButton,
  usePrevNextButtons,
} from './EmblaCarouselArrowButtons';
import {DotButton, useDotButton} from './EmblaCarouselDotButton';

interface ProductGalleryProps {
  products: any[];
}

export function ProductGallery({products}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Embla carousel for horizontal product scrolling with loop
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
    containScroll: false,
  });

  const {selectedIndex, scrollSnaps, onDotButtonClick} = useDotButton(emblaApi);
  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  // Sync activeIndex with embla selected index
  useEffect(() => {
    setActiveIndex(selectedIndex);
  }, [selectedIndex]);

  // Handle URL hash deeplinking
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash && emblaApi) {
      const productIndex = products.findIndex(
        (p) =>
          p.handle === hash ||
          p.title?.toLowerCase().replace(/\s+/g, '-') === hash,
      );
      if (productIndex >= 0) {
        emblaApi.scrollTo(productIndex);
      }
    }
  }, [products, emblaApi]);

  // Update URL hash when slide changes
  useEffect(() => {
    if (activeIndex >= 0 && activeIndex < products.length) {
      const product = products[activeIndex];
      if (product?.handle) {
        window.history.replaceState(null, '', `#${product.handle}`);
      }
    }
  }, [activeIndex, products]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNextButtonClick();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrevButtonClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNextButtonClick, onPrevButtonClick]);

  if (products.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p>No products available</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-white">
      {/* Embla Viewport */}
      <div className="embla__viewport h-full" ref={emblaRef}>
        <div className="embla__container h-full">
          {products.map((product, index) => (
            <GalleryItem
              key={product.id}
              product={product}
              index={index}
              isActive={index === activeIndex}
            />
          ))}
        </div>
      </div>

      {/* Embla Controls */}
      <div className="embla__controls">
        {/* Navigation Buttons */}
        <div className="embla__buttons">
          <PrevButton onClick={onPrevButtonClick} disabled={prevBtnDisabled} />
          <NextButton onClick={onNextButtonClick} disabled={nextBtnDisabled} />
        </div>

        {/* Dot Indicators */}
        <div className="embla__dots">
          {scrollSnaps.map((_, index) => (
            <DotButton
              key={index}
              onClick={() => onDotButtonClick(index)}
              className={'embla__dot'.concat(
                index === selectedIndex ? ' embla__dot--selected' : '',
              )}
              aria-label={`Go to product ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface GalleryItemProps {
  product: any;
  index: number;
  isActive: boolean;
}

function GalleryItem({product, index, isActive}: GalleryItemProps) {
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants?.nodes?.[0] || null,
  );

  const hasMultipleVariants = product.variants?.nodes?.length > 1;

  // Get the image to display (variant image or product featured image)
  const displayImage =
    selectedVariant?.image || product.featuredImage;

  return (
    <div
      className="embla__slide flex flex-col items-center relative bg-white overflow-hidden"
      data-product-handle={product.handle}
    >
      {/* Title - First */}
      <h2 className="text-xl m-0 font-semibold text-[#1a1a1a] mt-4 px-4 text-center shrink-0">
        {product.title}
      </h2>

      {/* Price - Second */}
      <div className="text-[1.1rem] m-0 text-[#555] font-medium mt-2 shrink-0">
        <Money
          data={
            selectedVariant?.price || product.priceRange.minVariantPrice
          }
        />
      </div>

      {/* Variant Selector - Vertical Scroll (if multiple variants) */}
      {hasMultipleVariants && (
        <VariantSelector
          variants={product.variants.nodes}
          selectedVariant={selectedVariant}
          onSelectVariant={setSelectedVariant}
        />
      )}

      {/* Image - Third */}
      <div className="flex-1 w-full flex items-center justify-center overflow-hidden bg-white px-4 py-4 min-h-0">
        {displayImage && (
          <Image
            alt={displayImage.altText || product.title}
            data={displayImage}
            className="w-full h-full object-contain shadow-none filter-none"
            sizes="100vw"
          />
        )}
      </div>

      {/* Buy Now Button - Fourth */}
      <div className="w-full max-w-[400px] px-8 mb-3 shrink-0">
        <BuyNowButton variantId={selectedVariant?.id || ''}>
          <span className="block w-full">Buy Now</span>
        </BuyNowButton>
      </div>

      {/* Add to Cart Button - Fifth */}
      <div className="w-full max-w-[400px] px-8 mb-6 shrink-0">
        <AddToCartButton
          lines={[
            {
              merchandiseId: selectedVariant?.id || '',
              quantity: 1,
            },
          ]}
        >
          <span className="block w-full">Add to Cart</span>
        </AddToCartButton>
      </div>
    </div>
  );
}

// Variant Selector Component with embla vertical carousel
interface VariantSelectorProps {
  variants: any[];
  selectedVariant: any;
  onSelectVariant: (variant: any) => void;
}

function VariantSelector({
  variants,
  selectedVariant,
  onSelectVariant,
}: VariantSelectorProps) {
  // Embla carousel for vertical variant scrolling with loop
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    axis: 'y',
    align: 'start',
    containScroll: false,
  });

  const {selectedIndex, scrollSnaps, onDotButtonClick} =
    useDotButton(emblaApi);
  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  // Track if we're currently syncing to prevent circular updates
  const isSyncing = useRef(false);

  // Update selected variant when embla scrolls (only if different)
  useEffect(() => {
    if (emblaApi && variants[selectedIndex] && !isSyncing.current) {
      const variantAtIndex = variants[selectedIndex];
      if (variantAtIndex.id !== selectedVariant?.id) {
        isSyncing.current = true;
        onSelectVariant(variantAtIndex);
        // Reset flag after render
        setTimeout(() => {
          isSyncing.current = false;
        }, 0);
      }
    }
  }, [selectedIndex, emblaApi, variants, selectedVariant, onSelectVariant]);

  // Scroll to selected variant when variant changes externally
  useEffect(() => {
    if (emblaApi && selectedVariant && !isSyncing.current) {
      const variantIndex = variants.findIndex(
        (v) => v.id === selectedVariant.id,
      );
      if (variantIndex !== -1 && variantIndex !== selectedIndex) {
        isSyncing.current = true;
        emblaApi.scrollTo(variantIndex);
        // Reset flag after render
        setTimeout(() => {
          isSyncing.current = false;
        }, 0);
      }
    }
  }, [selectedVariant, emblaApi, variants, selectedIndex]);

  // Format variant title for display
  const formatVariantTitle = (variant: any) => {
    if (!variant.title || variant.title === 'Default Title') {
      return 'Default';
    }
    return variant.title;
  };

  return (
    <div className="w-full max-w-[400px] px-8 mt-3 shrink-0">
      {/* Vertical Embla Carousel */}
      <div className="embla__viewport--vertical" ref={emblaRef}>
        <div className="embla__container--vertical">
          {variants.map((variant) => (
            <div
              key={variant.id}
              className="embla__slide--vertical flex items-center justify-center"
            >
              <button
                onClick={() => {
                  onSelectVariant(variant);
                  const variantIndex = variants.findIndex(
                    (v) => v.id === variant.id,
                  );
                  if (variantIndex !== -1 && emblaApi) {
                    emblaApi.scrollTo(variantIndex);
                  }
                }}
                className={`py-2 px-4 rounded-full text-sm font-medium transition-all duration-200 border-2 whitespace-nowrap ${
                  selectedVariant?.id === variant.id
                    ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]'
                    : 'bg-white text-[#333] border-gray-300 hover:border-gray-400'
                } ${!variant.availableForSale ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={!variant.availableForSale}
              >
                {formatVariantTitle(variant)}
                {!variant.availableForSale && ' (Sold Out)'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Vertical Carousel Controls */}
      <div className="embla__controls--vertical">
        <PrevButton
          onClick={onPrevButtonClick}
          disabled={prevBtnDisabled}
          className="embla__button--vertical"
        />
        <div className="embla__dots--vertical">
          {scrollSnaps.map((_, index) => (
            <DotButton
              key={index}
              onClick={() => onDotButtonClick(index)}
              className={'embla__dot--vertical'.concat(
                index === selectedIndex ? ' embla__dot--selected' : '',
              )}
              aria-label={`Go to variant ${index + 1}`}
            />
          ))}
        </div>
        <NextButton
          onClick={onNextButtonClick}
          disabled={nextBtnDisabled}
          className="embla__button--vertical"
        />
      </div>
    </div>
  );
}
