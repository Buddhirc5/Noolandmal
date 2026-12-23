"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// set when the visitor goes back or forward, so the next page is shown without any fading
let returning = false;
if (typeof window !== "undefined") window.addEventListener("popstate", () => (returning = true));

/**
 * One observer for the whole site: any element with [data-reveal] fades/slides in
 * when it enters the viewport. Children of [data-reveal-stagger] get increasing delays.
 */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 },
    );
    const back = returning;
    returning = false;
    const watched = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal-stagger]").forEach((parent) => {
        Array.from(parent.children).forEach((child, i) => {
          const el = child as HTMLElement;
          if (el.hasAttribute("data-reveal")) return;
          el.setAttribute("data-reveal", "");
          el.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 60}ms`);
        });
      });
      // Every element still waiting to appear is (re)checked — including ones armed on an
      // earlier visit. Going "back" restores the previous page's DOM as it was, so armed
      // elements must be observed again or they would stay invisible.
      const waiting = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])"));
      if (!waiting.length) return;
      if (back) return waiting.forEach((el) => el.setAttribute("data-in", "now"));
      // measure everything first, then write, so the browser lays the page out only once
      const vh = window.innerHeight;
      const visible = waiting.map((el) => {
        if (reduce) return true;
        const r = el.getBoundingClientRect();
        return r.top < vh * 0.94 && r.bottom > 0;
      });
      waiting.forEach((el, i) => {
        // never hide what's already on screen — it would delay the first paint
        if (visible[i]) return el.setAttribute("data-in", "");
        el.setAttribute("data-armed", "");
        if (watched.has(el)) return;
        watched.add(el);
        io.observe(el);
      });
    };
    let queued = 0;
    const later = () => {
      if (!queued)
        queued = requestAnimationFrame(() => {
          queued = 0;
          scan();
        });
    };
    scan();
    const main = document.getElementById("main") ?? document.body;
    const mo = new MutationObserver((list) => {
      if (list.some((m) => Array.from(m.addedNodes).some((n) => n.nodeType === 1))) later();
    });
    mo.observe(main, { childList: true, subtree: true });
    // back/forward restores (browser cache or the router's kept page) and scroll restoration
    window.addEventListener("pageshow", later);
    window.addEventListener("popstate", later);
    const late = window.setTimeout(scan, 400);
    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(queued);
      window.removeEventListener("pageshow", later);
      window.removeEventListener("popstate", later);
      window.clearTimeout(late);
    };
  }, [pathname]);
  return null;
}
