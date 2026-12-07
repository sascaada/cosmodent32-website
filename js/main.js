/* ============================================================
   COSMODENT32 — interactions
   ============================================================ */

// TODO: replace with the clinic's real WhatsApp number (country code, no +).
const WHATSAPP = "919097239094";

document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- sticky header + back to top ---------- */
  const header = document.getElementById("header");
  const toTop = document.getElementById("toTop");
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    toTop.classList.toggle("is-visible", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- mobile menu ---------- */
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1120) setMenu(false);
  });

  /* ---------- animated stats ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animate = (el) => {
    const target = Number(el.dataset.count);
    if (reduceMotion) {
      el.textContent = target.toLocaleString("en-IN");
      return;
    }
    const start = performance.now();
    const duration = 1500;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => io.observe(el));
  } else {
    counters.forEach(animate);
  }

  /* ---------- review slider ---------- */
  const reviews = document.getElementById("reviews");
  const step = () => {
    const [a, b] = reviews.children;
    return b ? b.offsetLeft - a.offsetLeft : reviews.clientWidth;
  };
  document.getElementById("prevReview").addEventListener("click", () => {
    reviews.scrollBy({ left: -step(), behavior: "smooth" });
  });
  document.getElementById("nextReview").addEventListener("click", () => {
    reviews.scrollBy({ left: step(), behavior: "smooth" });
  });

  /* ---------- hero slideshow ---------- */
  const slides = [...document.querySelectorAll(".hero__bg")];
  if (slides.length > 1 && !reduceMotion) {
    let i = 0;
    setInterval(() => {
      slides[i].classList.remove("is-active");
      i = (i + 1) % slides.length;
      slides[i].classList.add("is-active");
    }, 3500);
  }

  /* ---------- scroll reveal ---------- */
  document.documentElement.classList.add("js");
  const reveals = [...document.querySelectorAll(".reveal")];
  if (reveals.length && !reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- service links preselect the form ---------- */
  const serviceSelect = document.getElementById("service");
  document.querySelectorAll("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      const match = [...serviceSelect.options].find((o) => o.value === link.dataset.service);
      if (match) serviceSelect.value = match.value;
    });
  });

  /* ---------- appointment form -> WhatsApp ---------- */
  const form = document.getElementById("bookingForm");
  const note = document.getElementById("formNote");
  const date = document.getElementById("date");
  const today = () => new Date().toISOString().split("T")[0];
  date.min = today();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const lines = [
      "Hello COSMODENT32, I would like to book an appointment.",
      "",
      `Name: ${data.get("name").trim()}`,
      `Phone: ${data.get("phone").trim()}`,
      `Treatment: ${data.get("service")}`,
    ];
    if (data.get("date")) lines.push(`Preferred date: ${data.get("date")}`);
    if (data.get("message").trim()) lines.push(`Message: ${data.get("message").trim()}`);

    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    note.textContent = "Opening WhatsApp — please send the message to confirm.";
    form.reset();
    date.min = today();
  });

  /* ---------- oral care article dialogs ---------- */
  document.querySelectorAll("[data-article]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dialog = document.getElementById(btn.dataset.article);
      if (dialog) dialog.showModal();
    });
  });
  document.querySelectorAll(".article-modal").forEach((dialog) => {
    dialog.querySelectorAll("[data-close-article]").forEach((el) => {
      el.addEventListener("click", () => dialog.close());
    });
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  });
});
