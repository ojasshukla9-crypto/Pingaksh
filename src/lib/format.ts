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

export function buildWhatsAppEnquiryUrl(
  whatsappNumber: string,
  message: string
): string {
  const digits = sanitizeWhatsAppDigits(whatsappNumber) || "918690544450";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildRoomWhatsAppUrl(params: {
  whatsappNumber: string;
  roomName?: string;
}): string {
  const text = params.roomName
    ? `Namaste Pingaksh, I would like to enquire about availability, tariffs and reservation details for ${params.roomName}.`
    : "Namaste Pingaksh, I would like to enquire about room availability, tariffs and reservation details.";
  return buildWhatsAppEnquiryUrl(params.whatsappNumber, text);
}

export function buildAvailabilityWhatsAppUrl(params: {
  whatsappNumber: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  roomName?: string;
}): string {
  const lines = [
    "Namaste Pingaksh, I would like to enquire about room availability and tariffs:",
    `• Check-In: ${formatDisplayDate(params.checkIn)}`,
    `• Check-Out: ${formatDisplayDate(params.checkOut)}`,
    `• Rooms Requested: ${params.roomsCount}`,
    `• Guests: ${params.adults} ${params.adults === 1 ? "Adult" : "Adults"}${
      params.children > 0
        ? `, ${params.children} ${params.children === 1 ? "Child" : "Children"}`
        : ""
    }`,
  ];
  if (params.roomName) {
    lines.push(`• Room Preference: ${params.roomName}`);
  }
  lines.push("• Please share current room availability and best prices.");
  return buildWhatsAppEnquiryUrl(params.whatsappNumber, lines.join("\n"));
}
