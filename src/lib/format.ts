export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function isValidDateStr(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function todayDateStr(): string {
  // IST (+05:30) local calendar date for Udaipur property operations
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffsetMs);
  return ist.toISOString().slice(0, 10);
}

export function addDaysDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function diffNights(checkIn: string, checkOut: string): number {
  const [y1, m1, d1] = checkIn.split("-").map(Number);
  const [y2, m2, d2] = checkOut.split("-").map(Number);
  const ms1 = Date.UTC(y1, m1 - 1, d1);
  const ms2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((ms2 - ms1) / (1000 * 60 * 60 * 24));
}

export function enumerateNights(checkIn: string, checkOut: string): string[] {
  const nightsCount = diffNights(checkIn, checkOut);
  const result: string[] = [];
  for (let i = 0; i < nightsCount; i++) {
    result.push(addDaysDateStr(checkIn, i));
  }
  return result;
}

export function formatDisplayDate(dateStr: string): string {
  if (!isValidDateStr(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function sanitizeWhatsAppDigits(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/[^\d]/g, "");
}

export function buildWhatsAppBookingUrl(params: {
  whatsappNumber: string;
  propertyName: string;
  guestName?: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  roomsCount?: number;
  roomName?: string;
  estimatedAmount?: number;
  bookingRef?: string;
}): string | null {
  const digits = sanitizeWhatsAppDigits(params.whatsappNumber);
  if (!digits || digits.length < 8) return null;

  const lines = [`Namaste ${params.propertyName}, I would like to request a stay booking:`];
  if (params.bookingRef) lines.push(`• Booking Ref: ${params.bookingRef}`);
  if (params.guestName) lines.push(`• Guest Name: ${params.guestName}`);
  if (params.checkIn && params.checkOut) {
    lines.push(`• Dates: ${formatDisplayDate(params.checkIn)} to ${formatDisplayDate(params.checkOut)}`);
  }
  if (params.roomName) lines.push(`• Room Category: ${params.roomName}`);
  if (params.roomsCount) lines.push(`• Rooms: ${params.roomsCount}`);
  if (typeof params.adults === "number") {
    const childPart = params.children && params.children > 0 ? `, ${params.children} Children` : "";
    lines.push(`• Guests: ${params.adults} Adults${childPart}`);
  }
  if (typeof params.estimatedAmount === "number" && params.estimatedAmount > 0) {
    lines.push(`• Estimated Total: ${formatINR(params.estimatedAmount)}`);
  } else {
    lines.push("• Pricing: Please share the room tariff and availability for these dates.");
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}
