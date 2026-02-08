import type {ComponentPropsWithRef} from 'react';
import React, {useCallback, useEffect, useState} from 'react';
import type {EmblaCarouselType} from 'embla-carousel';
import { Button } from '~/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type UsePrevNextButtonsType = {
  prevBtnDisabled: boolean;
  nextBtnDisabled: boolean;
  onPrevButtonClick: () => void;
  onNextButtonClick: () => void;
};

export const usePrevNextButtons = (
  emblaApi: EmblaCarouselType | undefined,
): UsePrevNextButtonsType => {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);

  const onPrevButtonClick = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollPrev();
  }, [emblaApi]);

  const onNextButtonClick = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollNext();
  }, [emblaApi]);

  const onSelect = useCallback((emblaApi: EmblaCarouselType) => {
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onSelect]);

  return {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  };
};

type PropType = ComponentPropsWithRef<typeof Button>;

export const PrevButton = ({ className, disabled, ...props }: PropType) => {
  return (
    <Button
      variant="outline"
      size="icon"
      disabled={disabled}
      className={`rounded-full ${className || ''}`}
      {...props}
    >
      <ChevronLeft className="w-5 h-5" />
    </Button>
  );
};

export const NextButton = ({ className, disabled, ...props }: PropType) => {
  return (
    <Button
      variant="outline"
      size="icon"
      disabled={disabled}
      className={`rounded-full ${className || ''}`}
      {...props}
    >
      <ChevronRight className="w-5 h-5" />
    </Button>
  );
};
