import type { ImageMetadata } from "astro";
import descriptions from "../meta/albums/photo-descriptions.json";

interface PhotoText {
  /** Describes the photo for people who can't see it. */
  alt: string;
  /** Shown under the enlarged photo. Anything it says must also be in `alt`. */
  caption?: string;
}

/**
 * Text for album photos, from src/meta/albums/photo-descriptions.json.
 * Some photos are in several albums: `photos` lists every copy, so that each
 * description is only written once.
 */
const textByPhoto = new Map(
  descriptions.flatMap(({ photos, ...text }) =>
    photos.map((photo): [string, PhotoText] => [photo, text]),
  ),
);

/**
 * @param {ImageMetadata} image
 * @returns {PhotoText | undefined} - The photo's text, if it has any.
 */
export function getPhotoText(image: ImageMetadata): PhotoText | undefined {
  // In a build, src is the finished file name. Astro keeps the original's path in fsPath.
  const { fsPath } = image as ImageMetadata & { fsPath?: string };
  const photo = decodeURIComponent(fsPath ?? image.src)
    .replace(/\?.*$/, "")
    .split("/content/albums/")[1];
  return photo ? textByPhoto.get(photo) : undefined;
}
