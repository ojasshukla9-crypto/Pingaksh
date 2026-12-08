import { prisma } from "./prisma";
import { getPublicPropertyConfig } from "./config";
import {
  diffNights,
  enumerateNights,
  isValidDateStr,
  safeJsonParse,
  todayDateStr,
} from "./format";

export interface NightlyRateItem {
  date: string;
  ratePerRoom: number;
  seasonName: string | null;
}

export interface RoomAvailabilityResult {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  totalRooms: number;
  availableRooms: number;
  isAvailable: boolean;
  unavailableReason: string | null;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  bedConfig: string;
  roomSizeSqFt: number | null;
  baseRate: number;
  averageNightlyRate: number;
  amenities: string[];
  images: string[];
  isFeatured: boolean;
  isDemoData: boolean;
  minNightsRequired: number;
  nights: number;
  roomsRequested: number;
  nightlyBreakdown: NightlyRateItem[];
  baseAmount: number;
  taxPercent: number;
  taxLabel: string;
  taxAmount: number;
  extraChargeLabel: string;
  extraChargesAmount: number;
  totalAmount: number;
}

export interface AvailabilityQueryInput {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  roomCategoryId?: string;
}

export function validateStayDates(
  checkIn: string,
  checkOut: string
): { valid: true; nights: number } | { valid: false; error: string } {
  if (!isValidDateStr(checkIn) || !isValidDateStr(checkOut)) {
    return { valid: false, error: "Please select valid check-in and check-out dates." };
  }
  const today = todayDateStr();
  if (checkIn < today) {
    return { valid: false, error: "Check-in date cannot be in the past." };
  }
  const nights = diffNights(checkIn, checkOut);
  if (nights <= 0) {
    return { valid: false, error: "Check-out date must be after check-in date." };
  }
  if (nights > 60) {
    return { valid: false, error: "Online bookings support up to 60 nights. Contact us for extended stays." };
  }
  return { valid: true, nights };
}

export async function searchRoomAvailability(
  input: AvailabilityQueryInput
): Promise<{
  nights: number;
  rooms: RoomAvailabilityResult[];
}> {
  const dateCheck = validateStayDates(input.checkIn, input.checkOut);
  if (!dateCheck.valid) {
    throw new Error(dateCheck.error);
  }
  const { nights } = dateCheck;
  const nightDates = enumerateNights(input.checkIn, input.checkOut);
  const config = await getPublicPropertyConfig();

  const roomCategories = await prisma.roomCategory.findMany({
    where: {
      isActive: true,
      ...(input.roomCategoryId ? { id: input.roomCategoryId } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { baseRate: "asc" }],
    include: {
      seasonalRates: {
        where: { isActive: true },
      },
    },
  });

  // Fetch blocked dates and overlapping active bookings across requested window
  const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
  const [blockedDates, overlappingBookings] = await Promise.all([
    prisma.blockedDate.findMany({
      where: {
        date: { in: nightDates },
      },
    }),
    prisma.booking.findMany({
      where: {
        checkIn: { lt: input.checkOut },
        checkOut: { gt: input.checkIn },
        OR: [
          { status: { in: ["CONFIRMED", "CHECKED_IN"] } },
          {
            status: "PENDING_PAYMENT",
            createdAt: { gte: thirtyMinutesAgo },
          },
        ],
      },
      select: {
        roomCategoryId: true,
        checkIn: true,
        checkOut: true,
        roomsCount: true,
      },
    }),
  ]);

  const rooms: RoomAvailabilityResult[] = roomCategories.map((room) => {
    let minAvailable = room.totalRooms;
    let minNightsRequired = 1;
    const nightlyBreakdown: NightlyRateItem[] = [];

    for (const night of nightDates) {
      // Blocked rooms on this date (either room-specific or property-wide null)
      const blockedForNight = blockedDates
        .filter((b) => b.date === night && (b.roomCategoryId === null || b.roomCategoryId === room.id))
        .reduce((acc, b) => acc + b.blockedRooms, 0);

      // Booked rooms on this date (checkIn <= night < checkOut)
      const bookedForNight = overlappingBookings
        .filter(
          (bk) =>
            bk.roomCategoryId === room.id &&
            bk.checkIn <= night &&
            bk.checkOut > night
        )
        .reduce((acc, bk) => acc + bk.roomsCount, 0);

      const availableOnNight = Math.max(0, room.totalRooms - blockedForNight - bookedForNight);
      if (availableOnNight < minAvailable) {
        minAvailable = availableOnNight;
      }

      // Seasonal pricing for this night
      const matchingSeason = room.seasonalRates.find(
        (s) => s.startDate <= night && s.endDate >= night
      );
      if (matchingSeason && matchingSeason.minNights > minNightsRequired) {
        minNightsRequired = matchingSeason.minNights;
      }

      nightlyBreakdown.push({
        date: night,
        ratePerRoom: matchingSeason ? matchingSeason.nightlyRate : room.baseRate,
        seasonName: matchingSeason ? matchingSeason.name : null,
      });
    }

    const totalGuests = input.adults + input.children;
    const capacityOk =
      input.roomsCount * room.maxAdults >= input.adults &&
      input.roomsCount * room.maxOccupancy >= totalGuests;

    let unavailableReason: string | null = null;
    if (minAvailable < input.roomsCount) {
      unavailableReason =
        minAvailable === 0
          ? "Sold out / blocked for selected dates"
          : `Only ${minAvailable} room${minAvailable === 1 ? "" : "s"} available`;
    } else if (!capacityOk) {
      unavailableReason = `Max occupancy is ${room.maxOccupancy} guests per room (${room.maxAdults} adults). Increase rooms or choose another category.`;
    } else if (nights < minNightsRequired) {
      unavailableReason = `Minimum ${minNightsRequired} nights required for selected seasonal dates.`;
    }

    const sumPerRoom = nightlyBreakdown.reduce((sum, n) => sum + n.ratePerRoom, 0);
    const averageNightlyRate = nights > 0 ? Math.round(sumPerRoom / nights) : room.baseRate;
    const baseAmount = Math.round(sumPerRoom * input.roomsCount);
    const taxAmount = Math.round(baseAmount * (config.taxPercent / 100));
    const extraChargesAmount =
      config.extraChargeAmount > 0 ? Math.round(config.extraChargeAmount) : 0;
    const totalAmount = baseAmount + taxAmount + extraChargesAmount;

    return {
      id: room.id,
      slug: room.slug,
      name: room.name,
      subtitle: room.subtitle,
      description: room.description,
      totalRooms: room.totalRooms,
      availableRooms: minAvailable,
      isAvailable: unavailableReason === null,
      unavailableReason,
      maxAdults: room.maxAdults,
      maxChildren: room.maxChildren,
      maxOccupancy: room.maxOccupancy,
      bedConfig: room.bedConfig,
      roomSizeSqFt: room.roomSizeSqFt,
      baseRate: room.baseRate,
      averageNightlyRate,
      amenities: safeJsonParse<string[]>(room.amenitiesJson, []),
      images: safeJsonParse<string[]>(room.imagesJson, []),
      isFeatured: room.isFeatured,
      isDemoData: room.isDemoData,
      minNightsRequired,
      nights,
      roomsRequested: input.roomsCount,
      nightlyBreakdown,
      baseAmount,
      taxPercent: config.taxPercent,
      taxLabel: config.taxLabel,
      taxAmount,
      extraChargeLabel: config.extraChargeLabel,
      extraChargesAmount,
      totalAmount,
    };
  });

  return { nights, rooms };
}

export function generateBookingReference(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PNG-${y}${m}${d}-${suffix}`;
}

export interface CreateBookingPayload {
  roomCategoryId: string;
  checkIn: string;
  checkOut: string;
  roomsCount: number;
  adults: number;
  children: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
  bookingMethod: "ONLINE_RAZORPAY" | "WHATSAPP" | "DIRECT_ENQUIRY";
}

export async function createAtomicBooking(payload: CreateBookingPayload) {
  const dateCheck = validateStayDates(payload.checkIn, payload.checkOut);
  if (!dateCheck.valid) {
    throw new Error(dateCheck.error);
  }
  const nightDates = enumerateNights(payload.checkIn, payload.checkOut);
  const config = await getPublicPropertyConfig();

  return prisma.$transaction(async (tx) => {
    const room = await tx.roomCategory.findUnique({
      where: { id: payload.roomCategoryId },
      include: { seasonalRates: { where: { isActive: true } } },
    });

    if (!room || !room.isActive) {
      throw new Error("Selected room category is no longer available.");
    }

    const totalGuests = payload.adults + payload.children;
    if (
      payload.roomsCount * room.maxAdults < payload.adults ||
      payload.roomsCount * room.maxOccupancy < totalGuests
    ) {
      throw new Error(
        `Guest count exceeds room capacity (max ${room.maxOccupancy} guests / ${room.maxAdults} adults per room).`
      );
    }

    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const [blockedDates, overlappingBookings] = await Promise.all([
      tx.blockedDate.findMany({
        where: { date: { in: nightDates } },
      }),
      tx.booking.findMany({
        where: {
          roomCategoryId: room.id,
          checkIn: { lt: payload.checkOut },
          checkOut: { gt: payload.checkIn },
          OR: [
            { status: { in: ["CONFIRMED", "CHECKED_IN"] } },
            { status: "PENDING_PAYMENT", createdAt: { gte: thirtyMinutesAgo } },
          ],
        },
      }),
    ]);

    const nightlyBreakdown: NightlyRateItem[] = [];
    let minNightsRequired = 1;

    for (const night of nightDates) {
      const blocked = blockedDates
        .filter((b) => b.date === night && (b.roomCategoryId === null || b.roomCategoryId === room.id))
        .reduce((acc, b) => acc + b.blockedRooms, 0);

      const booked = overlappingBookings
        .filter((bk) => bk.checkIn <= night && bk.checkOut > night)
        .reduce((acc, bk) => acc + bk.roomsCount, 0);

      const available = room.totalRooms - blocked - booked;
      if (available < payload.roomsCount) {
        throw new Error(
          `Insufficient room inventory on ${night}. Requested ${payload.roomsCount}, available ${Math.max(0, available)}.`
        );
      }

      const season = room.seasonalRates.find(
        (s) => s.startDate <= night && s.endDate >= night
      );
      if (season && season.minNights > minNightsRequired) {
        minNightsRequired = season.minNights;
      }

      nightlyBreakdown.push({
        date: night,
        ratePerRoom: season ? season.nightlyRate : room.baseRate,
        seasonName: season ? season.name : null,
      });
    }

    if (dateCheck.nights < minNightsRequired) {
      throw new Error(`Minimum stay of ${minNightsRequired} nights is required for these dates.`);
    }

    const sumPerRoom = nightlyBreakdown.reduce((s, n) => s + n.ratePerRoom, 0);
    const baseAmount = Math.round(sumPerRoom * payload.roomsCount);
    const taxAmount = Math.round(baseAmount * (config.taxPercent / 100));
    const extraChargesAmount =
      config.extraChargeAmount > 0 ? Math.round(config.extraChargeAmount) : 0;
    const totalAmount = baseAmount + taxAmount + extraChargesAmount;

    let bookingRef = generateBookingReference();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await tx.booking.findUnique({ where: { bookingRef } });
      if (!exists) break;
      bookingRef = generateBookingReference();
    }

    const initialStatus =
      payload.bookingMethod === "ONLINE_RAZORPAY"
        ? "PENDING_PAYMENT"
        : "PENDING_ENQUIRY";

    const booking = await tx.booking.create({
      data: {
        bookingRef,
        roomCategoryId: room.id,
        checkIn: payload.checkIn,
        checkOut: payload.checkOut,
        nights: dateCheck.nights,
        roomsCount: payload.roomsCount,
        adults: payload.adults,
        children: payload.children,
        guestName: payload.guestName.trim(),
        guestEmail: payload.guestEmail.trim(),
        guestPhone: payload.guestPhone.trim(),
        specialRequests: (payload.specialRequests || "").trim(),
        nightlyBreakdownJson: JSON.stringify(nightlyBreakdown),
        baseAmount,
        taxAmount,
        extraChargesAmount,
        totalAmount,
        bookingMethod: payload.bookingMethod,
        status: initialStatus,
        paymentStatus: "UNPAID",
      },
      include: {
        roomCategory: true,
      },
    });

    return booking;
  });
}
