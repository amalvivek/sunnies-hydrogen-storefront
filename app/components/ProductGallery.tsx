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

  const scrollToProduct = (index: number) => {
    productRefs.current[index]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
      inline: 'start',
    });
    setActiveIndex(index);
  };

  // Update active index on scroll
  const handleScroll = () => {
    if (!scrollContainerRef.current) return;

    const scrollLeft = scrollContainerRef.current.scrollLeft;
    const viewportWidth = window.innerWidth;
    const newIndex = Math.round(scrollLeft / viewportWidth);

    setActiveIndex(newIndex);
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  return (
    <div className="product-gallery">
      {/* Navigation dots */}
      <div className="gallery-nav">
        {products.map((product, index) => (
          <button
            key={`nav-${product.id ?? index}`}
            className={`gallery-dot ${activeIndex === index ? 'active' : ''}`}
            onClick={() => scrollToProduct(index)}
            aria-label={`Go to product ${index + 1}`}
          />
        ))}
      </div>

      {/* Scrollable container */}
      <div ref={scrollContainerRef} className="gallery-container">
        {products.map((product, index) => (
          <GalleryItem
            key={product.id}
            product={product}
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
}

const GalleryItem = forwardRef<HTMLDivElement, GalleryItemProps>(
  ({product}, ref) => {
    const image = product.featuredImage;
    const variantId = product.variants?.nodes?.[0]?.id || '';

    return (
      <div ref={ref} className="gallery-item">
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

        <div className="gallery-details">
          <h2 className="gallery-title">{product.title}</h2>
          <p className="gallery-price">
            <Money data={product.priceRange.minVariantPrice} />
          </p>

          <div className="gallery-actions">
            <BuyNowButton variantId={variantId}>
              Buy Now
            </BuyNowButton>
            <AddToCartButton
              lines={[
                {
                  merchandiseId: variantId,
                  quantity: 1,
                },
              ]}
            >
              Add to Cart
            </AddToCartButton>
          </div>
        </div>
      </div>
    );
  }
);

GalleryItem.displayName = 'GalleryItem';
