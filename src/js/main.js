document.addEventListener("DOMContentLoaded", () => {
  const burger = document.querySelector(".navbar-burger");
  const menu = document.getElementById("site-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const viewerModal = document.getElementById("viewer-modal");
  const viewerTitle = document.getElementById("viewer-title");
  const viewerSubtitle = document.getElementById("viewer-subtitle");
  const pdfFrame = document.getElementById("pdf-frame");
  const canvaFrame = document.getElementById("canva-frame");
  const pdfFrameWrap = document.getElementById("pdf-frame-wrap");
  const canvaFrameWrap = document.getElementById("canva-frame-wrap");
  const openNewTab = document.getElementById("open-new-tab");
  const downloadPdf = document.getElementById("download-pdf");
  const openCanva = document.getElementById("open-canva");
  const downloadDocx = document.getElementById("download-docx");
  const docxPreview = document.getElementById("docx-preview");
  const backToTop = document.getElementById("back-to-top");
  let lastFocusedElement = null;
  let scrollTicking = false;

  // Menú hamburguesa: actualiza tanto la apariencia de Bulma como el estado accesible.
  burger.addEventListener("click", () => {
    const isOpen = burger.classList.toggle("is-active");
    menu.classList.toggle("is-active", isOpen);
    burger.setAttribute("aria-expanded", String(isOpen));
    burger.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      burger.classList.remove("is-active");
      menu.classList.remove("is-active");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Abrir menú de navegación");
    });
  });

  // Observa secciones para animarlas y mantener resaltado el enlace activo.
  const revealElements = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));

  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("is-active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
  sections.forEach((section) => sectionObserver.observe(section));

  // Abre la vista previa según el tipo de evidencia y mantiene un único modal reutilizable.
  document.querySelectorAll(".js-open-viewer").forEach((button) => {
    button.addEventListener("click", () => {
      const { type, src, title } = button.dataset;
      if (!type || !src || !title) {
        console.error("La evidencia necesita data-type, data-src y data-title.");
        return;
      }

      lastFocusedElement = button;
      viewerTitle.textContent = title;
      viewerSubtitle.textContent = {
        pdf: "Documento PDF · Vista previa",
        canva: "Presentación de Canva",
        docx: "Documento Word · descarga"
      }[type] || "Vista previa";
      pdfFrame.src = "";
      canvaFrame.src = "";
      pdfFrameWrap.hidden = type !== "pdf";
      canvaFrameWrap.hidden = type !== "canva";
      docxPreview.hidden = type !== "docx";
      openNewTab.hidden = type !== "pdf";
      downloadPdf.hidden = type !== "pdf";
      openCanva.hidden = type !== "canva";
      downloadDocx.hidden = type !== "docx";
      openNewTab.href = "#";
      downloadPdf.href = "#";
      openCanva.href = "#";
      downloadDocx.href = "#";

      if (type === "pdf") {
        const pdfUrl = `${src}#toolbar=1`;
        pdfFrame.src = pdfUrl;
        openNewTab.href = src;
        downloadPdf.href = src;
      } else if (type === "canva") {
        canvaFrame.src = src;
        const canvaUrl = src.replace("?embed", "");
        openCanva.href = canvaUrl;
      } else if (type === "docx") {
        downloadDocx.href = src;
      } else {
        console.error(`Tipo de evidencia no soportado: ${type}`);
        return;
      }

      openModal(viewerModal);
    });
  });

  function openModal(modal) {
    modal.classList.add("is-active");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-clipped");
    const closeButton = modal.querySelector(".delete");
    if (closeButton) closeButton.focus();
  }

  function closeModal(modal) {
    if (!modal.classList.contains("is-active")) return;
    modal.classList.remove("is-active");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-clipped");

    if (modal === viewerModal) {
      pdfFrame.src = "";
      canvaFrame.src = "";
      openNewTab.href = "#";
      downloadPdf.href = "#";
      openCanva.href = "#";
      downloadDocx.href = "#";
    }

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  document.querySelectorAll(".js-close-viewer").forEach((element) => {
    element.addEventListener("click", () => closeModal(viewerModal));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeModal(viewerModal);
  });

  // Botón flotante y posición de la navegación mientras se desplaza la página.
  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      backToTop.classList.toggle("is-visible", window.scrollY > 420);
      scrollTicking = false;
    });
  }, { passive: true });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});
