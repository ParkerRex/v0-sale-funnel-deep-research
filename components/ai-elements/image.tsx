import type { Experimental_GeneratedImage } from "ai";
import NextImage from "next/image";
import { cn } from "@/lib/utils";

const DEFAULT_DIMENSION = 512;

export type ImageProps = Experimental_GeneratedImage & {
  className?: string;
  alt?: string;
  width?: number;
  height?: number;
};

export const Image = ({
  base64,
  uint8Array: _uint8Array,
  mediaType,
  className,
  alt,
  width = DEFAULT_DIMENSION,
  height = DEFAULT_DIMENSION,
}: ImageProps) => (
  <NextImage
    src={`data:${mediaType};base64,${base64}`}
    alt={alt ?? "Generated image"}
    width={width}
    height={height}
    unoptimized
    className={cn("h-auto max-w-full overflow-hidden rounded-md", className)}
  />
);
