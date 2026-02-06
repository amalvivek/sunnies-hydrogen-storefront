import {BuyNowButton as ShopifyBuyNowButton} from '@shopify/hydrogen-react';
import {forwardRef} from 'react';

interface BuyNowButtonProps {
  children: React.ReactNode;
  variantId: string;
  quantity?: number;
  disabled?: boolean;
  attributes?: {key: string; value: string}[];
  sellingPlanId?: string;
  onClick?: (event?: React.MouseEvent<HTMLButtonElement, MouseEvent>) => boolean | void;
}

export const BuyNowButton = forwardRef<HTMLButtonElement, BuyNowButtonProps>(
  function BuyNowButton(
    {
      children,
      variantId,
      quantity = 1,
      disabled,
      attributes,
      sellingPlanId,
      onClick,
    }: BuyNowButtonProps,
    ref,
  ) {
    if (!variantId) {
      return null;
    }

    return (
      <ShopifyBuyNowButton
        variantId={variantId}
        quantity={quantity}
        attributes={attributes}
        sellingPlanId={sellingPlanId}
        onClick={onClick}
        buttonRef={ref}
        disabled={disabled}
      >
        {children}
      </ShopifyBuyNowButton>
    );
  },
);
