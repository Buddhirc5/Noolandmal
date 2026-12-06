// Short, factual guides answering real search questions. Keep figures in sync with the catalogue.
export interface Guide {
  slug: string;
  title: string;
  description: string;
  updated: string;
  sections: { h: string; p: string[] }[];
}

export const guides: Guide[] = [
  {
    slug: "custom-dress-cost-sri-lanka",
    title: "How much does a custom dress cost in Sri Lanka?",
    description: "A practical breakdown of made-to-order dress prices in Sri Lanka — what you pay for fabric, design details, size and timing.",
    updated: "2026-12-06",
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
    updated: "2026-11-24",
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
];
