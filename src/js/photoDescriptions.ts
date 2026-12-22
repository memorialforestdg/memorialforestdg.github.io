import type { ImageMetadata } from "astro";
import descriptions from "../meta/albums/photo-descriptions.json";

/**
 * Alt text for album photos, from src/meta/albums/photo-descriptions.json.
 * Some photos are in several albums: `photos` lists every copy, so that each
 * description is only written once.
 */
const altByPhoto = new Map(
  descriptions.flatMap(({ alt, photos }) =>
    photos.map((photo): [string, string] => [photo, alt]),
  ),
);

/**
 * @param {ImageMetadata} image
 * @returns {string | undefined} - The description, if the photo has one.
 */
export function getPhotoDescription(image: ImageMetadata): string | undefined {
  // In a build, src is the finished file name. Astro keeps the original's path in fsPath.
  const { fsPath } = image as ImageMetadata & { fsPath?: string };
  const photo = decodeURIComponent(fsPath ?? image.src)
    .replace(/\?.*$/, "")
    .split("/content/albums/")[1];
  return photo ? altByPhoto.get(photo) : undefined;
}
