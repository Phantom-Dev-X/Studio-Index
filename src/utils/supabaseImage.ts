/**
 * Builds public Supabase Storage URLs for product images.
 *
 * All product images live in the public `store-assets` bucket under the
 * `products/` folder, e.g.:
 *   https://<supabase>/storage/v1/object/public/store-assets/products/p1-ankara-wrap.jpg
 *
 * This helper centralises the bucket/folder so that if we ever move images to a
 * different bucket, folder, or Supabase project, we only change this file.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
const BUCKET = 'store-assets'
const FOLDER = 'products'

export const STORE_ASSETS_PUBLIC_URL = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}`

/**
 * Convert a filename (or an existing full/storage URL) into a public Supabase URL.
 *
 * Usage:
 *   - Bare filename (no slash): treated as a product image under `products/`
 *     e.g. supabaseProductImageUrl('p1-ankara-wrap.jpg')
 *   - Qualified path (contains '/'): used as-is under the bucket root
 *     e.g. supabaseProductImageUrl('sellers/amaka_wears-amaka-avatar.jpg')
 * - Empty string → empty string
 * - Already-absolute http(s) URL → returned unchanged
 * - Already a storage URL → returned unchanged
 */
export function supabaseProductImageUrl(filename: string): string {
  if (!filename) return ''
  if (filename.startsWith('http://') || filename.startsWith('https://')) return filename
  if (filename.includes('/storage/v1/object/public/')) return filename
  // Bare filename → product images folder. Qualified path → bucket root.
  const relPath = filename.includes('/') ? filename : `${FOLDER}/${filename}`
  return `${STORE_ASSETS_PUBLIC_URL}/${relPath}`
}
