import { useEffect, useState } from "react";

export function useHtmlImage(url: string): HTMLImageElement | undefined {
  const [img, setImg] = useState<HTMLImageElement | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (!cancelled) setImg(image);
    };
    image.onerror = () => {
      if (!cancelled) setImg(undefined);
    };
    image.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);

  return img;
}
