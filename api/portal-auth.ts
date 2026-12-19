import { metric } from '@vercel/functions';
import {
  clearSessionCookieHeader,
  createSessionCookieHeader,
  readPortalSession,
  verifyPortalCredentials,
  type ServerPortalRole,
} from './_lib/portalAuth.js';
import { getStorageMode, isSupabaseConfigured, jsonResponse } from './_lib/supabaseServer.js';

export async function GET(request: Request): Promise<Response> {
  const user = readPortalSession(request);
  return jsonResponse({
    user,
    storageMode: getStorageMode(),
    configured: isSupabaseConfigured(),
  });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      role?: string;
      email?: string;
      password?: string;
    };

    const role: ServerPortalRole =
      body.role === 'admin' ? 'admin' : body.role === 'shipper' ? 'shipper' : 'staff';
    const result = verifyPortalCredentials(role, body.email ?? '', body.password ?? '');

    if (!result.ok) {
      metric('portal.login', 1, { role, outcome: 'invalid' });
      return jsonResponse({ ok: false, error: result.error }, 401);
    }

    const cookieHeader = createSessionCookieHeader(result.user, request);
    metric('portal.login', 1, { role: result.user.role, outcome: 'ok' });

    return jsonResponse(
      {
        ok: true,
        user: result.user,
        storageMode: getStorageMode(),
      },
      200,
      { 'Set-Cookie': cookieHeader }
    );
  } catch (err) {
    console.error('[/api/portal-auth POST] Error:', err);
    metric('portal.login', 1, { role: 'unknown', outcome: 'error' });
    return jsonResponse({ ok: false, error: 'Dữ liệu đăng nhập không hợp lệ.' }, 400);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const cookieHeader = clearSessionCookieHeader(request);
  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': cookieHeader });
}
