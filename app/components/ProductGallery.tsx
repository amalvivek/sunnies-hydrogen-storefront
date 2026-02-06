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
  }, [activeIndex, products]);

  return (
    <div className="product-gallery">
      {/* Scrollable container */}
      <div ref={scrollContainerRef} className="gallery-container">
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
      <div ref={ref} className="gallery-item" data-product-handle={product.handle}>
        <div className="gallery-image-container">
          {image && (
            <Image
              alt={image.altText || product.title}
              data={image}
              className="gallery-image"
              sizes="100vw"
            />
          )}
        </div>

        {/* Navigation dots inside each item */}
        <div className="gallery-nav">
          {Array.from({length: totalProducts}).map((_, dotIndex) => (
            <button
              key={`nav-${product.id}-${dotIndex}`}
              className={`gallery-dot ${activeIndex === dotIndex ? 'active' : ''}`}
              onClick={() => onDotClick(dotIndex)}
              aria-label={`Go to product ${dotIndex + 1}`}
            />
          ))}
        </div>

        <div className="gallery-details">
          <h2 className="gallery-title">{product.title}</h2>
          <div className="gallery-price">
            <Money data={product.priceRange.minVariantPrice} />
          </div>

          <div className="gallery-actions">
            <BuyNowButton variantId={variantId}>
              <span className="buy-now-button">Buy Now</span>
            </BuyNowButton>
            <AddToCartButton
              lines={[
                {
                  merchandiseId: variantId,
                  quantity: 1,
                },
              ]}
            >
              <span className="add-to-cart-button">Add to Cart</span>
            </AddToCartButton>
          </div>
        </div>
      </div>
    );
  }
);

GalleryItem.displayName = 'GalleryItem';
