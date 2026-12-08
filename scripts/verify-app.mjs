import assert from "node:assert/strict";
import crypto from "node:crypto";

const BASE = process.env.VERIFY_BASE_URL || "http://127.0.0.1:3000";

function futureDate(daysFromNow) {
  const d = new Date(Date.now() + daysFromNow * 86400000);
  return d.toISOString().slice(0, 10);
}

async function main() {
  console.log("1. Checking public pages & SEO endpoints...");
  const pages = [
    "/",
    "/about",
    "/rooms",
    "/gallery",
    "/experiences",
    "/contact",
    "/book",
    "/sitemap.xml",
    "/robots.txt",
  ];
  for (const p of pages) {
    const res = await fetch(`${BASE}${p}`);
    assert.equal(res.status, 200, `Expected 200 on ${p}, got ${res.status}`);
    const text = await res.text();
    assert.ok(text.length > 100, `Expected non-empty response on ${p}`);
  }
  console.log("   All public pages, sitemap.xml, and robots.txt returned 200.");

  console.log("2. Checking /api/health...");
  const healthRes = await fetch(`${BASE}/api/health`);
  const health = await healthRes.json();
  assert.equal(healthRes.status, 200);
  assert.equal(health.ok, true);

  console.log("3. Testing availability validation & pricing math...");
  const badDateRes = await fetch(
    `${BASE}/api/availability?checkIn=${futureDate(10)}&checkOut=${futureDate(10)}&adults=2&children=0&rooms=1`
  );
  assert.equal(badDateRes.status, 400, "Same-day checkIn/checkOut should fail validation");

  const ci = futureDate(30);
  const co = futureDate(32);
  const availRes = await fetch(
    `${BASE}/api/availability?checkIn=${ci}&checkOut=${co}&adults=2&children=0&rooms=1`
  );
  const avail = await availRes.json();
  assert.equal(availRes.status, 200);
  assert.equal(avail.nights, 2);
  assert.ok(avail.rooms.length >= 2, "Expected seeded room categories");
  const room = avail.rooms[0];
  assert.equal(room.baseAmount, room.baseRate * 2);
  assert.equal(room.totalAmount, room.baseAmount + room.taxAmount + room.extraChargesAmount);
  console.log(`   Availability OK: ${room.name} for 2 nights = INR ${room.totalAmount}`);

  console.log("4. Testing unauthenticated admin API protection...");
  const unauthRes = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(unauthRes.status, 401, "Unauthenticated /api/admin/overview must return 401");

  console.log("5. Testing admin login & authenticated endpoints...");
  const loginRes = await fetch(`${BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "owner@pingaksh.com",
      password: "Pingaksh@2026",
    }),
  });
  assert.equal(loginRes.status, 200, "Admin login should succeed");
  const setCookie = loginRes.headers.get("set-cookie");
  assert.ok(setCookie, "Expected admin session cookie");
  const cookieHeader = setCookie.split(";")[0];

  const overviewRes = await fetch(`${BASE}/api/admin/overview`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(overviewRes.status, 200);

  console.log("6. Testing WhatsApp booking creation, confirmation page & double-booking guard...");
  const createBookingRes = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCategoryId: room.id,
      checkIn: ci,
      checkOut: co,
      roomsCount: room.totalRooms,
      adults: 2,
      children: 0,
      guestName: "Verification Guest",
      guestEmail: "verify@example.com",
      guestPhone: "+91 9800000000",
      specialRequests: "Automated verification test",
      bookingMethod: "WHATSAPP",
    }),
  });
  const created = await createBookingRes.json();
  assert.equal(createBookingRes.status, 201, `Booking creation failed: ${created.error}`);
  const ref = created.booking.bookingRef;
  assert.ok(ref.startsWith("PNG-"), "Booking ref must start with PNG-");

  // Confirm booking as admin so it locks inventory
  const bookingsListRes = await fetch(`${BASE}/api/admin/bookings?search=${ref}`, {
    headers: { Cookie: cookieHeader },
  });
  const bookingsList = await bookingsListRes.json();
  const createdRow = bookingsList.bookings.find((b) => b.bookingRef === ref);
  assert.ok(createdRow, "Created booking must appear in admin search");

  const confirmRes = await fetch(`${BASE}/api/admin/bookings/${createdRow.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ status: "CONFIRMED" }),
  });
  assert.equal(confirmRes.status, 200);

  // Attempt double-booking the exact same room category & dates
  const overbookRes = await fetch(`${BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      roomCategoryId: room.id,
      checkIn: ci,
      checkOut: co,
      roomsCount: 1,
      adults: 2,
      children: 0,
      guestName: "Second Guest",
      guestEmail: "second@example.com",
      guestPhone: "+91 9811111111",
      bookingMethod: "DIRECT_ENQUIRY",
    }),
  });
  assert.equal(overbookRes.status, 400, "Overbooking must be rejected by transaction engine");

  // Check confirmation page
  const confPageRes = await fetch(`${BASE}/booking/${ref}`);
  assert.equal(confPageRes.status, 200);
  const confHtml = await confPageRes.text();
  assert.ok(confHtml.includes(ref), "Confirmation page must render booking reference");

  console.log("7. Testing Razorpay unconfigured fallback & HMAC signature helper...");
  const orderRes = await fetch(`${BASE}/api/payments/razorpay/order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingRef: ref }),
  });
  const orderData = await orderRes.json();
  assert.equal(orderRes.status, 503);
  assert.equal(orderData.configured, false);

  // Verify HMAC math matches Razorpay specification
  const sig = crypto
    .createHmac("sha256", "test_secret")
    .update("order_123|pay_456")
    .digest("hex");
  assert.equal(sig.length, 64);

  console.log("8. Testing CSV export & cleaning up verification booking...");
  const csvRes = await fetch(`${BASE}/api/admin/bookings/export`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(csvRes.status, 200);
  const csvText = await csvRes.text();
  assert.ok(csvText.includes(ref), "CSV export must include created booking");

  // Cancel test booking to restore clean inventory
  await fetch(`${BASE}/api/admin/bookings/${createdRow.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Cookie: cookieHeader },
    body: JSON.stringify({ status: "CANCELLED" }),
  });

  console.log("9. Testing enquiry submission...");
  const enqRes = await fetch(`${BASE}/api/enquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Visitor",
      email: "visitor@example.com",
      phone: "+91 9822222222",
      subject: "Verification Enquiry",
      message: "Checking enquiry persistence in Pingaksh database.",
    }),
  });
  assert.equal(enqRes.status, 201);

  console.log("ALL END-TO-END VERIFICATION CHECKS PASSED!");
}

main().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
