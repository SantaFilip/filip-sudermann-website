import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { scrollToSection } from "@/lib/scrollToSection";
import { getLenis } from "@/lib/lenisInstance";

const getHashId = (hash) => {
  const rawId = hash.slice(1);
  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
};

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    // Sprung auf einen Anker (z. B. /#beratung aus dem Deck): auch beim
    // ersten Laden, und erst wenn die Flaeche existiert - die 3D-Buehne
    // kommt als eigenes Paket nach. Bis zu 10 s warten, dann aufgeben.
    if (hash) {
      const id = getHashId(hash);
      let timer;
      const start = Date.now();
      const versuchen = () => {
        const el = document.getElementById(id);
        const buehneFertig = !el?.closest("[data-rotary-index]") || el.closest("[data-rotary-root]");
        if (el && buehneFertig) {
          // Erster Aufruf mit Anker: sofort offen, ohne Gebaeude-Drehfahrt
          const sofort = navigationType === "POP";
          timer = window.setTimeout(() => scrollToSection(id, { sofort }), 50);
        } else if (Date.now() - start < 10000) {
          timer = window.setTimeout(versuchen, 100);
        }
      };
      versuchen();
      return () => window.clearTimeout(timer);
    }

    if (navigationType === "POP") return;

    const lenis = getLenis();
    if (lenis) {
      // immediate, damit der Seitenwechsel nicht als Scroll-Animation laeuft
      lenis.scrollTo(0, { immediate: true });
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navigationType]);

  return null;
}
