import { SYLLABUS_MODULES, PRESCRIBED_BOOKS } from "./syllabus.js";
import {
  initHeroCanvas,
  initDifferentiationLab,
  initIntegrationLab,
  initGradientLab,
  initCurlLab,
  initVectorLab
} from "./visualizers.js";

/**
 * Scroll-driven multi-layer parallax engine & telemetry updater.
 */
function initParallaxEngine() {
  const layers = Array.from(document.querySelectorAll("[data-parallax]"));
  const progressBar = document.getElementById("scroll-progress-bar");
  const telY = document.getElementById("tel-y");
  const telV = document.getElementById("tel-v");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentY = window.scrollY;
  let lastY = currentY;
  let smoothedV = 0;

  function update() {
    const targetY = window.scrollY;
    const rawVelocity = targetY - lastY;
    lastY = targetY;
    smoothedV = smoothedV * 0.82 + rawVelocity * 0.18;
    currentY += (targetY - currentY) * 0.18;

    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const progress = Math.min(Math.max(targetY / maxScroll, 0), 1);

    if (progressBar) {
      progressBar.style.height = `${(progress * 100).toFixed(1)}%`;
    }
    if (telY) {
      telY.textContent = String(Math.round(targetY));
    }
    if (telV) {
      telV.textContent = smoothedV.toFixed(1);
    }

    if (!prefersReducedMotion) {
      for (const el of layers) {
        const speed = parseFloat(el.dataset.parallax || "0");
        const rotateFactor = parseFloat(el.dataset.rotate || "0");
        const rect = el.getBoundingClientRect();

        // Background fixed elements shift with global scrollY; in-flow sections shift relative to viewport center.
        const isFixedBackdrop = Boolean(el.closest(".parallax-backdrop"));
        const offset = isFixedBackdrop
          ? -currentY * speed
          : (rect.top + rect.height * 0.5 - window.innerHeight * 0.5) * speed * 0.35;

        const rotation = rotateFactor ? ` rotate(${(currentY * rotateFactor).toFixed(2)}deg)` : "";
        el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)${rotation}`;
      }
    }

    requestAnimationFrame(update);
  }

  requestAnimationFrame(update);

  return () => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    return Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  };
}

/**
 * Reveal animations and active chapter tracking for top nav + right rail.
 */
function initChapterObservers() {
  const reveals = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );
  reveals.forEach((el) => revealObserver.observe(el));

  const sections = document.querySelectorAll("[data-chapter]");
  const navLinks = document.querySelectorAll("[data-nav]");
  const railLinks = document.querySelectorAll("#rail-dots a");

  const chapterObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const activeId = entry.target.dataset.chapter;
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.dataset.nav === activeId);
        });
        railLinks.forEach((link) => {
          link.classList.toggle("active", link.dataset.section === activeId);
        });
      }
    },
    { rootMargin: "-35% 0px -45% 0px" }
  );
  sections.forEach((sec) => chapterObserver.observe(sec));
}

/**
 * Renders the NMIMS Indore B.Tech AI & DS Syllabus Explorer & Textbooks.
 */
function initSyllabusExplorer() {
  const grid = document.getElementById("syllabus-grid");
  const booksGrid = document.getElementById("books-grid");
  const tabButtons = document.querySelectorAll(".tab-btn");

  function renderModules(filter) {
    const items =
      filter === "all"
        ? SYLLABUS_MODULES
        : SYLLABUS_MODULES.filter((mod) => mod.category === filter);

    grid.innerHTML = items
      .map(
        (mod) => `
        <article class="syllabus-card">
          <div class="syllabus-meta">
            <span>${mod.semester}</span>
            <span>${mod.unit}</span>
          </div>
          <h3>${mod.title}</h3>
          <ul>
            ${mod.topics.map((topic) => `<li>${topic}</li>`).join("")}
          </ul>
          <div class="ai-bridge-box">
            <strong>AI &amp; Data Science Applicability:</strong> ${mod.aiBridge}
          </div>
        </article>
      `
      )
      .join("");
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderModules(btn.dataset.tab);
    });
  });

  booksGrid.innerHTML = PRESCRIBED_BOOKS.map(
    (book) => `
      <div class="book-card">
        <strong>${book.author}</strong>
        <span>${book.title}</span>
        <small>${book.publisher}</small>
      </div>
    `
  ).join("");

  renderModules("all");
}

document.addEventListener("DOMContentLoaded", () => {
  const getScrollProgress = initParallaxEngine();
  initChapterObservers();
  initSyllabusExplorer();

  initHeroCanvas(getScrollProgress);
  initDifferentiationLab();
  initIntegrationLab();
  initGradientLab();
  initCurlLab();
  initVectorLab();
});
