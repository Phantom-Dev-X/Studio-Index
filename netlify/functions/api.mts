import { createClient } from '@supabase/supabase-js'

// Serves the API routes from server/index.ts on Netlify.
function getSupabase() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

type Supabase = NonNullable<ReturnType<typeof getSupabase>>

async function fetchUsersPage(supabase: Supabase, page: number, perPage: number) {
  const maxAttempts = 3
  let lastError: unknown = null
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage })
    if (!error) return data
    lastError = error
    const status = (error as { status?: number })?.status ?? 0
    const isTransient = status === 0 || status >= 500
    if (!isTransient || attempt === maxAttempts) break
    await new Promise((resolve) => setTimeout(resolve, 400 * attempt))
  }
  throw lastError
}

async function checkEmail(req: Request) {
  const body = await req.json().catch(() => null)
  const email = body?.email
  if (!email || typeof email !== 'string') {
    return Response.json({ error: 'Email is required' }, { status: 400 })
  }

  const supabase = getSupabase()
  if (!supabase) {
    console.error('Missing SUPABASE_URL/VITE_SUPABASE_URL or SUPABASE_SECRET_KEY')
    return Response.json({ error: 'Auth service unavailable. Please try again.' }, { status: 503 })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const perPage = 100
  const maxPages = 50
  try {
    for (let page = 1; page <= maxPages; page++) {
      const data = await fetchUsersPage(supabase, page, perPage)
      if (data.users.some((u) => u.email?.toLowerCase() === normalizedEmail)) {
        return Response.json({ received: email, exists: true })
      }
      if (data.users.length < perPage) break
    }
    return Response.json({ received: email, exists: false })
  } catch (e) {
    console.error('Check email error:', e)
    return Response.json({ error: 'Auth service unavailable. Please try again.' }, { status: 503 })
  }
}

export default async (req: Request) => {
  const { pathname } = new URL(req.url)

  if (pathname === '/api/auth/check-email' && req.method === 'POST') return checkEmail(req)
  if (pathname === '/api/test' && req.method === 'GET') {
    return Response.json({ message: 'Studio Index API is working!' })
  }
  if (pathname === '/api/hello' && req.method === 'GET') {
    return Response.json({ message: 'hello world' })
  }
  return Response.json({ error: 'Not found' }, { status: 404 })
}

export const config = { path: '/api/*' }
