import {Await, useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import {Suspense} from 'react';
import {ProductGallery} from '~/components/ProductGallery';

export const meta: Route.MetaFunction = () => {
  return [{title: 'Catalog'}];
};

export async function loader(args: Route.LoaderArgs) {
  return loadProductCatalog(args);
}

function loadProductCatalog({context}: Route.LoaderArgs) {
  const products = context.storefront
    .query(PRODUCTS_CATALOG_QUERY)
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  return {products};
}

export default function Catalog() {
  const data = useLoaderData<typeof loader>();
  return (
    <div className="catalog">
      <Suspense fallback={<div className="loading">Loading products...</div>}>
        <Await resolve={data.products}>
          {(response: any) => (
            <ProductGallery products={response?.products.nodes || []} />
          )}
        </Await>
      </Suspense>
    </div>
  );
}

const PRODUCTS_CATALOG_QUERY = `#graphql
  fragment ProductCatalog on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
    variants(first: 1) {
      nodes {
        id
      }
    }
  }
  query ProductsCatalog($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 50, sortKey: TITLE) {
      nodes {
        ...ProductCatalog
      }
    }
  }
` as const;
