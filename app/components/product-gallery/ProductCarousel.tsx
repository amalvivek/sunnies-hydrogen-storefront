import { Image } from '@shopify/hydrogen';
import { Button } from '~/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { EmblaViewportRefType } from 'embla-carousel-react';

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
}: ProductCarouselProps) {
  return (
    <div className="flex-1 flex relative min-h-0">
      {/* Main Product Image Carousel */}
      <div className="flex-1" ref={emblaRef}>
        <div className="flex h-full items-center">
          {products.map((product, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={product.id}
                className="flex-[0_0_85%] min-w-0 flex items-center justify-center px-4"
              >
                <div
                  className={[
                    'relative w-full h-full flex items-center justify-center',
                    'transition-all duration-500 ease-out',
                    isActive
                      ? 'opacity-100 scale-100'
                      : 'opacity-50 scale-90',
                  ].join(' ')}
                >
                  <ProductImageDisplay
                    product={product}
                    selectedVariant={selectedVariants[product.id]}
                    selectedVariantName={selectedVariantName}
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

interface ProductImageDisplayProps {
  product: any;
  selectedVariant?: any;
  selectedVariantName?: string | null;
}

function ProductImageDisplay({ product, selectedVariant, selectedVariantName }: ProductImageDisplayProps) {
  // First try the explicitly selected variant
  // Then try to match by variant name (sticky selection)
  // Finally fall back to the first variant
  const variants = product.variants?.nodes || [];
  let variant = selectedVariant;

  if (!variant && selectedVariantName) {
    variant = variants.find((v: any) => v.title === selectedVariantName);
  }

  if (!variant) {
    variant = variants[0];
  }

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
