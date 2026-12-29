import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseJwksUrl, isSupabaseConfigured } from '@/lib/supabase/config';

const KNOWN_POS_TABLES = ['products', 'sales'] as const;

interface TableCheck {
  table: string;
  exists: boolean;
  readable: boolean;
  code: string | null;
  message: string | null;
  sampleRows: Record<string, unknown>[];
}

function isAllowedJwksUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.endsWith('.supabase.co') &&
      parsed.pathname === '/auth/v1/.well-known/jwks.json'
    );
  } catch {
    return false;
  }
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        jwksReachable: false,
        tables: [],
        note: 'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.',
      },
      { status: 503 }
    );
  }

  let jwksReachable = false;
  const jwksUrl = getSupabaseJwksUrl();
  if (jwksUrl && isAllowedJwksUrl(jwksUrl)) {
    try {
      const res = await fetch(jwksUrl, { cache: 'no-store' });
      jwksReachable = res.ok;
    } catch {
      jwksReachable = false;
    }
  }

  const supabase = await createClient();
  const tables: TableCheck[] = [];

  for (const table of KNOWN_POS_TABLES) {
    const { data, error } = await supabase.from(table).select('*').limit(3);

    if (!error) {
      tables.push({
        table,
        exists: true,
        readable: true,
        code: null,
        message: null,
        sampleRows: Array.isArray(data)
          ? (data as Record<string, unknown>[])
          : [],
      });
    } else if (error.code === '42501') {
      tables.push({
        table,
        exists: true,
        readable: false,
        code: error.code,
        message:
          'Table exists in Supabase, but the anon role does not have SELECT permission yet.',
        sampleRows: [],
      });
    } else if (error.code === 'PGRST205') {
      tables.push({
        table,
        exists: false,
        readable: false,
        code: error.code,
        message: 'Table not found in schema cache.',
        sampleRows: [],
      });
    } else {
      tables.push({
        table,
        exists: false,
        readable: false,
        code: error.code ?? 'UNKNOWN',
        message: 'Unable to query table.',
        sampleRows: [],
      });
    }
  }

  return NextResponse.json({
    configured: true,
    jwksReachable,
    tables,
  });
}
