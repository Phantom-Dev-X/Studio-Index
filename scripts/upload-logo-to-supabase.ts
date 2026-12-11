import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL!;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SECRET_KEY!;

const sb = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const BUCKET = 'store-assets';
const FOLDER = 'brand';
const LOCAL_PATH = 'public/StudioIndex.png';
const STORAGE_PATH = `${FOLDER}/StudioIndex.png`;

async function main() {
    const fileBuffer = fs.readFileSync(LOCAL_PATH);

    const { error: uploadError } = await sb.storage
        .from(BUCKET)
        .upload(STORAGE_PATH, fileBuffer, {
            upsert: true,
            contentType: 'image/png',
        });

    if (uploadError) {
        console.error('Upload failed:', uploadError.message);
        process.exit(1);
    }

    const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${STORAGE_PATH}`;
    console.log(`✓ Logo uploaded → ${publicUrl}`);
}

main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
});
