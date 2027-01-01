import { INTERSECTION_THRESHOLD } from "@/shared/config/constants";
import { useEffect, useRef } from "react";

export function useInfiniteScroll(enabled: boolean, onLoadMore: () => void) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || !ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onLoadMore();
      },
      { threshold: INTERSECTION_THRESHOLD }
    );
    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [enabled, onLoadMore]);

  return ref;
}
