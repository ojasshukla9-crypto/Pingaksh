import type { RoomGalleryPhoto } from "@/components/RoomImageGallery";

export interface RoomCategoryData {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  totalRooms: number;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  bedConfig: string;
  roomSizeSqFt: number;
  amenities: string[];
  featuredImage: string;
  featuredObjectClass: string;
  galleryPhotos: RoomGalleryPhoto[];
}

export const ROOM_CATEGORIES: RoomCategoryData[] = [
  {
    id: "mandala-balcony-room",
    slug: "mandala-balcony-room",
    name: "The Mandala Room",
    subtitle: "Hand-Painted Ceiling · Balcony View",
    description:
      "A light-filled retreat featuring a hand-painted floral mandala ceiling, warm timber detailing, classic monochrome flooring and peaceful views across the surrounding greenery and distant Aravalli hills.",
    totalRooms: 4,
    maxAdults: 2,
    maxChildren: 1,
    maxOccupancy: 2,
    bedConfig: "1 Double / King Bed",
    roomSizeSqFt: 180,
    amenities: [
      "180 sq. ft. Room Size",
      "Split Air Conditioning",
      "Private En-suite Bathroom",
      "Aravalli Hill Views",
    ],
    featuredImage: "/images/property/the-mandala-room.webp",
    featuredObjectClass: "object-top",
    galleryPhotos: [
      {
        src: "/images/property/rooms-mandala-r1.webp",
        alt: "The Mandala Room full bedroom interior with hand-painted ceiling",
        objectClass: "object-center",
      },
      {
        src: "/images/property/rooms-mandala-r2.webp",
        alt: "The Mandala Room king bed and classic monochrome flooring",
        objectClass: "object-center",
      },
      {
        src: "/images/property/rooms-mandala-r4.webp",
        alt: "The Mandala Room complimentary tea and coffee beverage tray",
        objectClass: "object-[50%_62%]",
      },
      {
        src: "/images/property/rooms-mandala-r5.webp",
        alt: "The Mandala Room private en-suite bathroom vanity",
        objectClass: "object-center",
      },
    ],
  },
  {
    id: "botanical-fresco-room",
    slug: "botanical-fresco-room",
    name: "Botanical Fresco Deluxe Room",
    subtitle: "Botanical Ceiling Art · Courtyard Access",
    description:
      "Generously proportioned room adorned with a full hand-painted Rajasthani botanical vine ceiling fresco, gold cornice trim, blackout drapery, warm timber bedstead, and classic black-and-white checkered flooring.",
    totalRooms: 4,
    maxAdults: 2,
    maxChildren: 1,
    maxOccupancy: 2,
    bedConfig: "1 Double / King Bed",
    roomSizeSqFt: 270,
    amenities: [
      "270 sq. ft. Room Size",
      "Hand-Painted Botanical Ceiling Fresco",
      "Split Air Conditioning",
      "Private En-suite Bathroom",
    ],
    featuredImage: "/images/property/botanical-fresco-room.webp",
    featuredObjectClass: "object-[65%_50%]",
    galleryPhotos: [
      {
        src: "/images/property/rooms-fresco-d1.webp",
        alt: "Botanical Fresco Deluxe Room with floral painted ceiling and Aravalli window view",
        objectClass: "object-[55%_55%]",
      },
      {
        src: "/images/property/rooms-fresco-d2.webp",
        alt: "Botanical Fresco Deluxe Room king bed, window greens, and media console",
        objectClass: "object-center",
      },
      {
        src: "/images/property/rooms-fresco-d3.webp",
        alt: "Botanical Fresco Deluxe Room writing desk, carved wooden chair, and TV wall",
        objectClass: "object-center",
      },
      {
        src: "/images/property/rooms-fresco-d4.webp",
        alt: "Botanical Fresco wing corridor with chandelier and peacock artworks",
        objectClass: "object-center",
      },
    ],
  },
];
