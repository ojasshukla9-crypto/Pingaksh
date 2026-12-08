import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const ownerPasswordHash = await bcrypt.hash("Pingaksh@2026", 12);
  const managerPasswordHash = await bcrypt.hash("Manager@2026", 12);

  await prisma.adminUser.upsert({
    where: { email: "owner@pingaksh.com" },
    update: {},
    create: {
      email: "owner@pingaksh.com",
      name: "Property Owner",
      passwordHash: ownerPasswordHash,
      role: "OWNER",
    },
  });

  await prisma.adminUser.upsert({
    where: { email: "manager@pingaksh.com" },
    update: {},
    create: {
      email: "manager@pingaksh.com",
      name: "Front Desk Manager",
      passwordHash: managerPasswordHash,
      role: "MANAGER",
    },
  });

  const defaultNearby = [
    {
      name: "Badi Village, Tiger Hills & Aravalli Foothills",
      distanceLabel: "Badi, Udaipur",
      note: "Peaceful hillside backdrop visible directly from the rooftop terrace and upper windows.",
    },
    {
      name: "Badi Lake (Jiyan Sagar)",
      distanceLabel: "Badi, Udaipur",
      note: "Scenic freshwater lake surrounded by the Aravalli hills.",
    },
    {
      name: "Fateh Sagar Lake & Lakefront",
      distanceLabel: "Udaipur Lakefront",
      note: "Iconic Udaipur lake promenade, sunset points, and evening walks.",
    },
    {
      name: "City Palace & Old City Heritage Quarter",
      distanceLabel: "Central Udaipur",
      note: "Historic Mewar architecture, Lake Pichola, and traditional bazaars.",
    },
  ];

  const defaultHubs = [
    {
      name: "Udaipur City Railway Station",
      distanceLabel: "Udaipur City Rail Link",
    },
    {
      name: "Maharana Pratap Airport (UDR)",
      distanceLabel: "Udaipur Airport Transfer Access",
    },
    {
      name: "Udaipur Central Bus Stand",
      distanceLabel: "Central Udaipur Road Access",
    },
  ];

  const verifiedAddress =
    "Plot no.13, opposite Police Anveshan Bhawan, Tiger Hills, Badi, Udaipur, Rajasthan 313011";
  const mapsQuery = encodeURIComponent(verifiedAddress);

  await prisma.propertyConfig.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      propertyName: "Pingaksh – A Boutique Stay",
      tagline: "A Boutique Stay",
      heroHeadline: "Where Heritage Meets Serenity.",
      heroSubcopy:
        "An intimate stay shaped by Rajasthani artistry, timeless architecture and the quiet beauty of the Aravallis.",
      heroImageUrl: "/images/property/about-exterior-sunset.jpg",
      aboutHeadline: "Inspired by the Artistry of Mewar",
      aboutStory:
        "Set among the greenery and Aravalli hills of Tiger Hills, Badi, Pingaksh offers a quieter perspective of Udaipur, shaped by regional craftsmanship and considered design.",
      philosophyText:
        "We believe boutique hospitality rests on serenity, cleanliness, warm personal care, and spaces that feel welcoming from the moment you ascend the illuminated entrance steps.",
      architectureText:
        "The residence combines a sandstone-toned exterior, laser-cut jaali balcony screens, monochrome checkered marble flooring, a sunlit courtyard, an emerald-and-gold dining room, and a glass conservatory opening toward the hills.",
      culturalText:
        "Hand-painted floral ceiling medallions and botanical frescoes bring character to the interiors. Brass chandeliers, framed Rajasthani rural artworks and handcrafted tile-inlay woodwork complete the setting, with each detail reflecting the artistic heritage of Mewar.",
      address: verifiedAddress,
      city: "Udaipur",
      state: "Rajasthan",
      country: "India",
      postalCode: "313011",
      phone: "+91 86905 44450",
      whatsappNumber: "+91 86905 44450",
      email: "reservations@pingakshstay.in",
      checkInTime: "13:00",
      checkOutTime: "11:00",
      cancellationPolicy:
        "Please reach out to our hospitality desk regarding reservation modifications or cancellation terms prior to your arrival date.",
      houseRules:
        "Government-issued photo ID is mandatory for all guests at check-in.",
      taxPercent: 12.0,
      taxLabel: "GST & Hospitality Taxes",
      extraChargeLabel: "",
      extraChargeAmount: 0,
      razorpayKeyId: "",
      razorpayKeySecret: "",
      razorpayTestMode: true,
      instagramUrl: "",
      facebookUrl: "",
      youtubeUrl: "",
      customDomain: "",
      googleMapsEmbedUrl: `https://www.google.com/maps?q=${mapsQuery}&output=embed`,
      googleMapsDirectionsUrl: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
      nearbyAttractionsJson: JSON.stringify(defaultNearby),
      transportHubsJson: JSON.stringify(defaultHubs),
      googleAnalyticsId: "",
      showDemoNotice: false,
    },
  });

  const existingRooms = await prisma.roomCategory.count();
  if (existingRooms === 0) {
    await prisma.roomCategory.createMany({
      data: [
        {
          slug: "mandala-balcony-room",
          name: "The Mandala Room",
          subtitle: "Hand-Painted Ceiling · Balcony View",
          description:
            "A light-filled retreat featuring a hand-painted floral mandala ceiling, warm timber detailing, classic monochrome flooring and peaceful views across the surrounding greenery and distant Aravalli hills.",
          totalRooms: 4,
          maxAdults: 2,
          maxChildren: 1,
          maxOccupancy: 3,
          bedConfig: "1 Double / Queen Bed",
          roomSizeSqFt: 180,
          baseRate: 4500,
          amenitiesJson: JSON.stringify([
            "180 sq. ft. Room Size",
            "Split Air Conditioning",
            "Private En-suite Bathroom",
            "Aravalli Hill Views",
          ]),
          imagesJson: JSON.stringify([
            "/images/property/the-mandala-room.jpg",
            "/images/property/bedroom-mandala.webp",
            "/images/property/interiors-chandelier.webp",
            "/images/property/rooftop-sunset.webp",
          ]),
          isFeatured: true,
          isActive: true,
          isDemoData: true,
          sortOrder: 1,
        },
        {
          slug: "botanical-fresco-room",
          name: "Botanical Fresco Room",
          subtitle: "Botanical Ceiling Art · Courtyard Access",
          description:
            "Generously proportioned room adorned with a full hand-painted Rajasthani botanical vine ceiling fresco, gold cornice trim, blackout drapery, warm timber bedstead, and classic black-and-white checkered flooring.",
          totalRooms: 4,
          maxAdults: 2,
          maxChildren: 2,
          maxOccupancy: 4,
          bedConfig: "1 King / Queen Bed",
          roomSizeSqFt: 270,
          baseRate: 5200,
          amenitiesJson: JSON.stringify([
            "270 sq. ft. Room Size",
            "Hand-Painted Botanical Ceiling Fresco",
            "Split Air Conditioning",
            "Private En-suite Bathroom",
          ]),
          imagesJson: JSON.stringify([
            "/images/property/botanical-fresco-room.jpg",
            "/images/property/bedroom-botanical.webp",
            "/images/property/interiors-paintings-console.webp",
            "/images/property/dining-hall.webp",
          ]),
          isFeatured: true,
          isActive: true,
          isDemoData: true,
          sortOrder: 2,
        },
      ],
    });
  }

  const existingGallery = await prisma.galleryImage.count();
  if (existingGallery === 0) {
    await prisma.galleryImage.createMany({
      data: [
        {
          title: "Evening Architectural Facade",
          category: "Property Exterior",
          imageUrl: "/images/property/exterior-night.webp",
          altText: "Pingaksh boutique stay illuminated facade at night with stone steps and jaali railings in Badi Udaipur",
          caption: "Warm architectural uplighting, laser-cut jaali railings, and granite entrance steps.",
          sortOrder: 1,
        },
        {
          title: "The Mandala Room",
          category: "Bedrooms",
          imageUrl: "/images/property/the-mandala-room.jpg",
          altText: "The Mandala Room at Pingaksh with hand-painted floral ceiling mandala and monochrome flooring",
          caption: "Hand-painted floral ceiling mandala with warm timber detailing and monochrome checkered flooring.",
          sortOrder: 2,
        },
        {
          title: "Botanical Fresco Room",
          category: "Bedrooms",
          imageUrl: "/images/property/botanical-fresco-room.jpg",
          altText: "Botanical Fresco Room featuring full floral botanical ceiling art, hill view window and timber bed at Pingaksh",
          caption: "Full botanical ceiling fresco paired with warm wood craftsmanship, hill views, and checkered marble floors.",
          sortOrder: 3,
        },
        {
          title: "Rajasthani Paintings & Tile-Inlay Console",
          category: "Interiors",
          imageUrl: "/images/property/interiors-paintings-console.webp",
          altText: "Framed Rajasthani paintings above handcrafted colorful tile-inlay wooden console at Pingaksh",
          caption: "Curated framed artworks paired with handcrafted Rajasthani tile-inlay woodwork.",
          sortOrder: 4,
        },
        {
          title: "Brass Chandelier & Floral Ceiling",
          category: "Interiors",
          imageUrl: "/images/property/interiors-chandelier.webp",
          altText: "Ornate antique brass and crystal chandelier under blue botanical painted ceiling at Pingaksh",
          caption: "Antique brass crystal chandelier suspended beneath hand-painted blue vine motifs.",
          sortOrder: 5,
        },
        {
          title: "Nandi Sculpture & Chandelier Corridor",
          category: "Interiors",
          imageUrl: "/images/property/interiors-nandi-corridor.jpg",
          altText: "Hand-sculpted Nandi centerpiece on brass-trimmed console looking down the corridor at Pingaksh",
          caption: "Sculpted Nandi on a brass-bordered timber console overlooking the main hallway.",
          sortOrder: 6,
        },
        {
          title: "Emerald Dining Room",
          category: "Dining",
          imageUrl: "/images/property/dining-hall-hq.jpg",
          altText: "Pingaksh formal dining room with emerald walls, gold molding, carved wooden chairs and pendant lights",
          caption: "Signature emerald-and-gold paneled dining room opening onto the sunlit courtyard.",
          sortOrder: 7,
        },
        {
          title: "Aravalli Glass Conservatory Lounge",
          category: "Dining",
          imageUrl: "/images/property/conservatory-lounge-hq.jpg",
          altText: "Daytime glass conservatory dining lounge overlooking Aravalli hills with sculpted wooden tables",
          caption: "Arched glass conservatory framing the Aravalli ridges with bespoke drum tables.",
          sortOrder: 8,
        },
        {
          title: "Evening Conservatory Lounge",
          category: "Common Areas",
          imageUrl: "/images/property/lounge-conservatory-evening.webp",
          altText: "Evening view of Pingaksh lounge seating with black marble accent wall and warm pendant lamps",
          caption: "Relaxed evening gathering lounge with handcrafted wooden seating and warm pendant glow.",
          sortOrder: 9,
        },
        {
          title: "Open-Air Sandstone Courtyard",
          category: "Common Areas",
          imageUrl: "/images/property/courtyard-hq.jpg",
          altText: "Open-air sandstone courtyard with black and white checkered floor and staircase leading to rooftop",
          caption: "Sandstone-clad open courtyard connecting the dining hall, kitchen, and upper terrace.",
          sortOrder: 10,
        },
        {
          title: "Golden Hour Rooftop Terrace",
          category: "Rooftop",
          imageUrl: "/images/property/rooftop-sunset-hq.jpg",
          altText: "Pingaksh open rooftop terrace overlooking Aravalli mountains during golden sunset",
          caption: "Spacious open-air rooftop terrace bathed in golden hour light above Badi.",
          sortOrder: 11,
        },
        {
          title: "Aravalli Sunset Over Badi",
          category: "Views",
          imageUrl: "/images/property/mountain-sunset-hq.jpg",
          altText: "Sunset behind the Aravalli mountains seen from Pingaksh in Badi Udaipur",
          caption: "Uninterrupted views of the sun setting behind the Aravalli hills and green canopy.",
          sortOrder: 12,
        },
      ],
    });
  }

  console.log("Seeded Pingaksh database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
