import { useEffect, useRef, useState } from "react";

export function useCountUp(
  endValue: number,
  duration: number = 450,
  animate: boolean = true
): number {
  const [displayValue, setDisplayValue] = useState(endValue);
  const displayValueRef = useRef(endValue);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    const startValue = displayValueRef.current;

    if (!animate || duration <= 0 || startValue === endValue) {
      displayValueRef.current = endValue;
      setDisplayValue(endValue);
      return;
    }

    let startTime: number | null = null;
    const isIntTransition =
      Number.isInteger(startValue) && Number.isInteger(endValue);

    const animateFrame = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      if (progress >= 1) {
        displayValueRef.current = endValue;
        setDisplayValue(endValue);
        frameRef.current = null;
        return;
      }

      // Easing function (ease-out cubic)
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const rawValue = startValue + (endValue - startValue) * easedProgress;
      const currentValue = isIntTransition
        ? Math.round(rawValue)
        : Math.round(rawValue * 100) / 100;

      displayValueRef.current = currentValue;
      setDisplayValue(currentValue);

      frameRef.current = requestAnimationFrame(animateFrame);
    };

    frameRef.current = requestAnimationFrame(animateFrame);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [endValue, duration, animate]);

  return displayValue;
}

export function formatNumber(num: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat("en-US", options).format(num);
}