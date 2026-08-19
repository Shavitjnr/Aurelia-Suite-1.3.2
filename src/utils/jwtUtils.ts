import type { User, JWTPayload, JWTHeader, DecodedJWT } from '../types/auth';

const base64UrlEncode = (str: string): string => {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

const base64UrlDecode = (str: string): string => {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
};

const MOCK_SECRET_KEY = 'final_suite_jwt_secret_key_2026';

const generateSignature = (headerB64: string, payloadB64: string): string => {
  const combined = `${headerB64}.${payloadB64}.${MOCK_SECRET_KEY}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return base64UrlEncode(Math.abs(hash).toString(16) + 'valid_jwt_sig');
};

export const createJWT = (user: User, expiresInMinutes: number = 120): string => {
  const header: JWTHeader = {
    alg: 'HS256',
    typ: 'JWT',
  };

  const nowInSeconds = Math.floor(Date.now() / 1000);
  const payload: JWTPayload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    iat: nowInSeconds,
    exp: nowInSeconds + expiresInMinutes * 60,
    iss: 'final-auth-server.system.local',
  };

  const headerB64 = base64UrlEncode(JSON.stringify(header));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const signature = generateSignature(headerB64, payloadB64);

  return `${headerB64}.${payloadB64}.${signature}`;
};

export const parseJWT = (token: string): DecodedJWT | null => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, signature] = parts;
    const header: JWTHeader = JSON.parse(base64UrlDecode(headerB64));
    const payload: JWTPayload = JSON.parse(base64UrlDecode(payloadB64));

    const nowInSeconds = Math.floor(Date.now() / 1000);
    const isExpired = payload.exp ? payload.exp < nowInSeconds : false;

    return {
      header,
      payload,
      signature,
      rawToken: token,
      isExpired,
    };
  } catch (error) {
    console.error('Failed to parse JWT token', error);
    return null;
  }
};
