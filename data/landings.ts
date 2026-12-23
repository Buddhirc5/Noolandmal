// Landing pages at /dresses/<slug>: one per real reason people look for a dress.
// Only shown while at least three published designs match.
import type { Design } from "@/lib/types";

export interface Landing {
  slug: string;
  /** short label for menus and chips */
  nav: string;
  eyebrow: string;
  /** *word* = italic accent */
  h1: string;
  title: string;
  description: string;
  intro: string;
  match: (d: Pick<Design, "category" | "occasions" | "slug">) => boolean;
  tips: { h: string; p: string }[];
  faqs: { q: string; a: string }[];
  guides: string[];
}

const on = (o: string) => (d: Pick<Design, "occasions">) => d.occasions.includes(o);

export const landings: Landing[] = [
  {
    slug: "homecoming",
    nav: "Homecoming dresses",
    eyebrow: "Homecoming",
    h1: "Homecoming dresses, made to *your* measurements",
    title: "Homecoming dresses in Sri Lanka, made to order",
    description: "Homecoming dresses made to order in Kotte, Sri Lanka. Choose a design and colour, see the starting price and get your quotation on WhatsApp.",
    intro: "The homecoming is the easier, more playful half of a Sri Lankan wedding, so the dress can be too: lighter to wear, simpler to dance in, and in a colour that is entirely yours. Each design below is cut and sewn for one person after you order it.",
    match: on("Homecoming"),
    tips: [
      { h: "Pick the length for the evening", p: "A midi or a slim column moves easily between tables and photographs. If you want a train, keep the skirt light so you can still walk and dance." },
      { h: "Think about the photos", p: "You will often stand beside the wedding-day pictures in the same album. A clear change of colour or shape makes the two days easy to tell apart." },
      { h: "Leave room in the calendar", p: "The homecoming usually follows days after the wedding, so there is no time to alter in between. Have both outfits finished and fitted before the first day." },
    ],
    faqs: [
      { q: "When should I order a homecoming dress?", a: "Five to six weeks before the date is comfortable. Most pieces take one to three weeks to make; detailed patterns can take three to six weeks or more." },
      { q: "Can the bridesmaids' dresses match in colour?", a: "Yes. Any design can be made in any colour at no extra cost, and you can order more than one. Tell us how many people and the date on WhatsApp so we can confirm the fabric is available." },
    ],
    guides: ["homecoming-dress-guide", "how-long-does-tailoring-take"],
  },
  {
    slug: "wedding-guest",
    nav: "Wedding guest dresses",
    eyebrow: "Wedding guest",
    h1: "Wedding guest dresses that *fit* like yours",
    title: "Wedding guest dresses & sarees in Sri Lanka, made to order",
    description: "Dresses, gowns and pre-draped sarees for wedding guests in Sri Lanka, made to your measurements in any colour. See starting prices and get a WhatsApp quote.",
    intro: "For the weddings on your calendar: gowns, capes and pre-draped sarees that hold up through a long poruwa ceremony, a warm afternoon and the dancing afterwards. Choose the design, choose the colour, and have it cut to your measurements.",
    match: (d) => d.occasions.includes("Wedding") && d.category !== "bridal",
    tips: [
      { h: "Leave white to the bride", p: "White, ivory and very pale champagne photograph as bridal. If the couple have shared a colour theme, send it to us and we will look for a shade that sits beside it." },
      { h: "Day or evening", p: "For a day wedding, matte fabrics and lighter colours stay comfortable in the heat. Satin, sequins and deeper colours come alive under evening light." },
      { h: "Sit, stand, eat, dance", p: "Try the dress sitting down at your fitting. A made-to-measure waist should be comfortable after lunch, not only in front of the mirror." },
    ],
    faqs: [
      { q: "What should I wear to a wedding in Sri Lanka as a guest?", a: "A saree is always right, and long or midi dresses are common at hotel receptions. Avoid white, and check the invitation for a colour theme. A pre-draped saree gives you the look without the pleating." },
      { q: "How much does a made-to-order wedding guest dress cost?", a: "Every design on this page shows its starting price. Colours cost nothing extra, and we send one final quotation on WhatsApp before you pay anything." },
    ],
    guides: ["wedding-guest-dress-sri-lanka", "fabrics-for-sri-lankan-weather"],
  },
  {
    slug: "party",
    nav: "Party dresses",
    eyebrow: "Party",
    h1: "Party dresses cut to *your* shape",
    title: "Party dresses in Sri Lanka, made to order",
    description: "Made-to-order party dresses in Sri Lanka: sequin minis, satin gowns and midis in any colour, sewn to your measurements. Starting prices shown on every design.",
    intro: "Birthdays, year-end dinners, batch parties and nights out. Short sequin dresses, satin gowns and easy midis, each one sewn after you order it, so nobody else walks in wearing the same size and colour off the same rail.",
    match: on("Party"),
    tips: [
      { h: "Start with what you want to show", p: "Shoulders, back or legs: choose one and let the rest stay simple. It is the quickest way to narrow down a shape." },
      { h: "Sequins need smooth neighbours", p: "Sequins and beading catch on knits and long hair. Sleek shoes, a small bag and hair off the shoulder keep everything tidy." },
      { h: "Choose the shoes first", p: "Bring the shoes you plan to wear to your fitting. Hems are measured to the floor from there, and two centimetres matter." },
    ],
    faqs: [
      { q: "Can I get a party dress made in a week?", a: "Sometimes. Simpler dresses can be ready in about a week if the fabric is available. Choose your date when you design it and we will tell you honestly on WhatsApp. A rush date may cost extra." },
      { q: "Can I change the neckline or length?", a: "Tell us what you would like in the notes when you ask for your quote. Changes that are possible are agreed on WhatsApp and included in one final quotation." },
    ],
    guides: ["custom-dress-cost-sri-lanka", "pinterest-photo-to-dress"],
  },
  {
    slug: "engagement",
    nav: "Engagement dresses",
    eyebrow: "Engagement",
    h1: "Engagement dresses for *your* yes",
    title: "Engagement dresses in Sri Lanka, made to order",
    description: "Engagement gowns, sarees and lehenga sets made to order in Sri Lanka in any colour. Choose online, see the starting price and get a quotation on WhatsApp.",
    intro: "Soft tulle, draped satin, pre-draped sarees and a flower-covered lehenga: designs with enough presence for the ring photographs, made in your colour and to your measurements.",
    match: on("Engagement"),
    tips: [
      { h: "Your hands are in every photo", p: "Sleeves and cuffs sit right beside the ring in close-ups. Clean cuffs or bare arms keep the attention where you want it." },
      { h: "Agree colours together", p: "Decide on one shade with your partner before you order. We can share fabric swatch photos on WhatsApp so a shirt, tie or saree can be matched." },
      { h: "Save something for the wedding", p: "If the wedding outfit is a white or gold saree, use the engagement for the colour or silhouette you will not get to wear that day." },
    ],
    faqs: [
      { q: "Which colours work well for an engagement?", a: "Blush, champagne, sage, powder blue and lilac photograph softly by day; emerald, navy and burgundy hold their depth in the evening. Every design can be made in any of them at no extra cost." },
      { q: "Can you match my partner's outfit?", a: "Send us a photo of it in daylight. You can also use “Match a colour from your photo” on any design page to pick the shade yourself." },
    ],
    guides: ["how-long-does-tailoring-take", "how-to-measure-yourself-for-a-dress"],
  },
  {
    slug: "sarees",
    nav: "Pre-draped sarees",
    eyebrow: "Sarees",
    h1: "Pre-draped sarees, *ready* in minutes",
    title: "Pre-draped sarees in Sri Lanka, made to measure",
    description: "Pre-draped and stitched sarees with made-to-measure blouses, sewn in Kotte, Sri Lanka. Choose your colour, see starting prices and get a quote on WhatsApp.",
    intro: "The pleats are already set and stitched, and the blouse is cut to your measurements, so you step in, fasten and go. Lovely for a long day, for travelling to the venue, and for anyone who has never been at ease with pins.",
    match: (d) => d.category === "saree-blouse" || d.slug.includes("saree"),
    tips: [
      { h: "The blouse decides the fit", p: "Most of the comfort in a saree is in the blouse: armholes you can lift, a back that lies flat, and a hem that stays put. That is why it is made to your own measurements." },
      { h: "Stitched does not mean stiff", p: "A pre-draped saree still moves like a saree. The folds are secured at the waist and shoulder, and the fall stays free." },
      { h: "Tell us your heel height", p: "The hem is set to the floor when the drape is made, so decide on the shoes before your fitting." },
    ],
    faqs: [
      { q: "What is a pre-draped saree?", a: "A saree whose pleats and shoulder fall are arranged and stitched in place, worn almost like a skirt with an attached drape. It takes a couple of minutes to put on and needs very few pins." },
      { q: "Is the blouse included?", a: "Yes, each saree design is priced as photographed, with its blouse. If you would like a different neckline or sleeve, mention it in the notes and we will agree it on WhatsApp." },
    ],
    guides: ["pre-draped-saree-guide", "fabrics-for-sri-lankan-weather"],
  },
  {
    slug: "bridal",
    nav: "Bridal & lehenga",
    eyebrow: "Bridal & occasion",
    h1: "Bridal and lehenga pieces, made for *one*",
    title: "Bridal gowns, sarees & lehengas made to order in Sri Lanka",
    description: "Tulle gowns, lace sarees and lehenga sets with hand-placed detail, made to order in Kotte, Sri Lanka. See starting prices and plan your timeline on WhatsApp.",
    intro: "Leaf appliqué on tulle, scalloped lace, and a lehenga covered in fabric flowers. These are the most detailed pieces in the collection, made slowly and fitted in person.",
    match: (d) => d.category === "bridal",
    tips: [
      { h: "Begin earlier than you think", p: "Detailed patterns take three to six weeks or more once your measurements are taken. Add time for choosing the fabric and for a second fitting if you want one." },
      { h: "Bring everything to the fitting", p: "The shoes, the underwear and, if you can, the jewellery. Necklines and hems are finished around what you will really wear." },
      { h: "Keep one person's opinion", p: "Bring somebody whose eye you trust, and only one. Fittings go better with a clear voice in the room." },
    ],
    faqs: [
      { q: "How long does a bridal piece take?", a: "Plan for three to six weeks or more after your measurements, depending on the pattern. Message us as soon as you know your date and we will confirm what is possible." },
      { q: "Can you make a bridal design from my own photo?", a: "Yes. Send a photo or a link through the custom request page, tell us the date, and we will reply on WhatsApp with ideas and a quotation." },
    ],
    guides: ["how-long-does-tailoring-take", "pinterest-photo-to-dress"],
  },
  {
    slug: "office",
    nav: "Office wear",
    eyebrow: "Office & everyday",
    h1: "Office wear that *actually* fits",
    title: "Made-to-order office wear for women in Sri Lanka",
    description: "Linen tops, skirt sets, midi dresses and light sarees for work, made to your measurements in Sri Lanka. Choose your colour and see the starting price.",
    intro: "Breathable linen and cotton, a midi with enough structure for a meeting, and a light saree for the days that ask for one. Made to your measurements, so buttons do not gap and waistbands stay where they should.",
    match: on("Office"),
    tips: [
      { h: "Order the shape that works, twice", p: "Once your measurements are on file, a second piece in another colour only takes a WhatsApp message. It is the easiest way to build a small work wardrobe." },
      { h: "Plan for air conditioning and heat", p: "Linen and cotton breathe on the way to work. A sleeve or a light layer handles the office." },
      { h: "Check the reach", p: "At your fitting, lift your arms, sit and lean over a desk. Work clothes have to move with you." },
    ],
    faqs: [
      { q: "Do I need to come in every time I order?", a: "No. After we have measured you once, your measurements stay on file. For the next order, message us on WhatsApp with the design you want." },
      { q: "Can I order the same design in several colours?", a: "Yes, and colours cost nothing extra. We confirm that the fabric is available in each shade before sending your quotation." },
    ],
    guides: ["fabrics-for-sri-lankan-weather", "how-to-measure-yourself-for-a-dress"],
  },
];

export const landingBySlug = (slug: string) => landings.find((l) => l.slug === slug);
export const landingsFor = (d: Pick<Design, "category" | "occasions" | "slug">) => landings.filter((l) => l.match(d));
