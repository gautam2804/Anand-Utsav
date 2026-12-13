const ALLOWED_STREAMS = new Set(['BAF', 'BBI', 'BMS', 'B.COM', 'BSCIT']);
const ALLOWED_CLASSES = new Set(['FY', 'SY', 'TY']);

export function cleanText(value, maxLength = 200) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

/**
 * Generates a unique registration code (e.g. AN27-E01-9F7E) using Web Crypto
 * so it works identically in Node.js and Cloudflare Workers.
 */
export function generateRegistrationCode(eventNumber) {
  const bytes = new Uint8Array(2);
  globalThis.crypto.getRandomValues(bytes);
  const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  const ev = String(eventNumber).padStart(2, '0');
  return `AN27-E${ev}-${rand}`;
}

/**
 * Validates incoming registration payload and returns normalized fields or an error message.
 */
export function validateRegistrationPayload(body) {
  const eventId = Number(body?.eventId);
  const studentName = cleanText(body?.studentName, 150);
  const stream = cleanText(body?.stream, 20).toUpperCase();
  const classYear = cleanText(body?.classYear, 10).toUpperCase();
  const phone = cleanText(body?.phone, 20).replace(/\s+/g, '');
  const email = cleanText(body?.email, 150);
  const teamMembers = cleanText(body?.teamMembers, 500);
  const notes = cleanText(body?.notes, 500);
  const termsAccepted = Boolean(body?.termsAccepted);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return { error: 'Please select a valid competition.' };
  }
  if (studentName.length < 2) {
    return { error: 'Please enter the student full name.' };
  }
  if (!ALLOWED_STREAMS.has(stream)) {
    return { error: 'Please select your stream (BAF, BBI, BMS, B.COM, or BSCIT).' };
  }
  if (!ALLOWED_CLASSES.has(classYear)) {
    return { error: 'Please select your class (FY, SY, or TY).' };
  }
  if (!/^[+\d][\d-]{8,14}$/.test(phone)) {
    return { error: 'Please enter a valid 10-digit mobile / WhatsApp number.' };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (!termsAccepted) {
    return { error: 'Please accept the registration declaration to proceed.' };
  }

  return {
    data: {
      eventId,
      studentName,
      stream,
      classYear,
      classStream: `${classYear} ${stream}`,
      phone,
      email: email || null,
      teamMembers: teamMembers || null,
      notes: notes || null,
      termsAccepted: 1,
    },
  };
}
