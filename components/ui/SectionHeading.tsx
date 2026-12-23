import { Accent } from "./Accent";

export function SectionHeading({ eyebrow, title, sub, align = "center", as: As = "h2" }: { eyebrow: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; align?: "left" | "center"; as?: "h1" | "h2" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <As className="h-display mt-4 text-[2.5rem] leading-[1.04] sm:text-[3.4rem]">
        {typeof title === "string" ? <Accent text={title} /> : title}
      </As>
      {sub && <p className={`mt-5 text-[16px] leading-7 text-muted ${align === "center" ? "mx-auto max-w-xl" : ""}`}>{sub}</p>}
    </div>
  );
}
