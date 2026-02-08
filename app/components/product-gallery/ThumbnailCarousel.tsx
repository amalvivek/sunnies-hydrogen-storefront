import { Image } from '@shopify/hydrogen';
import { Button } from '~/components/ui/button';
import { ChevronUp, ChevronDown } from 'lucide-react';
import type { EmblaViewportRefType } from 'embla-carousel-react';

interface ThumbnailCarouselProps {
  products: any[];
  activeIndex: number;
  thumbEmblaRef: EmblaViewportRefType;
  onThumbClick: (index: number) => void;
  onPrevClick: () => void;
  onNextClick: () => void;
  prevDisabled: boolean;
  nextDisabled: boolean;
}

export function ThumbnailCarousel({
  products,
  activeIndex,
  thumbEmblaRef,
  onThumbClick,
  onPrevClick,
  onNextClick,
  prevDisabled,
  nextDisabled,
}: ThumbnailCarouselProps) {
  return (
    <div className="w-20 shrink-0 flex flex-col items-center py-4 mr-4">
      {/* Up Arrow */}
      <Button
        onClick={onPrevClick}
        disabled={prevDisabled}
        variant="ghost"
        size="icon"
        className="w-8 h-8 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors"
        aria-label="Previous product"
      >
        <ChevronUp className="w-5 h-5" />
      </Button>

      {/* Thumbnail Carousel */}
      <div
        className="flex-1 overflow-hidden w-16 min-h-[200px]"
        ref={thumbEmblaRef}
      >
        <div className="flex flex-col">
          {products.map((product, index) => (
            <ThumbnailItem
              key={product.id}
              product={product}
              index={index}
              isActive={index === activeIndex}
              onClick={() => onThumbClick(index)}
            />
          ))}
        </div>
      </div>

      {/* Down Arrow */}
      <Button
        onClick={onNextClick}
        disabled={nextDisabled}
        variant="ghost"
        size="icon"
        className="w-8 h-8 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors"
        aria-label="Next product"
      >
        <ChevronDown className="w-5 h-5" />
      </Button>
    </div>
  );
}

interface ThumbnailItemProps {
  product: any;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

function ThumbnailItem({ product, isActive, onClick }: ThumbnailItemProps) {
  const thumbnailImage = product.featuredImage;

  return (
    <div className="flex-[0_0_auto] py-2 flex justify-center">
      <Button
        onClick={onClick}
        variant="ghost"
        size="icon"
        className={`w-12 h-12 rounded-full overflow-hidden border-2 p-0 transition-all ${
          isActive
            ? 'border-[#1a1a1a] ring-2 ring-gray-200 hover:bg-transparent'
            : 'border-gray-200 hover:border-gray-400 hover:bg-transparent'
        }`}
        aria-label={`View ${product.title}`}
      >
        {thumbnailImage ? (
          <Image
            alt={product.title}
            data={thumbnailImage}
            className="w-full h-full object-cover"
            sizes="48px"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">
            {product.title?.charAt(0) || '?'}
          </div>
        )}
      </Button>
    </div>
  );
}
