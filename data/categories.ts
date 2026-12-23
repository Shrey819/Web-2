import type { Category } from "@/types/catalog";

export const CATEGORIES: Category[] = [
  {
    slug: "adhesives-sealants",
    name: "Adhesives & Sealants",
    shortName: "Adhesives",
    description:
      "Wood adhesives, rubber & contact glues, structural epoxies, instant glues, waterproof sealants, and masking tapes.",
    iconName: "Droplets",
    accentColor: "#9f1239",
    subCategories: [
      "Wood Adhesives",
      "Rubber & Contact Adhesives",
      "Epoxy & Instant Glues",
      "Sealants & Putty",
      "Waterproof Hybrid Sealant",
      "Masking Tape",
      "Maintenance Sprays",
    ],
  },
  {
    slug: "kitchen-fittings",
    name: "Kitchen Fittings & Organizers",
    shortName: "Kitchen",
    description:
      "Tandem boxes, telescopic & quadro channels, bottle pull-outs, pantry units, rolling shutters, wicker baskets, and cutlery.",
    iconName: "UtensilsCrossed",
    accentColor: "#ea580c",
    subCategories: [
      "Tandem Box & Drawer Systems",
      "Telescopic & Quadro Channels",
      "Smart Storage & Pantry Units",
      "Rolling Shutters & Pull-Downs",
      "Wicker Baskets & Bins",
      "Pro Kitchen Organizers",
    ],
  },
  {
    slug: "wardrobe-solutions",
    name: "Wardrobe Solutions",
    shortName: "Wardrobe",
    description:
      "Garnishry drawers, trouser & pant racks, rotating shoe racks, rattan & glass baskets, pull-out mirrors, and wardrobe lifters.",
    iconName: "Shirt",
    accentColor: "#1f2937",
    subCategories: [
      "Garnishry & Drawers",
      "Trouser & Pant Racks",
      "Shoe Racks",
      "Wardrobe Baskets",
      "Mirrors, Lifters & Ironing",
    ],
  },
  {
    slug: "hardware-fittings",
    name: "Hardware Fittings & Hinges",
    shortName: "Hardware",
    description:
      "Auto & hydraulic hinges, SS furniture hinges (Butt, L, W, Z, Parliament), gas shockers, folding bed frames, ladders, and catchers.",
    iconName: "Wrench",
    accentColor: "#b45309",
    subCategories: [
      "Hydraulic & Auto Hinges",
      "SS Furniture Hinges",
      "Gas Shockers & Folding Brackets",
      "Bed Frames & Space Savers",
      "Ladders, Catchers & Rebounders",
    ],
  },
  {
    slug: "locks-security",
    name: "Locks & Security",
    shortName: "Locks",
    description:
      "Cylindrical locks, smart ring & smart plate locks, drawer & wardrobe locks, cupboard locks, shutter locks, and padlocks.",
    iconName: "Lock",
    accentColor: "#be123c",
    subCategories: [
      "Cylindrical Locks",
      "Drawer & Wardrobe Locks",
      "Cupboard & Shutter Locks",
      "Padlocks & Multipurpose",
    ],
  },
  {
    slug: "fasteners-screws",
    name: "Fasteners & Screws",
    shortName: "Fasteners",
    description:
      "SS CSK & PAN Phillips screws, machine screws, carriage bolts, chipboard screws, drywall screws, self-drilling screws, wire nails, and wall plugs.",
    iconName: "Hammer",
    accentColor: "#475569",
    subCategories: [
      "SS CSK & PAN Phillips",
      "Machine Screws & Carriage Bolts",
      "Drywall & Chipboard Screws",
      "Self Drilling Screws",
      "Wire Nails & Wall Plugs",
    ],
  },
  {
    slug: "glass-general-hardware",
    name: "Glass & General Hardware",
    shortName: "Glass & General",
    description:
      "F brackets, D & U brackets, glass studs, mirror caps, rack channels, steel pipes, sockets, and curtain supports.",
    iconName: "Layers",
    accentColor: "#0f766e",
    subCategories: [
      "Glass Brackets & Pivots",
      "Glass Studs & Mirror Caps",
      "Rack Channels & Brackets",
      "Steel Pipes, Sockets & Curtain",
    ],
  },
];
