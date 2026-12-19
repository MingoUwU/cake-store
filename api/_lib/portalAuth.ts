import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export type ServerPortalRole = 'admin' | 'staff' | 'shipper';

export interface ServerPortalUser {
  id: string;
  email: string;
  name: string;
  role: ServerPortalRole;
  title: string;
  shift?: 'morning' | 'afternoon' | 'evening';
}

interface SessionTokenPayload {
  user: ServerPortalUser;
  exp: number;
}

const COOKIE_NAME = 'cacao_portal_session';
const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

// Ephemeral dev-only secret if PORTAL_SESSION_SECRET is missing locally
const EPHEMERAL_FALLBACK_SECRET = randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = (process.env.PORTAL_SESSION_SECRET ?? '').trim();
  return configured.length >= 16 ? configured : EPHEMERAL_FALLBACK_SECRET;
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a).digest();
  const hashB = createHash('sha256').update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function getServerAccounts() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const adminPassword = (process.env.ADMIN_PASSWORD ?? '').trim();
  const staffEmail = (process.env.STAFF_EMAIL ?? '').trim().toLowerCase();
  const staffPassword = (process.env.STAFF_PASSWORD ?? '').trim();
  const shipperEmail = (process.env.SHIPPER_EMAIL ?? '').trim().toLowerCase();
  const shipperPassword = (process.env.SHIPPER_PASSWORD ?? '').trim();

  return {
    adminConfigured: Boolean(adminEmail && adminPassword),
    staffConfigured: Boolean(staffEmail && staffPassword),
    shipperConfigured: Boolean(shipperEmail && shipperPassword),
    admin: {
      email: adminEmail,
      password: adminPassword,
      user: {
        id: 'adm-01',
        email: adminEmail || 'admin@cacao.vn',
        name: 'Nguyễn Trung Nam',
        role: 'admin' as const,
        title: 'Chủ Tiệm · Quản Trị Hệ Thống',
      },
    },
    staff: {
      email: staffEmail,
      password: staffPassword,
      user: {
        id: 'stf-01',
        email: staffEmail || 'staff@cacao.vn',
        name: 'Trần Minh Anh',
        role: 'staff' as const,
        title: 'Trưởng Ca Bán Hàng & Điều Phối',
        shift: 'afternoon' as const,
      },
    },
    shipper: {
      email: shipperEmail,
      password: shipperPassword,
      user: {
        id: 'shp-01',
        email: shipperEmail || 'shipper@cacao.vn',
        name: 'Anh Tuấn · Giao Lạnh Nội Thành',
        role: 'shipper' as const,
        title: 'Shipper Giao Bánh Giữ Lạnh Nội Bộ',
      },
    },
  };
}

export function verifyPortalCredentials(
  requiredRole: ServerPortalRole,
  rawEmail: string,
  rawPassword: string
): { ok: true; user: ServerPortalUser } | { ok: false; error: string } {
  const email = rawEmail.trim().toLowerCase();
  const password = rawPassword.trim();
  if (!email || !password) {
    return { ok: false, error: 'Vui lòng nhập đầy đủ Email và Mật khẩu nội bộ.' };
  }

  const accounts = getServerAccounts();

  const matchesAdmin =
    accounts.adminConfigured &&
    constantTimeEquals(email, accounts.admin.email) &&
    constantTimeEquals(password, accounts.admin.password);

  const matchesStaff =
    accounts.staffConfigured &&
    constantTimeEquals(email, accounts.staff.email) &&
    constantTimeEquals(password, accounts.staff.password);

  const matchesShipper =
    accounts.shipperConfigured &&
    constantTimeEquals(email, accounts.shipper.email) &&
    constantTimeEquals(password, accounts.shipper.password);

  if (requiredRole === 'admin') {
    if (!accounts.adminConfigured) {
      return {
        ok: false,
        error: 'Chưa cấu hình biến môi trường ADMIN_EMAIL / ADMIN_PASSWORD trên Vercel.',
      };
    }
    if (matchesAdmin) return { ok: true, user: accounts.admin.user };
    return { ok: false, error: 'Sai tài khoản hoặc mật khẩu Quản Trị Viên.' };
  }

  if (requiredRole === 'staff') {
    if (matchesStaff) return { ok: true, user: accounts.staff.user };
    if (matchesAdmin) return { ok: true, user: accounts.admin.user };
    if (!accounts.staffConfigured && !accounts.adminConfigured) {
      return {
        ok: false,
        error: 'Chưa cấu hình biến môi trường STAFF_EMAIL / STAFF_PASSWORD trên Vercel.',
      };
    }
    return { ok: false, error: 'Sai tài khoản hoặc mật khẩu Nhân Viên.' };
  }

  // Shipper portal accepts dedicated Shipper account, OR Staff (when store staff delivers), OR Admin
  if (matchesShipper) return { ok: true, user: accounts.shipper.user };
  if (matchesStaff) return { ok: true, user: accounts.staff.user };
  if (matchesAdmin) return { ok: true, user: accounts.admin.user };

  if (!accounts.shipperConfigured && !accounts.staffConfigured && !accounts.adminConfigured) {
    return {
      ok: false,
      error: 'Chưa cấu hình biến môi trường SHIPPER_EMAIL / SHIPPER_PASSWORD trên Vercel.',
    };
  }
  return { ok: false, error: 'Sai tài khoản hoặc mật khẩu Shipper / Nhân Viên.' };
}

function signPayload(encodedPayload: string): string {
  return createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
}

function isSecureRequest(request: Request): boolean {
  if (process.env.VERCEL === '1') return true;
  const proto = request.headers.get('x-forwarded-proto');
  if (proto === 'https') return true;
  return request.url.startsWith('https://');
}

export function createSessionCookieHeader(user: ServerPortalUser, request: Request): string {
  const payload: SessionTokenPayload = {
    user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encoded);
  const secureFlag = isSecureRequest(request) ? '; Secure' : '';
  return `${COOKIE_NAME}=${encoded}.${signature}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function clearSessionCookieHeader(request: Request): string {
  const secureFlag = isSecureRequest(request) ? '; Secure' : '';
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secureFlag}`;
}

function parseCookieHeader(cookieHeader: string | null): Record<string, string> {
  const map: Record<string, string> = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = val;
  }
  return map;
}

export function readPortalSession(request: Request): ServerPortalUser | null {
  try {
    const cookies = parseCookieHeader(request.headers.get('cookie'));
    const token = cookies[COOKIE_NAME];
    if (!token) return null;
    const dotIdx = token.indexOf('.');
    if (dotIdx <= 0) return null;

    const encoded = token.slice(0, dotIdx);
    const providedSig = token.slice(dotIdx + 1);
    const expectedSig = signPayload(encoded);

    if (!constantTimeEquals(providedSig, expectedSig)) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionTokenPayload;

    if (!decoded?.user?.role || typeof decoded.exp !== 'number') {
      return null;
    }
    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (
      decoded.user.role !== 'admin' &&
      decoded.user.role !== 'staff' &&
      decoded.user.role !== 'shipper'
    ) {
      return null;
    }
    return decoded.user;
  } catch {
    return null;
  }
}
