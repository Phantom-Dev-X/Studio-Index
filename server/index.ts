import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';

// Load .env variables (supported natively in Node.js 20.12+)
try {
  process.loadEnvFile();
} catch {
  // If .env is missing or already loaded via CLI flag, ignore error
}

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseSecretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    'Missing Supabase credentials. Please ensure SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SECRET_KEY are set in your .env file.'
  );
}

const supabase = createClient(
  supabaseUrl,
  supabaseSecretKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/test', (req: Request, res: Response) => {
  res.json({
    message: 'Studio Index API is working!'
  });
});

app.get('/api/hello', (req: Request, res: Response) => {
  res.json({
    message: 'hello world'
  });
});

/**
 * Fetch a single page of users, retrying only on transient/network errors
 * (status 0 = fetch failed, or a 5xx). Non-transient errors are returned
 * immediately so we don't hammer the auth service for a real misconfiguration.
 */
async function fetchUsersPage(page: number, perPage: number) {
  const maxAttempts = 3;
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (!error) {
      return data;
    }

    lastError = error;
    const status = (error as { status?: number })?.status ?? 0;
    const isTransient = status === 0 || status >= 500;
    if (!isTransient || attempt === maxAttempts) {
      break;
    }

    // Back off a little before retrying (400ms, then 800ms).
    await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
  }

  throw lastError;
}

app.post('/api/auth/check-email', async (req: Request, res: Response) => {
  const email = req.body?.email;
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'Email is required' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const perPage = 100;
  const maxPages = 50; // Safety cap: up to 5,000 users.

  try {
    // Walk through user pages looking for an exact (case-insensitive) match.
    for (let page = 1; page <= maxPages; page++) {
      const data = await fetchUsersPage(page, perPage);

      const exists = data.users.some(
        (user) => user.email?.toLowerCase() === normalizedEmail
      );
      if (exists) {
        return res.json({ received: email, exists: true });
      }

      // Fewer users than requested means we've reached the last page.
      if (data.users.length < perPage) {
        break;
      }
    }

    res.json({ received: email, exists: false });
  } catch (e) {
    console.error('Check email error:', e);
    // 503 tells the client the auth service was unreachable, which is
    // different from "this email is not registered".
    res
      .status(503)
      .json({ error: 'Auth service unavailable. Please try again.' });
  }
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const distIndexPath = path.join(distDir, 'index.html');

if (fs.existsSync(distIndexPath)) {
  app.use(express.static(distDir));
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(distIndexPath);
  });
}

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
