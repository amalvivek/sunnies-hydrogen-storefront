import {useState, useRef, useEffect, forwardRef} from 'react';
import {Image, Money} from '@shopify/hydrogen';
import {BuyNowButton} from './BuyNowButton';
import {AddToCartButton} from './AddToCartButton';

interface ProductGalleryProps {
  products: any[];
}

export function ProductGallery({products}: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const productRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Handle URL hash deeplinking
  useEffect(() => {
    const hash = window.location.hash.slice(1); // Remove the #
    if (hash) {
      const productIndex = products.findIndex(
        (p) => p.handle === hash || p.title?.toLowerCase().replace(/\s+/g, '-') === hash
      );
      if (productIndex >= 0) {
        setActiveIndex(productIndex);
        // Scroll to the product after a short delay to ensure rendering
        setTimeout(() => {
          productRefs.current[productIndex]?.scrollIntoView({
            behavior: 'auto',
            block: 'start',
            inline: 'start',
          });
        }, 100);
      }
    }
  }, [products]);

  const scrollToProduct = (index: number) => {
    productRefs.current[index]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
      inline: 'start',
    });
    setActiveIndex(index);
    // Update URL hash
    const product = products[index];
    if (product?.handle) {
      window.history.replaceState(null, '', `#${product.handle}`);
    }
  };

  // Update active index on scroll
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;

    const scrollLeft = scrollContainerRef.current.scrollLeft;
    const viewportWidth = window.innerWidth;
    const newIndex = Math.round(scrollLeft / viewportWidth);

    if (newIndex !== activeIndex && newIndex >= 0 && newIndex < products.length) {
      setActiveIndex(newIndex);
      // Update URL hash when scrolling
      const product = products[newIndex];
      if (product?.handle) {
        window.history.replaceState(null, '', `#${product.handle}`);
      }
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [activeIndex, products, handleScroll]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIndex = activeIndex + 1;
        if (nextIndex < products.length) {
          scrollToProduct(nextIndex);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIndex = activeIndex - 1;
        if (prevIndex >= 0) {
          scrollToProduct(prevIndex);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, products.length, scrollToProduct]);

  return (
    <div className="relative w-full h-[calc(100vh-var(--header-height))] overflow-hidden bg-white">
      {/* Scrollable container */}
      <div
        ref={scrollContainerRef}
        className="flex w-full h-full overflow-x-scroll snap-x snap-mandatory scrollbar-hide"
      >
        {products.map((product, index) => (
          <GalleryItem
            key={product.id}
            product={product}
            index={index}
            totalProducts={products.length}
            activeIndex={activeIndex}
            onDotClick={scrollToProduct}
            ref={(el) => {
              productRefs.current[index] = el;
            }}
          />
        ))}
      </div>
    </div>
  );
}

interface GalleryItemProps {
  product: any;
  index: number;
  totalProducts: number;
  activeIndex: number;
  onDotClick: (index: number) => void;
}

const GalleryItem = forwardRef<HTMLDivElement, GalleryItemProps>(
  ({product, index, totalProducts, activeIndex, onDotClick}, ref) => {
    const image = product.featuredImage;
    const variantId = product.variants?.nodes?.[0]?.id || '';

    return (
      <div
        ref={ref}
        className="flex-none w-screen h-[calc(100vh-var(--header-height))] snap-start flex flex-col items-center justify-start relative bg-white"
        data-product-handle={product.handle}
      >
        <div className="w-full h-3/4 flex items-center justify-center overflow-hidden bg-white">
          {image && (
            <Image
              alt={image.altText || product.title}
              data={image}
              className="w-full h-full object-contain shadow-none filter-none"
              sizes="100vw"
            />
          )}
        </div>

        {/* Navigation dots inside each item */}
        <div className="absolute bottom-[280px] left-1/2 -translate-x-1/2 flex gap-3 z-10">
          {Array.from({length: totalProducts}).map((_, dotIndex) => (
            <button
              key={`nav-${product.id}-${dotIndex}`}
              className={`w-2.5 h-2.5 rounded-full border-2 border-[#333] bg-transparent p-0 cursor-pointer transition-all duration-300 ease hover:bg-[rgba(51,51,51,0.5)] ${
                activeIndex === dotIndex ? 'bg-[#333]' : ''
              }`}
              onClick={() => onDotClick(dotIndex)}
              aria-label={`Go to product ${dotIndex + 1}`}
            />
          ))}
        </div>

        <div className="relative w-full px-8 py-6 bg-white text-[#333] text-center flex flex-col items-center gap-3">
          <h2 className="text-xl m-0 font-semibold text-[#1a1a1a]">
            {product.title}
          </h2>
          <div className="text-[1.1rem] m-0 text-[#555] font-medium">
            <Money data={product.priceRange.minVariantPrice} />
          </div>

          <div className="flex flex-col items-center gap-3 w-full max-w-[400px] mt-2">
            <BuyNowButton variantId={variantId}>
              <span className="block w-full">Buy Now</span>
            </BuyNowButton>
            <AddToCartButton
              lines={[
                {
                  merchandiseId: variantId,
                  quantity: 1,
                },
              ]}
            >
              <span className="block w-full">Add to Cart</span>
            </AddToCartButton>
          </div>
        </div>
      </div>
    );
  }
);

GalleryItem.displayName = 'GalleryItem';
