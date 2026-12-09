import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SECRET_KEY!;

const sb = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const BUCKET = 'store-assets';
const FOLDER = 'sellers';

// Seller avatars to migrate: { sellerId, username, localFile, fallbackUrl }
const AVATARS = [
  {
    sellerId: '11111111-1111-1111-1111-111111111111',
    username: 'amaka_wears',
    localFile: 'amaka-avatar.jpg',
    fallbackUrl: null,
  },
  {
    sellerId: '22222222-2222-2222-2222-222222222222',
    username: 'tunde_scents',
    localFile: 'tunde-avatar.jpg', // not on disk
    fallbackUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
  },
  {
    sellerId: '33333333-3333-3333-3333-333333333333',
    username: 'chioma_glam',
    localFile: 'chioma-avatar.jpg',
    fallbackUrl: null,
  },
  {
    sellerId: '44444444-4444-4444-4444-444444444444',
    username: 'ibrahim_fits',
    localFile: 'ibrahim-avatar.jpg',
    fallbackUrl: null,
  },
];

async function main() {
  let uploaded = 0;
  let updated = 0;
  let skipped = 0;

  for (const avatar of AVATARS) {
    const localPath = path.resolve('src/assets/products', avatar.localFile);
    let publicUrl: string | null = avatar.fallbackUrl ?? null;

    if (fs.existsSync(localPath)) {
      const fileBuffer = fs.readFileSync(localPath);
      const storagePath = `${FOLDER}/${avatar.username}-${avatar.localFile}`;

      // Upload (upsert = replace if exists) using service role key (bypasses RLS)
      const { error: uploadError } = await sb.storage
        .from(BUCKET)
        .upload(storagePath, fileBuffer, {
          upsert: true,
          contentType: avatar.localFile.endsWith('.jpg') ? 'image/jpeg' : 'image/png',
        });

      if (uploadError) {
        console.error(`✗ upload failed for ${avatar.username}:`, uploadError.message);
        skipped++;
        continue;
      }

      publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${storagePath}`;
      console.log(`✓ uploaded ${avatar.username} avatar → ${publicUrl}`);
      uploaded++;
    } else if (avatar.fallbackUrl) {
      console.log(`⚠ ${avatar.localFile} not on disk; using fallback URL: ${avatar.fallbackUrl}`);
    } else {
      console.error(`✗ ${avatar.localFile} not on disk and no fallback URL`);
      skipped++;
      continue;
    }

    // Update sellers table using service role key (bypasses RLS)
    const { error: updateError } = await sb
      .from('sellers')
      .update({ avatar_url: publicUrl })
      .eq('id', avatar.sellerId);

    if (updateError) {
      console.error(`✗ DB update failed for ${avatar.username}:`, updateError.message);
      continue;
    }

    console.log(`✓ sellers.avatar_url updated for ${avatar.username}`);
    updated++;
  }

  console.log(`
────────────────────────────────────
Seller avatars uploaded : ${uploaded}
Seller DB rows updated  : ${updated}
Skipped                 : ${skipped}
Migration complete.
`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
