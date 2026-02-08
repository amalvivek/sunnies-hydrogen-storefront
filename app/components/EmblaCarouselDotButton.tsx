import React, {useCallback, useEffect, useState} from 'react';
import type {EmblaCarouselType} from 'embla-carousel';
import { Button } from '~/components/ui/button';

type UseDotButtonType = {
  selectedIndex: number;
  scrollSnaps: number[];
  onDotButtonClick: (index: number) => void;
};

export const useDotButton = (
  emblaApi: EmblaCarouselType | undefined,
): UseDotButtonType => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const onDotButtonClick = useCallback(
    (index: number) => {
      if (!emblaApi) return;
      emblaApi.scrollTo(index);
    },
    [emblaApi],
  );

  const onInit = useCallback((emblaApi: EmblaCarouselType) => {
    setScrollSnaps(emblaApi.scrollSnapList());
  }, []);

  const onSelect = useCallback((emblaApi: EmblaCarouselType) => {
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on('reInit', onInit).on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onInit, onSelect]);

  return {
    selectedIndex,
    scrollSnaps,
    onDotButtonClick,
  };
};

interface DotButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export const DotButton = ({ className, selected, ...props }: DotButtonProps) => {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={`w-2 h-2 rounded-full p-0 min-w-0 ${
        selected 
          ? 'bg-[#1a1a1a] hover:bg-[#1a1a1a]' 
          : 'bg-gray-300 hover:bg-gray-400'
      } ${className || ''}`}
      {...props}
    />
  );
};
