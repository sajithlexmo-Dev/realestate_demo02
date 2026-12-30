// All dummy content and photo URLs live here. Swap these for the real thing.
const photo = (id: string, params = "w=1200") =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&${params}`;

// If you change these two, re-trace the matching clip-path in globals.css
// (.tower and .view-cut), which cuts the subject out of the photo.
export const heroPhoto = photo("1666712141033-e89a95bb028b", "w=2800");
export const heroPhotoBlurred = photo("1666712141033-e89a95bb028b", "w=600&blur=60");
export const viewPhoto = photo("1793630654348-d19fe429c026", "w=2400");

export type Kind = "City" | "House" | "Residential" | "Apartment";
export const kinds: Kind[] = ["City", "House", "Residential", "Apartment"];

export type Listing = {
  name: string;
  style: string;
  location: string;
  price: number;
  area: number;
  floors: number;
  beds: number;
  baths: number;
  kinds: Kind[];
  image: string;
  slug: string;
  agent: number;
  built: number;
  gallery: string[];
  about: string;
  features: string[];
};

export const listings: Listing[] = [
  { name: "Serenity Town", style: "Luxury modern living", location: "Serenity Town", price: 340000, area: 300, floors: 2, beds: 4, baths: 3, kinds: ["House", "Residential"], image: photo("1600585154340-be6161a56a0c"),
    slug: "serenity-town", agent: 0, built: 2016,
    gallery: [photo("1600607688969-a5bfcd646154", "w=1800"), photo("1600607687939-ce8a6c25118c", "w=1800"), photo("1600607687920-4e2a09cf159d", "w=1800"), photo("1600566753086-00f18fb6b3ea", "w=1800")],
    about: "A dark timber home wrapped around an old gum tree. The living room opens along its full width to the garden, and the bedrooms sit above in the quiet of the canopy.",
    features: ["Full-width sliding doors","Polished concrete floors","Home office","Double garage"] },
  { name: "Maple Court", style: "Classic family home", location: "Maple Court", price: 415000, area: 340, floors: 2, beds: 5, baths: 3, kinds: ["House", "Residential"], image: photo("1570129477492-45c003edd2be"),
    slug: "maple-court", agent: 1, built: 1998,
    gallery: [photo("1560448204-e02f11c3d0e2", "w=1800"), photo("1505693416388-ac5ce068fe85", "w=1800"), photo("1556911220-bff31c812dba", "w=1800")],
    about: "A shingled family house with a veranda on three sides. Inside, the kitchen, dining and living rooms run together, with five bedrooms upstairs for a full household.",
    features: ["Wraparound veranda","Five bedrooms upstairs","Large level lawn","Laundry room"] },
  { name: "Ember Lodge", style: "Timber country retreat", location: "Ember Valley", price: 290000, area: 220, floors: 2, beds: 3, baths: 2, kinds: ["House"], image: photo("1568605114967-8130f3a36994"),
    slug: "ember-lodge", agent: 2, built: 2009,
    gallery: [photo("1600210492486-724fe5c67fb0", "w=1800"), photo("1600121848594-d8644e57abab", "w=1800"), photo("1584622650111-993a426fbf0a", "w=1800")],
    about: "A steep-roofed timber lodge at the edge of the woods. Large gable windows bring in the morning light, and a stone fireplace keeps the main room warm after dark.",
    features: ["Stone fireplace","Gable windows","Covered deck","Wood store"] },
  { name: "Harbour Nine", style: "Waterside city villa", location: "Harbour City", price: 620000, area: 410, floors: 3, beds: 5, baths: 4, kinds: ["City", "Residential"], image: photo("1613490493576-7fde63acd811"),
    slug: "harbour-nine", agent: 0, built: 2021,
    gallery: [photo("1613977257363-707ba9348227", "w=1800"), photo("1617806118233-18e1de247200", "w=1800"), photo("1616594039964-ae9021a400a0", "w=1800")],
    about: "Three floors of white concrete and glass, minutes from the water. The pool terrace is level with the living room, so the two work as one space through summer.",
    features: ["Heated pool","Roof terrace","Three-car parking","Home automation"] },
  { name: "Palm Residence", style: "Open-plan apartment", location: "Harbour City", price: 265000, area: 160, floors: 1, beds: 2, baths: 2, kinds: ["City", "Apartment"], image: photo("1512917774080-9991f1c4c750"),
    slug: "palm-residence", agent: 1, built: 2018,
    gallery: [photo("1522708323590-d24dbb6b0267", "w=1800"), photo("1552321554-5fefe8c9ef14", "w=1800"), photo("1600121848594-d8644e57abab", "w=1800")],
    about: "A single-level apartment with a private terrace and a shared pool. The plan is open from the front door to the garden, with both bedrooms set to the side.",
    features: ["Private terrace","Shared pool","Step-free access","Secure parking"] },
  { name: "Linden House", style: "Heritage white cottage", location: "Maple Court", price: 385000, area: 280, floors: 2, beds: 4, baths: 2, kinds: ["House", "Residential"], image: photo("1576941089067-2de3c901e126"),
    slug: "linden-house", agent: 2, built: 1924,
    gallery: [photo("1502672260266-1c1ef2d93688", "w=1800"), photo("1617806118233-18e1de247200", "w=1800"), photo("1552321554-5fefe8c9ef14", "w=1800")],
    about: "A white weatherboard cottage under a red roof, carefully kept for a century. The original staircase and doors remain, alongside a new kitchen and bathrooms.",
    features: ["Original staircase","New kitchen","Mature garden","Attic storage"] },
];

export const stats = [
  { label: "Total visitors", value: "19%", bars: [88, 76, 58, 70, 83, 62, 56, 88, 74, 84] },
  { label: "Conversion rate", value: "$820,000", bars: [80, 66, 90, 70, 34, 64, 79, 92, 52, 75] },
  { label: "Average CPR", value: "14%", bars: [78, 85, 71, 63, 78, 65, 88, 69, 98, 57] },
];

export const agents = [
  { name: "James Mitchell", rating: 3, reviews: 120, image: photo("1639747276707-a615a3a4655a", "w=900&h=660&crop=focalpoint&fp-x=0.77&fp-y=0.5&fp-z=2") },
  { name: "Olivia Barnes", rating: 5, reviews: 200, image: photo("1712744626457-3ffa4ba32c8c", "w=900&h=660") },
  { name: "Daniel Carter", rating: 4, reviews: 160, image: photo("1472099645785-5658abf4ff4e", "w=900&h=660") },
];

export const footerLinks = [
  { title: "Quick links", links: [["Home", "/"], ["About us", "/about"], ["Property list", "/properties"], ["Our agents", "/about#agents"]] },
  { title: "Company", links: [["How we work", "/about#how"], ["Sign up", "/sign-up"]] },
  { title: "Support", links: [["Questions", "/contact#questions"], ["Contact us", "/contact"]] },
];

export const navLinks = [["About Us", "/about"], ["Property List", "/properties"], ["Contact Us", "/contact"]];

export const numbers = [["100%", "Satisfied clients"], ["500+", "Property sales"], ["150+", "Countries & cities"]];

export const teamPhoto = photo("1600880292203-757bb62b4baf", "w=2200");
export const signUpPhoto = photo("1600047509807-ba8f99d2cdde", "w=1400");

export const steps = [
  { title: "Tell us what you need", text: "Share your budget, the area you like and how many bedrooms you need. It takes about five minutes." },
  { title: "Visit the homes that fit", text: "Your agent books the viewings and comes with you, usually within the same week." },
  { title: "Make an offer", text: "We compare recent sales nearby so you know what a fair price looks like before you commit." },
  { title: "Get your keys", text: "We follow the paperwork through to the final signature and meet you at the door." },
];

export const questions = [
  { q: "How soon can I see a home?", a: "Most viewings happen within three days. Pick a home and choose Book a viewing, and its agent will offer you a time." },
  { q: "Do I pay to use an agent?", a: "No. Buyers don't pay us. The seller covers our fee when the sale completes." },
  { q: "Can you help me sell my home too?", a: "Yes. Send us the address in the message box and an agent will arrange a free valuation." },
  { q: "Do you work with buyers from abroad?", a: "Yes. We can run viewings by video and handle the paperwork remotely." },
];

export const phone = { label: "+1 555 0100", href: "tel:+15550100" };
export const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export const email = "hello@luxestate.example";
