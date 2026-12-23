// Short, factual guides answering real search questions. Keep figures in sync with the catalogue.
export interface Guide {
  slug: string;
  title: string;
  description: string;
  updated: string;
  published: string;
  image: { src: string; alt: string };
  /** paragraphs may contain [links](/path); `list` renders as bullet points */
  sections: { h: string; p?: string[]; list?: string[] }[];
  faqs?: { q: string; a: string }[];
  /** design slugs shown at the end */
  designs: string[];
}

export const guides: Guide[] = [
  {
    slug: "custom-dress-cost-sri-lanka",
    title: "How much does a custom dress cost in Sri Lanka?",
    description: "A practical breakdown of made-to-order dress prices in Sri Lanka — what you pay for fabric, design details, size and timing.",
    published: "2026-12-06",
    updated: "2026-12-23",
    image: { src: "/catalog/satin-halter-a-line-gown/colours/sage.webp", alt: "Made-to-order satin halter gown in sage" },
    designs: ["cocoa-linen-peplum-top", "navy-sequin-fan-party-dress", "satin-halter-a-line-gown"],
    sections: [
      {
        h: "The short answer",
        p: [
          "At Nool & Mal, a tailored top starts around LKR 2,500 and a party dress around LKR 4,000. Evening gowns usually land between LKR 7,000 and LKR 9,500, sarees between LKR 9,000 and LKR 10,800, and a full lehenga set starts from about LKR 18,000.",
          "Prices elsewhere in Sri Lanka vary with the tailor's experience, but the same factors drive them everywhere.",
        ],
      },
      {
        h: "What makes up the price",
        p: [
          "The design itself is the biggest variable: each piece is made in its own fabric, so a satin or sequin gown costs more than a linen top. Colours never cost extra.",
          "Extra details are priced by the work they take — added beadwork, embroidery or a longer train is agreed with you on WhatsApp and included in one final quotation.",
          "Detailed patterns take longer to make, and a date sooner than a week may carry a rush charge — agreed in your quotation.",
        ],
      },
      {
        h: "How to keep it within budget",
        p: [
          "Choose one statement detail instead of several, and give yourself one to three weeks so you avoid rush charges.",
          "Every design shows its starting price up front, and your quotation lists exactly what's included before you pay anything.",
        ],
      },
    ],
  },
  {
    slug: "how-long-does-tailoring-take",
    title: "How long does tailoring take for a made-to-order dress?",
    description: "Typical timelines for custom dresses in Sri Lanka, from quote to fitting — and how to plan for weddings and homecomings.",
    published: "2026-11-24",
    updated: "2026-12-23",
    image: { src: "/catalog/sage-bloom-lehenga-set/detail.webp", alt: "Close-up of hand-placed fabric flowers on a lehenga" },
    designs: ["cocoa-linen-peplum-top", "aqua-one-shoulder-cape-gown", "sage-bloom-lehenga-set"],
    sections: [
      {
        h: "Typical timeline",
        p: [
          "Plan for one to three weeks from your measurement appointment to a finished dress. Simple frocks and blouses can be ready in about a week; detailed gowns and bridal sets take closer to three.",
          "Before that, allow a day or two for the quotation and for paying the advance, and book your measurement slot early — busy wedding months fill up.",
        ],
      },
      {
        h: "What happens in those weeks",
        p: [
          "After measuring, fabric is cut and the dress is sewn. Then comes a fitting, small adjustments and finishing (hems, buttons, embellishment). You can follow each step on your order page.",
        ],
      },
      {
        h: "Planning for an event",
        p: [
          "For weddings, homecomings and engagements, start 5–6 weeks before the date. That leaves time for a second fitting if needed. If you're short on time, choose your date in the customiser and we'll confirm on WhatsApp whether it's possible and if a rush charge applies.",
        ],
      },
    ],
  },
  {
    slug: "homecoming-dress-guide",
    title: "Choosing a homecoming dress in Sri Lanka",
    description: "How to choose a homecoming dress in Sri Lanka: length, colour, fabric for the heat, what to order first, and a simple timeline to follow.",
    published: "2026-12-23",
    updated: "2026-12-23",
    image: { src: "/catalog/blush-leaf-tulle-gown/front.webp", alt: "Blush tulle gown with leaf appliqué" },
    designs: ["blush-leaf-tulle-gown", "maroon-tie-back-column-dress", "pearl-organza-midi-dress"],
    sections: [
      {
        h: "What makes a homecoming dress different",
        p: [
          "In Sri Lanka the homecoming is the celebration that follows the wedding day, traditionally hosted by the groom's family. The ceremony is behind you, so the outfit can be lighter, shorter or bolder than the one before it.",
          "Most brides choose something they can walk, eat and dance in without help. That usually means less train, a softer skirt and a bodice that stays up on its own.",
        ],
      },
      {
        h: "Choosing the shape",
        list: [
          "Slim column: elegant and easy in a crowded room. Ask for a slit or a stretch fabric so you can take a full step.",
          "Tulle or A-line gown: the most bridal of the three. Keep the layers light if the venue is outdoors.",
          "Midi: the most comfortable, and the one you are most likely to wear again.",
        ],
      },
      {
        h: "Choosing the colour",
        p: [
          "Look at the wedding outfit first and move away from it. After a white or gold saree, blush, sage, powder blue, burgundy and emerald all read as a clear second look.",
          "Then think about the light. Pale colours glow in an afternoon garden. Deep colours hold their shape under hotel lighting in the evening.",
        ],
      },
      {
        h: "A timeline that works",
        list: [
          "Six weeks before: choose the design and ask for a quotation.",
          "Five weeks before: pay the advance and have your measurements taken.",
          "One to two weeks before: fitting, with the shoes you will wear.",
          "Before the wedding day: dress collected, pressed and hanging. There is rarely time between the two events.",
        ],
        p: ["Shorter timelines are often possible. See [how long tailoring takes](/guides/how-long-does-tailoring-take), or browse our [homecoming dresses](/dresses/homecoming)."],
      },
    ],
    faqs: [
      { q: "Does the homecoming dress have to match the groom?", a: "No, but it helps the photographs if the two outfits share one colour or one tone. A tie, pocket square or lapel flower in the dress colour is enough." },
      { q: "Can I wear a saree for the homecoming?", a: "Yes. A pre-draped saree is a popular choice because it takes minutes to put on and stays in place while you dance." },
    ],
  },
  {
    slug: "pre-draped-saree-guide",
    title: "What is a pre-draped saree, and who is it for?",
    description: "How a pre-draped saree works, how it differs from a six-yard saree, how to wear and store it, and what to check at your fitting.",
    published: "2026-12-23",
    updated: "2026-12-23",
    image: { src: "/catalog/champagne-lace-high-neck-saree/front.webp", alt: "Champagne lace pre-draped saree with a high neck blouse" },
    designs: ["mauve-lace-drape-saree", "champagne-lace-high-neck-saree", "navy-silver-peplum-drape-saree", "lilac-ruffle-saree"],
    sections: [
      {
        h: "The short answer",
        p: [
          "A pre-draped saree has its pleats and shoulder fall arranged and stitched in place. You step into it, fasten the waist, bring the fall over your shoulder and secure it. It looks like a draped saree and goes on like a skirt.",
        ],
      },
      {
        h: "Pre-draped or six yards?",
        list: [
          "Time: a couple of minutes instead of fifteen or more.",
          "Pins: one or two at the shoulder, often none at the waist.",
          "Fit: the waist and length are made to you, so it cannot be re-draped for somebody much taller or shorter.",
          "Style: ruffles, belts and peplums are easier, because the folds do not have to be made again each time.",
        ],
      },
      {
        h: "Who it suits",
        p: [
          "Anyone who wears a saree a few times a year and would rather not call for help. It is also kind to long days: bridesmaids, a couple's sisters and friends, and guests who drive themselves to the venue.",
          "If you love draping, or want to pass the saree on, choose six yards and have only the blouse made to measure.",
        ],
      },
      {
        h: "What to check at the fitting",
        list: [
          "Wear the shoes. The hem is set to the floor and cannot follow a change of heel.",
          "Lift both arms. The blouse should stay on your waist.",
          "Sit down. The pleats should fall forward, not pull to one side.",
          "Walk quickly. The shoulder fall should stay where it was placed.",
        ],
      },
      {
        h: "Looking after it",
        p: [
          "Hang it by the waist on a clip hanger with the fall loose, away from sunlight. Steam from the inside, and send lace, sequins and satin to a dry cleaner you trust.",
          "You can see ours on the [pre-draped sarees](/dresses/sarees) page. Each one can be made in any colour.",
        ],
      },
    ],
    faqs: [
      { q: "Can my own saree be turned into a pre-draped one?", a: "It depends on the fabric and the border. Send us a photo on WhatsApp before you plan around it, and we will tell you honestly whether it would work." },
      { q: "Can the waist be altered later?", a: "A little, if there is enough seam allowance. If you expect your size to change, mention it before the pieces are cut." },
    ],
  },
  {
    slug: "how-to-measure-yourself-for-a-dress",
    title: "How to measure yourself for a dress",
    description: "Take your bust, waist, hip and length measurements at home in five minutes, with the mistakes that cause a bad fit and a size finder.",
    published: "2026-12-23",
    updated: "2026-12-23",
    image: { src: "/catalog/cocoa-linen-peplum-top/front.webp", alt: "Fitted linen peplum top" },
    designs: ["cocoa-linen-peplum-top", "pleated-midi-dress", "maroon-tie-back-column-dress"],
    sections: [
      {
        h: "What you need",
        p: ["A soft tape measure, a mirror and the bra you plan to wear with the dress. Measure over underwear or something thin, standing normally. No soft tape? Use a ribbon, mark it, and lay it against a ruler."],
      },
      {
        h: "The four measurements",
        list: [
          "Bust: around the fullest part, with the tape level across your back.",
          "Waist: around the narrowest part, usually just above the belly button. Breathe out normally and do not hold it in.",
          "Hip: feet together, around the fullest part of your hips and seat.",
          "Shoulder to hem: from the top of the shoulder beside your neck, over the bust, down to where the dress should end.",
        ],
      },
      {
        h: "Mistakes that spoil a fit",
        list: [
          "Pulling the tape tight. It should lie flat and still slide.",
          "Letting it dip at the back. Check in the mirror from the side.",
          "Measuring once. Take each one twice, and if they differ, a third time.",
          "Rounding down. Write what the tape says. Ease is added when the pattern is cut.",
        ],
      },
      {
        h: "What to do with the numbers",
        p: [
          "Type them into the size finder on our [size chart](/size-guide) to see the nearest standard size, or enter them directly when you choose a design. You can use centimetres or inches.",
          "If your bust and hip point to different sizes, that is normal, and it is the best reason to have something made. Give us all the numbers and we will cut to them.",
        ],
      },
    ],
    faqs: [
      { q: "Do I still need a fitting?", a: "We recommend one for anything fitted at the bust or waist. If you have been measured by us before, your measurements are on file and we can start from those." },
      { q: "Who should hold the tape?", a: "Bust and waist are easy alone. For shoulder to hem, ask somebody else, because bending to look changes the number." },
    ],
  },
  {
    slug: "fabrics-for-sri-lankan-weather",
    title: "The best dress fabrics for Sri Lankan weather",
    description: "Which fabrics stay comfortable in Sri Lanka's heat and humidity: linen, cotton, chiffon, satin, crepe and sequins compared, by time of day.",
    published: "2026-12-23",
    updated: "2026-12-23",
    image: { src: "/catalog/cocoa-tiered-maxi-skirt-set/front.webp", alt: "Linen top and tiered maxi skirt" },
    designs: ["cocoa-tiered-maxi-skirt-set", "botanical-bow-shoulder-mini", "lilac-ruffle-saree", "blush-draped-chiffon-gown"],
    sections: [
      {
        h: "Heat is only half of it",
        p: ["In most of the country the harder problem is humidity. A fabric that lets air through and dries quickly will feel cooler than one that is simply thin. How closely the dress is cut matters as much as what it is made of."],
      },
      {
        h: "Fabric by fabric",
        list: [
          "Linen: the coolest to wear, and it creases. Best for daytime, travel and the office.",
          "Cotton: soft, breathable and easy to wash. Good for everyday dresses and light sarees.",
          "Chiffon and georgette: airy and flowing, with a lining underneath. The lining decides how cool it feels.",
          "Crepe: drapes well and hardly creases. Comfortable in air conditioning and in the evening.",
          "Satin: beautiful in evening light. It shows water marks, so it suits indoor venues better than an open garden at noon.",
          "Tulle and organza: light and full, and best kept off bare skin with a soft lining.",
          "Sequins: warm and heavier than they look. Keep them for the evening, with a smooth lining inside.",
        ],
      },
      {
        h: "Choose by time and place",
        list: [
          "Morning ceremony or garden: linen, cotton or lined chiffon in light colours.",
          "Hotel ballroom: crepe, satin, tulle or lace.",
          "Beach evening: chiffon or cotton. Avoid long trains and delicate beading.",
          "Hill country: crepe or satin with a sleeve. Evenings in Nuwara Eliya are properly cold.",
        ],
      },
      {
        h: "Small things that help",
        p: [
          "Light colours show perspiration less than mid-tones such as grey and pale blue. A looser armhole cools you more than a shorter sleeve. For work, start with our [office wear](/dresses/office); for celebrations, see [wedding guest dresses](/dresses/wedding-guest).",
          "Every Nool & Mal design is made in the fabric that suits its shape, and the design page tells you which one it is.",
        ],
      },
    ],
  },
  {
    slug: "wedding-guest-dress-sri-lanka",
    title: "What to wear to a wedding in Sri Lanka",
    description: "A guest's guide to Sri Lankan wedding outfits: sarees and dresses, colours to avoid, day and evening venues, and dressing for the homecoming.",
    published: "2026-12-23",
    updated: "2026-12-23",
    image: { src: "/catalog/aqua-one-shoulder-cape-gown/front.webp", alt: "Aqua one-shoulder gown with a cape" },
    designs: ["aqua-one-shoulder-cape-gown", "mauve-lace-drape-saree", "satin-capelet-wrap-gown", "blush-draped-chiffon-gown"],
    sections: [
      {
        h: "The quick version",
        p: ["A saree is always right. A long or midi dress is welcome at most hotel receptions. Leave white and ivory to the bride, and read the invitation for a colour theme or dress code before you decide."],
      },
      {
        h: "The ceremony",
        p: [
          "At a poruwa or church ceremony, shoulders covered or a light shawl is a safe choice, and you may be sitting for an hour or more. Pick something you can sit in comfortably. For a Hindu or Muslim wedding, ask the family what guests usually wear; stronger colours are often welcome.",
        ],
      },
      {
        h: "Colours to think twice about",
        list: [
          "White, ivory and very pale champagne: too close to the bride.",
          "All black: worn more often now, but some older relatives still connect it with mourning. Add colour or shine if you are unsure.",
          "The exact shade of the bridesmaids: ask, if you know somebody in the family.",
        ],
      },
      {
        h: "Day, evening and homecoming",
        list: [
          "Day wedding: lighter colours and matte fabrics, closed shoes for a garden.",
          "Evening reception: satin, sequins, deeper colours and a longer hem.",
          "Homecoming: usually more relaxed. A midi or a lighter saree is right.",
        ],
      },
      {
        h: "If you have several weddings in one season",
        p: [
          "One well-fitted design in a colour you can restyle will take you further than three that nearly fit. Change the earrings, the hair and the shoes. See our [wedding guest dresses](/dresses/wedding-guest) and [pre-draped sarees](/dresses/sarees), or read about [fabrics for the weather](/guides/fabrics-for-sri-lankan-weather).",
        ],
      },
    ],
    faqs: [
      { q: "Can I wear a dress instead of a saree?", a: "At most Colombo hotel weddings, yes: a long or midi dress is common. For a traditional family ceremony, a saree or a more covered dress is the safer choice." },
      { q: "Can I wear red to a Sri Lankan wedding?", a: "Usually yes at a Sinhala or Christian wedding. At a Tamil Hindu wedding the bride often wears red or maroon, so choose another strong colour." },
    ],
  },
  {
    slug: "pinterest-photo-to-dress",
    title: "How to turn a Pinterest photo into a real dress",
    description: "What to send a dressmaker with your inspiration photo, what can and can't be copied, and how to get a clear quotation the first time.",
    published: "2026-12-23",
    updated: "2026-12-23",
    image: { src: "/catalog/noir-sequin-sash-gown/back.webp", alt: "Back view of a black sequin gown with a sash" },
    designs: ["noir-sequin-sash-gown", "satin-capelet-wrap-gown", "navy-sequin-fan-party-dress"],
    sections: [
      {
        h: "Choose the photo well",
        p: ["One clear, front-facing picture is worth ten moody ones. Add a back view and a close-up of the detail you love. If you only have a screenshot from a reel, send the link too, because the fabric is easier to read when it moves."],
      },
      {
        h: "Say what you love about it",
        p: ["Is it the neckline, the colour or the way the skirt falls? One sentence tells a dressmaker what must stay and what can change. If you would change something, say that as well: “this, but with sleeves” is a perfect brief."],
      },
      {
        h: "What can change in real life",
        list: [
          "The exact fabric may not be sold in Sri Lanka. A close match in weight and shine is usually possible.",
          "Edited photos bend proportions. The waist will sit where your waist is.",
          "Heavy beading is the slowest part of any dress, so it moves the price and the date the most.",
          "A designer's own print or logo cannot be copied, but a shape or an idea can inspire yours.",
        ],
      },
      {
        h: "What to send for a quick, clear quotation",
        list: [
          "One to five photos, or a link.",
          "The occasion and the date you need it.",
          "The colour you want, if it differs from the photo.",
          "A budget range, so we can suggest where to simplify.",
        ],
        p: ["Our [custom request page](/custom) asks for exactly these and gives you a code to send on WhatsApp. Curious about price first? Read [what a custom dress costs in Sri Lanka](/guides/custom-dress-cost-sri-lanka)."],
      },
    ],
    faqs: [
      { q: "Will it look exactly like the photo?", a: "It will look like the photo made for your body, in fabric that is available here. We tell you before you pay if something in the picture is not possible." },
    ],
  },
];
