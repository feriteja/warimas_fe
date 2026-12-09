"use client";

import Image, { ImageProps, StaticImageData } from "next/image";
import { useEffect, useState } from "react";
import placeHolder from "../public/images/placeholder-product.png";

type SafeImageProps = Omit<ImageProps, "src"> & {
  src?: ImageProps["src"] | null;
  fallbackSrc?: StaticImageData;
};

const BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmNGYxIi8+PC9zdmc+";

export function SafeImage({
  src,
  fallbackSrc = placeHolder,
  alt,
  placeholder,
  blurDataURL,
  ...props
}: SafeImageProps) {
  const resolvedInitial =
    typeof src === "string" && src.trim() === "" ? fallbackSrc : (src ?? fallbackSrc);
  const [imgSrc, setImgSrc] = useState<ImageProps["src"]>(resolvedInitial);

  useEffect(() => {
    const next =
      typeof src === "string" && src.trim() === "" ? fallbackSrc : (src ?? fallbackSrc);
    setImgSrc(next);
  }, [src, fallbackSrc]);

  const isStringSrc = typeof imgSrc === "string";

  return (
    <Image
      {...props}
      src={imgSrc}
      alt={alt}
      placeholder={placeholder ?? "blur"}
      blurDataURL={blurDataURL ?? (isStringSrc ? BLUR_DATA_URL : undefined)}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
    />
  );
}
