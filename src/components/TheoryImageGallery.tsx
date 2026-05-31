import type { TheoryImage } from "../types";

interface TheoryImageGalleryProps {
  images: TheoryImage[];
  compact?: boolean;
}

export function TheoryImageGallery({ images, compact = false }: TheoryImageGalleryProps) {
  if (!images.length) {
    return null;
  }

  return (
    <div className={compact ? "theory-images compact" : "theory-images"}>
      {images.map((image) => (
        <figure className="theory-image" key={image.src}>
          <img loading="lazy" src={image.src} alt={image.alt} />
          <figcaption>{image.caption}</figcaption>
          {image.transcription && <strong className="image-transcription">{image.transcription}</strong>}
        </figure>
      ))}
    </div>
  );
}
