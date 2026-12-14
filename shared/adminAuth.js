const DEFAULT_ADMIN_USER = 'avg_prof';
const DEFAULT_ADMIN_PASS = 'anandotsav@12142026';
const DEFAULT_TOKEN_SECRET = 'anandotsav-2026-avg-cultural-fest-secret-key';
const SESSION_COOKIE_NAME = 'anandotsav_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function toBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function getSigningKey(secret) {
  return globalThis.crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

/**
 * Verifies super admin username and password against configured credentials.
 */
export function verifyAdminCredentials(username, password, env = {}) {
  const expectedUser = env.ADMIN_USERNAME || DEFAULT_ADMIN_USER;
  const expectedPass = env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASS;
  const cleanUser = typeof username === 'string' ? username.trim() : '';
  const cleanPass = typeof password === 'string' ? password : '';

  return (
    constantTimeEqual(cleanUser, expectedUser) &&
    constantTimeEqual(cleanPass, expectedPass)
  );
}

/**
 * Signs a stateless 12-hour super admin session token using HMAC-SHA256.
 */
export async function createAdminToken(username, env = {}) {
  const secret = env.ADMIN_TOKEN_SECRET || DEFAULT_TOKEN_SECRET;
  const payload = {
    sub: username,
    role: 'super_admin',
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const key = await getSigningKey(secret);
  const sigBuffer = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    textEncoder.encode(encodedPayload),
  );
  const encodedSig = toBase64Url(new Uint8Array(sigBuffer));
  return `${encodedPayload}.${encodedSig}`;
}

/**
 * Verifies an admin token and returns the decoded payload or null if invalid/expired.
 */
export async function verifyAdminToken(token, env = {}) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return null;

  try {
    const secret = env.ADMIN_TOKEN_SECRET || DEFAULT_TOKEN_SECRET;
    const key = await getSigningKey(secret);
    const sigBytes = fromBase64Url(encodedSig);
    const valid = await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      textEncoder.encode(encodedPayload),
    );
    if (!valid) return null;

    const payload = JSON.parse(textDecoder.decode(fromBase64Url(encodedPayload)));
    if (!payload?.sub || typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function extractTokenFromHeaders(cookieHeader, authHeader) {
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }

  if (typeof cookieHeader === 'string' && cookieHeader.length > 0) {
    const cookies = cookieHeader.split(';');
    for (const entry of cookies) {
      const idx = entry.indexOf('=');
      if (idx === -1) continue;
      const name = entry.slice(0, idx).trim();
      if (name === SESSION_COOKIE_NAME) {
        return decodeURIComponent(entry.slice(idx + 1).trim());
      }
    }
  }

  return null;
}

export function buildSessionCookie(token, isSecure) {
  const maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000);
  const secureFlag = isSecure ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secureFlag}`;
}

export function buildClearSessionCookie(isSecure) {
  const secureFlag = isSecure ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secureFlag}`;
}
