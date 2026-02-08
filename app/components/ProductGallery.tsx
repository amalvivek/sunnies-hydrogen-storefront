import {useState, useEffect, useCallback} from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import {
  ProductInfo,
  ProductCarousel,
  ThumbnailCarousel,
  ProductGalleryActions,
} from './product-gallery';
import {useDotButton} from './EmblaCarouselDotButton';
import {usePrevNextButtons} from './EmblaCarouselArrowButtons';

interface ProductGalleryProps {
  products: any[];
}

export function ProductGallery({products}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, any>>(
    {},
  );

  // Embla carousel for horizontal product scrolling with loop
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center',
    containScroll: false,
  });

  // Embla carousel for vertical product thumbnail scrolling
  const [thumbEmblaRef, thumbEmblaApi] = useEmblaCarousel({
    loop: true,
    axis: 'y',
    align: 'start',
    containScroll: false,
    dragFree: false,
  });

  const {selectedIndex, scrollSnaps, onDotButtonClick} = useDotButton(emblaApi);
  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  const {
    prevBtnDisabled: thumbPrevDisabled,
    nextBtnDisabled: thumbNextDisabled,
    onPrevButtonClick: onThumbPrevClick,
    onNextButtonClick: onThumbNextClick,
  } = usePrevNextButtons(thumbEmblaApi);

  // Sync activeIndex with embla selected index
  useEffect(() => {
    setActiveIndex(selectedIndex);
  }, [selectedIndex]);

  // Sync thumbnail carousel with main carousel
  useEffect(() => {
    if (thumbEmblaApi) {
      thumbEmblaApi.scrollTo(selectedIndex);
    }
  }, [selectedIndex, thumbEmblaApi]);

  // Handle URL hash deeplinking
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash && emblaApi) {
      // Parse hash format: handle-variant-title or just handle
      const [productHandle] = hash.split('-');
      const productIndex = products.findIndex(
        (p) =>
          p.handle === productHandle ||
          p.handle === hash ||
          p.title?.toLowerCase().replace(/\s+/g, '-') === productHandle,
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
      const variant = selectedVariants[product?.id];
      if (product?.handle) {
        const variantSuffix = variant?.title && variant.title !== 'Default Title'
          ? `-${variant.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`
          : '';
        const currentPath = window.location.pathname;
        window.history.replaceState(null, '', `${currentPath}#${product.handle}${variantSuffix}`);
      }
    }
  }, [activeIndex, products, selectedVariants]);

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

  // Get current product
  const currentProduct = products[activeIndex] || products[0];

  // Get selected variant for current product
  const currentSelectedVariant =
    selectedVariants[currentProduct?.id] ||
    currentProduct?.variants?.nodes?.[0] ||
    null;

  // Handle variant selection
  const handleVariantSelect = useCallback(
    (productId: string, variant: any) => {
      setSelectedVariants((prev) => ({
        ...prev,
        [productId]: variant,
      }));
    },
    [],
  );

  // Handle thumbnail click
  const handleThumbnailClick = useCallback(
    (index: number) => {
      if (emblaApi) {
        emblaApi.scrollTo(index);
      }
    },
    [emblaApi],
  );

  if (products.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p>No products available</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-white flex flex-col">
      {/* Top Section - Product Info */}
      <ProductInfo
        product={currentProduct}
        selectedVariant={currentSelectedVariant}
        variants={currentProduct?.variants?.nodes || []}
        onSelectVariant={(variant) =>
          handleVariantSelect(currentProduct.id, variant)
        }
      />

      {/* Main Content Area */}
      <div className="flex-1 flex relative min-h-0">
        {/* Main Product Carousel */}
        <ProductCarousel
          products={products}
          selectedVariants={selectedVariants}
          emblaRef={emblaRef}
          onPrevClick={onPrevButtonClick}
          onNextClick={onNextButtonClick}
          prevDisabled={prevBtnDisabled}
          nextDisabled={nextBtnDisabled}
        />

        {/* Right Side - Vertical Product Thumbnails */}
        {/* <ThumbnailCarousel
          products={products}
          activeIndex={activeIndex}
          thumbEmblaRef={thumbEmblaRef}
          onThumbClick={handleThumbnailClick}
          onPrevClick={onThumbPrevClick}
          onNextClick={onThumbNextClick}
          prevDisabled={thumbPrevDisabled}
          nextDisabled={thumbNextDisabled}
        /> */}
      </div>

      {/* Bottom Section - Actions */}
      <ProductGalleryActions
        selectedVariant={currentSelectedVariant}
        scrollSnaps={scrollSnaps}
        selectedIndex={selectedIndex}
        onDotClick={onDotButtonClick}
      />
    </div>
  );
}
