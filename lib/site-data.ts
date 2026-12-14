export const SITE = {
  name: "Fix My Old Backyard",
  phone: "1-800-381-5900",
  phoneHref: "tel:+18003815900",
  email: "billd@inetzter.com",
  emailHref: "mailto:billd@inetzter.com",
  tagline: "Learn Before You Build. Fix Your Old Backyard the Right Way.",
};

export const NAV_LINKS = [
  { href: "/guides", label: "Guides" },
  { href: "/driveways", label: "Driveways & Front Yards" },
  { href: "/decks", label: "Decks & Coatings" },
  { href: "/patio-covers", label: "Patio Covers" },
  { href: "/bbq-islands", label: "BBQ Islands" },
  { href: "/pool-remodels", label: "Pool Remodels" },
  { href: "/blog", label: "Articles" },
  { href: "/3d-design", label: "3-D Design" },
];

// The BBQing with Billy book. The buy button goes to bbqingwithbilly.com,
// which holds the current checkout link (Payhip or Shopify).
export const BOOK = {
  title: "Backyard Design and BBQing with Billy",
  tagline: "Build it right. Cook it right. Then pour yourself a drink.",
  cover: "/images/bbq-book-cover.jpg",
  url: "https://bbqingwithbilly.com/?ref=fmob",
  price: "$29.95",
  regularPrice: "$39.95",
  points: [
    "6 design chapters: planning, surfaces, patio covers, outdoor kitchens, features, finishing touches",
    "100+ recipes for the grill, smoker, griddle and pizza oven",
    "Real job photos, real costs, and the mistakes to avoid",
  ],
};

// Fix My Old guides. buyUrl = Payhip PDF, paperbackUrl = BookSpace print edition.
// Add a buyUrl when a guide goes on sale;
// until then the card shows "Coming soon" with an email-me link.
export type Guide = {
  series?: "Fix My Old" | "Build My New"; // defaults to Fix My Old
  number: number;
  title: string;
  subtitle: string;
  cover?: string;
  pages?: string;
  price: string;
  buyUrl?: string;
  paperbackUrl?: string;
  paperbackPrice?: string;
  topics: string[];
};

export const GUIDES: Guide[] = [
  {
    number: 1,
    title: "The Outdoor Kitchen Guide",
    subtitle: "Planning, Appliances & Building It Right",
    cover: "/images/guide-outdoor-kitchen.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/op25v",
    paperbackUrl: "https://bookspace.com/fixmyold/the-outdoor-kitchen-guide",
    paperbackPrice: "$14.95",
    topics: ["Costs", "Layout", "Appliances", "Permits", "Checklist"],
  },
  {
    number: 2,
    title: "The Patio Cover Guide",
    subtitle: "Shade, Style & Building It Right",
    cover: "/images/guide-patio-cover.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/oZFKp",
    paperbackUrl: "https://bookspace.com/fixmyold/the-patio-cover-guide",
    paperbackPrice: "$14.95",
    topics: ["Costs", "Cover types", "Permits", "Fans & lights", "Checklist"],
  },
  {
    number: 3,
    title: "The Landscaping Guide",
    subtitle: "Plants, Water & Building It Right",
    cover: "/images/guide-landscaping.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/W3nrd",
    paperbackUrl: "https://bookspace.com/fixmyold/the-landscaping-guide",
    paperbackPrice: "$14.95",
    topics: ["Costs", "Turf vs. grass", "Rebates", "Irrigation", "Walls", "Checklist"],
  },
  {
    number: 4,
    title: "The Pool Remodel Guide",
    subtitle: "Resurfacing, Tile, Decks & Doing It Right",
    cover: "/images/guide-pool.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/tGzJw",
    paperbackUrl: "https://bookspace.com/fixmyold/the-pool-remodel-guide",
    paperbackPrice: "$14.95",
    topics: ["Costs", "Finishes", "Tile & coping", "Equipment", "Safety", "Checklist"],
  },
  {
    number: 5,
    title: "The Home Electrical Guide",
    subtitle: "EV Chargers, Solar, Generators & Backyard Power",
    cover: "/images/guide-electrical.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/4Oq3C",
    paperbackUrl: "https://bookspace.com/fixmyold/the-home-electrical-guide",
    paperbackPrice: "$14.95",
    topics: ["Panel upgrades", "EV charging", "Solar & batteries", "Generators", "Backyard power", "Checklist"],
  },
  {
    number: 6,
    title: "The Deck & Fence Guide",
    subtitle: "Wood, Composite, Aluminum & Vinyl Compared",
    cover: "/images/guide-deck-fence.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/Nz4uq",
    paperbackUrl: "https://bookspace.com/fixmyold/the-deck-and-fence-guide",
    paperbackPrice: "$14.95",
    topics: ["Repair or replace", "Materials", "Fence rules", "Gates", "20-year cost", "Checklist"],
  },
];

// Build My New guides: new projects rather than fixes. Same format and price.
export const BUILD_GUIDES: Guide[] = [
  {
    series: "Build My New",
    number: 1,
    title: "The New Pool Guide",
    subtitle: "Planning, Building & Doing It Right",
    cover: "/images/guide-new-pool.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/7usPT",
    paperbackUrl: "https://bookspace.com/fixmyold/the-new-pool-guide",
    paperbackPrice: "$14.95",
    topics: ["Concrete vs. fiberglass", "Design", "Equipment", "Safety", "Costs", "Checklist"],
  },
  {
    series: "Build My New",
    number: 2,
    title: "The New Sunroom Guide",
    subtitle: "Patio Enclosures, Three-Season & Four-Season Rooms",
    cover: "/images/guide-sunroom.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/WHG9O",
    paperbackUrl: "https://bookspace.com/fixmyold/the-new-sunroom-guide",
    paperbackPrice: "$14.95",
    topics: ["Room types", "Building code", "Glass & roofs", "Permits", "Costs", "Checklist"],
  },
  {
    series: "Build My New",
    number: 3,
    title: "The New ADU Guide",
    subtitle: "Backyard Homes, Garage Conversions & Junior ADUs",
    cover: "/images/guide-adu.jpg",
    pages: "32 pages",
    price: "$14.95",
    buyUrl: "https://payhip.com/b/N1Ca2",
    paperbackUrl: "https://bookspace.com/fixmyold/the-new-adu-guide",
    paperbackPrice: "$14.95",
    topics: ["ADU types", "California law", "Design", "Costs", "Renting it out", "Checklist"],
  },
];

export const ALL_GUIDES: Guide[] = [...GUIDES, ...BUILD_GUIDES];

export const DESIGN_OFFER = {
  price: "$125",
  revisions: 2,
  emailHref:
    "mailto:billd@inetzter.com?subject=3-D%20Backyard%20Design%20Request&body=Name%3A%0AProject%20address%20(city)%3A%0APhone%3A%0AWhat%20you%20want%20to%20build%3A%0AApprox.%20yard%20size%3A%0A%0APlease%20attach%203-5%20photos%20of%20your%20yard.",
};
