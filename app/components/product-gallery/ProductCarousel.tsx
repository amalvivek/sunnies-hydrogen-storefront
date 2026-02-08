import { Image } from '@shopify/hydrogen';
import { Button } from '~/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { EmblaViewportRefType } from 'embla-carousel-react';

interface ProductCarouselProps {
  products: any[];
  selectedVariants: Record<string, any>;
  emblaRef: EmblaViewportRefType;
  onPrevClick: () => void;
  onNextClick: () => void;
  prevDisabled: boolean;
  nextDisabled: boolean;
}

export function ProductCarousel({
  products,
  selectedVariants,
  emblaRef,
  onPrevClick,
  onNextClick,
  prevDisabled,
  nextDisabled,
}: ProductCarouselProps) {
  return (
    <div className="flex-1 flex relative min-h-0">
      {/* Left Arrow */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
        <Button
          onClick={onPrevClick}
          disabled={prevDisabled}
          variant="outline"
          size="icon"
          className="w-12 h-12 rounded-full bg-white/80 shadow-md hover:bg-white transition-colors"
          aria-label="Previous product"
        >
          <ChevronLeft className="w-6 h-6" />
        </Button>
      </div>

      {/* Main Product Image Carousel */}
      <div className="flex-1 overflow-hidden" ref={emblaRef}>
        <div className="flex h-full">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex-[0_0_100%] min-w-0 flex items-center justify-center px-16"
            >
              <div className="relative w-full max-w-lg flex items-center justify-center">
                <ProductImageDisplay
                  product={product}
                  selectedVariant={selectedVariants[product.id]}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Arrow */}
      <div className="absolute right-20 top-1/2 -translate-y-1/2 z-10">
        <Button
          onClick={onNextClick}
          disabled={nextDisabled}
          variant="outline"
          size="icon"
          className="w-12 h-12 rounded-full bg-white/80 shadow-md hover:bg-white transition-colors"
          aria-label="Next product"
        >
          <ChevronRight className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
}

interface ProductImageDisplayProps {
  product: any;
  selectedVariant?: any;
}

function ProductImageDisplay({ product, selectedVariant }: ProductImageDisplayProps) {
  const variant = selectedVariant || product.variants?.nodes?.[0];
  const displayImage = variant?.image || product.featuredImage;

  if (!displayImage) return null;

  return (
    <Image
      alt={displayImage.altText || product.title}
      data={displayImage}
      className="w-full h-auto object-contain max-h-[50vh]"
      sizes="(max-width: 768px) 100vw, 600px"
    />
  );
}
