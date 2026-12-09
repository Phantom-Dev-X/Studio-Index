import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

/**
 * Migrate local product images to Supabase Storage and update database rows.
 *
 * What it does:
 *   1. Scans a local folder of images.
 *   2. Uploads each image to a public Supabase Storage bucket (idempotent: upserts).
 *   3. Builds a filename → public URL mapping.
 *   4. Updates `products.image_url` and `orders.order_image_url` rows that still
 *      point at `/src/assets/products/<file>` to the new Supabase public URL.
 *
 * Run with:  npx tsx scripts/migrate-images-to-supabase.ts
 * Required env: SUPABASE_URL, SUPABASE_SECRET_KEY (service role, admin uploads)
 */

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL / SUPABASE_SECRET_KEY in environment');
  process.exit(1);
}

// --- configuration -----------------------------------------------------------
const BUCKET = 'store-assets'; // public bucket
const LOCAL_IMAGES_DIR = path.resolve('src/assets/products');
const STORAGE_PREFIX = 'products'; // folder inside the bucket
const PUBLIC_BASE = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}`;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

function listLocalImages(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    console.error(`Local images directory not found: ${dir}`);
    process.exit(1);
  }
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((ent) => ent.isFile())
    .map((ent) => ent.name)
    .filter(
      (name) =>
        /\.(jpe?g|png|webp|gif|svg|avif)$/i.test(name) && !name.includes('avatar'),
    )
    .sort();
}

function basenameFromLocalUrl(localUrl: string): string | null {
  // e.g. "/src/assets/products/p1-amaka-item.jpg" -> "p1-amaka-item.jpg"
  const m = localUrl.match(/[\\/](?:src[\\/]assets[\\/]products[\\/])?([^\\/]+)$/i);
  return m ? m[1] : null;
}

async function main() {
  const files = listLocalImages(LOCAL_IMAGES_DIR);
  console.log(`Found ${files.length} image(s) in ${LOCAL_IMAGES_DIR}`);

  // 1. Upload every image to Supabase Storage (idempotent upsert)
  const urlMap = new Map<string, string>(); // filename -> public url

  for (const file of files) {
    const localPath = path.join(LOCAL_IMAGES_DIR, file);
    const buffer = fs.readFileSync(localPath);
    const storagePath = `${STORAGE_PREFIX}/${file}`;

    const contentType = (() => {
      const ext = path.extname(file).toLowerCase();
      switch (ext) {
        case '.jpg':
        case '.jpeg':
          return 'image/jpeg';
        case '.png':
          return 'image/png';
        case '.webp':
          return 'image/webp';
        case '.gif':
          return 'image/gif';
        case '.svg':
          return 'image/svg+xml';
        case '.avif':
          return 'image/avif';
        default:
          return 'application/octet-stream';
      }
    })();

    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, buffer, {
        contentType,
        upsert: true, // idempotent: replace if already exists
      });

    if (upErr) {
      console.error(`  ✗ upload failed ${file}:`, upErr.message);
      continue;
    }

    const publicUrl = `${PUBLIC_BASE}/${storagePath}`;
    urlMap.set(file, publicUrl);
    console.log(`  ✓ ${file} → ${publicUrl}`);
  }

  console.log(`\nUploaded ${urlMap.size}/${files.length} images.`);

  // 2. Update products rows
  const { data: products, error: prodErr } = await supabase
    .from('products')
    .select('id, name, image_url')
    .like('image_url', '/src/assets/%');

  if (prodErr) {
    console.error('Failed to fetch products:', prodErr.message);
    process.exit(1);
  }

  let productsUpdated = 0;
  let productsSkipped = 0;

  for (const p of products ?? []) {
    const file = basenameFromLocalUrl(p.image_url ?? '');
    if (!file || !urlMap.has(file)) {
      productsSkipped++;
      continue;
    }
    const newUrl = urlMap.get(file)!;
    const { error: updErr } = await supabase
      .from('products')
      .update({ image_url: newUrl })
      .eq('id', p.id);
    if (updErr) {
      console.error(`  ✗ product ${p.id} update failed:`, updErr.message);
      continue;
    }
    productsUpdated++;
    console.log(`  ✓ product ${p.name}: ${p.image_url} → ${newUrl}`);
  }

  // 3. Update orders rows
  const { data: orders, error: ordErr } = await supabase
    .from('orders')
    .select('id, order_image_url')
    .like('order_image_url', '/src/assets/%');

  if (ordErr) {
    console.error('Failed to fetch orders:', ordErr.message);
    process.exit(1);
  }

  let ordersUpdated = 0;
  let ordersSkipped = 0;

  for (const o of orders ?? []) {
    const file = basenameFromLocalUrl(o.order_image_url ?? '');
    if (!file || !urlMap.has(file)) {
      ordersSkipped++;
      continue;
    }
    const newUrl = urlMap.get(file)!;
    const { error: updErr } = await supabase
      .from('orders')
      .update({ order_image_url: newUrl })
      .eq('id', o.id);
    if (updErr) {
      console.error(`  ✗ order ${o.id} update failed:`, updErr.message);
      continue;
    }
    ordersUpdated++;
    console.log(`  ✓ order ${o.id}: ${o.order_image_url} → ${newUrl}`);
  }

  // 4. Write a manifest for reproducibility
  const manifest = {
    bucket: BUCKET,
    publicBase: PUBLIC_BASE,
    generatedAt: new Date().toISOString(),
    mapping: Object.fromEntries(urlMap),
  };
  fs.mkdirSync(path.dirname(path.resolve('scripts')), { recursive: true });
  fs.writeFileSync(
    path.resolve('scripts/image-migration-manifest.json'),
    JSON.stringify(manifest, null, 2),
  );

  console.log('\n────────────────────────────────────');
  console.log(`Products updated : ${productsUpdated} (skipped ${productsSkipped})`);
  console.log(`Orders updated   : ${ordersUpdated} (skipped ${ordersSkipped})`);
  console.log(`Manifest written : scripts/image-migration-manifest.json`);
  console.log('Migration complete.');
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
