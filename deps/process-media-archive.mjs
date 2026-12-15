import { extractMetadataToJsonFile } from 'exif-extract'
import { fileURLToPath } from 'url'
import path from 'path'

/**
 * NOTE: there is some unevenness in ExifTool/Adobe Bridge, and how they handle some tags on video files.
 * For example .mp4 files don't have a Keywords tag, and instead ExifTool/Adobe Bridge will write to the 'Subject' tag instead.
 * We could normalize this in our script (ie massage json output) however the behavior appears consistent
 * between ExifTool and Bridge for all file types, regardless of support for the "keyword" tag.
 *
 * See the table of Adobe Bridge fields in the exif-extract README for which tags work with which file types:
 * https://github.com/bnjmnrsh/exif-extract#exif-keys-populated-by-adobe-bridge
 *
 * Tags that a file doesn't have are left out of the output. To use a fallback value instead, pass an object,
 * e.g. { Credit: 'Remembering Together' }. Don't use placeholder text: the gallery uses AltTextAccessibility and
 * Description as the alt text for images.
 */

// Get the directory path of the current module
// We don't have access to __dirname in ES module mode, so we need to reconstruct it.
const rootDir = path.dirname(fileURLToPath(import.meta.url))

// The relative (or absolute) location of the source images
const sourceDir = '../src/media-archive'

// Convert the relative path to an absolute path
const srcDir = path.join(rootDir, sourceDir)

// The relative location of the output JSON file
const outputPath = '../src/content/media-archive/media-archive.json'

// The file types to include, defaults to ['.jpg', '.jpeg']
const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.mp3', '.mp4']

// The EXIF fields to extract from media files
const tagOptions = [
  'Creator',
  'AuthorsPosition',

  'CreatorContactInfo',
  'CreatorAddress',
  'CreatorCity',
  'CreatorRegion',
  'CreatorPostalCode',
  'CreatorCountry',
  'CreatorWorkTelephone',
  'CreatorWorkEmail',
  'CreatorWorkURL',

  'Headline',
  'Description',
  'AltTextAccessibility',
  'ExtDescrAccessibility',

  //   'Keywords',
  'Subject', // A portable fallback for the 'Keywords' tag on some file types
  'SubjectCode',
  'CaptionWriter',
  'DateCreated',
  'IntellectualGenre',
  'Scene',

  'City',
  'State',
  'Country',
  'CountryCode',

  'Title',
  'TransmissionReference',
  'Instructions',
  'Credit',
  'Source',
  'Rights', // Adobe Bridge "Copyright Notice". CopyrightNotice is only on JPEGs
  'Marked', // Adobe Bridge "Copyright Status": true is Copyrighted. CopyrightFlag isn't reliable on MP3s
  'UsageTerms' // Adobe Bridge "Rights Usage Terms"

  //   'FileName',
  //   'SourceFile',
  //   'Directory',
  //   'FileType',
  //   'FileTypeExtension',
  //   'FileSize',
  //   'TrackDuration',
  //   'Duration',
  //   'CreateDate',
  //   'ImageWidth',
  //   'ImageHeight',
  //   'ImageSize',
  //   'Megapixels',
  //   'ShutterSpeed',
  //   'ApertureValue',
  //   'ISO',
  //   'FocalLength',
  //   'FocalLengthIn35mmFormat',
  //   'FocalLength35efl'
]

// Call extractToJson with options
extractMetadataToJsonFile({
  rootDir,
  outputPath,
  srcDir,
  tagOptions,
  validExtensions,
  cache: true // Only read new and changed files
})
  .then((results) => {
    console.log(`Extracted metadata from ${results.length} files.`)
  })
  .catch((error) => {
    console.error('Error:', error)
    process.exitCode = 1
  })
