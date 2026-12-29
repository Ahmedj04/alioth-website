(() => {
  "use strict";

  // Animate content independently of section backgrounds and sticky cards.
  if ("IntersectionObserver" in window && Element.prototype.animate) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (reduced.matches || target.matches(":focus-within")) continue;
        if (target.hasAttribute("data-scroll-reveal")) {
          target.classList.add("is-revealed");
          continue;
        }
        const animation = target.animate([
          { opacity: 0.25, translate: "0 clamp(20px, 4vh, 40px)" },
          { opacity: 1, translate: "0 0" }
        ], { duration: 680, easing: "cubic-bezier(.2,.75,.2,1)" });
        active.add(animation);
        animation.onfinish = animation.oncancel = () => active.delete(animation);
      }
    });

    reduced.addEventListener("change", () => {
      if (reduced.matches) active.forEach(animation => animation.cancel());
    });

    function observeContent(element) {
      const bounds = element.getBoundingClientRect();
      if (bounds.top >= innerHeight || bounds.bottom <= 0) observer.observe(element);
    }

    document.querySelectorAll("main > section, footer.footer").forEach(section => {
      const container = section.querySelector(":scope > .container") || section;
      if (container.hasAttribute("data-scroll-reveal")) {
        observeContent(container);
      } else if (section.querySelector("[data-scroll-reveal]")) {
        container.querySelectorAll(":scope > :not(.capability-stack)").forEach(observeContent);
      } else if (section.matches(".blog-index")) {
        section.querySelectorAll(".blog-card, .blog-featured").forEach(observeContent);
      } else {
        observeContent(container);
      }
    });
    document.querySelectorAll(".article-content > h2, main section section").forEach(observeContent);
  }

  const menu = document.querySelector("[data-site-menu]");
  if (menu) {
    const trigger = menu.querySelector("summary");
    const panel = menu.querySelector(".menu-panel");
    const servicesLink = document.querySelector('.primary-nav a[href="/services.html"]');
    const desktopQuery = window.matchMedia("(min-width: 821px)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let closeTimer;
    let closeFinishTimer;

    const grid = menu.querySelector(".menu-grid");
    const bidLink = menu.querySelector('.menu-item[href="/bid-development.html"]');
    const branch = document.createElement("div");
    const sectorToggle = document.createElement("button");
    const sectors = document.createElement("div");
    let sectorTimer;

    function showSectors(open) {
      clearTimeout(sectorTimer);
      sectors.hidden = !open;
      sectorToggle.setAttribute("aria-expanded", String(open));
    }

    if (bidLink) {
      branch.className = "bid-branch";
      sectorToggle.type = "button";
      sectorToggle.className = "sector-toggle";
      sectorToggle.setAttribute("aria-label", "Bid writing by sector");
      sectors.className = "sector-links";
      sectors.id = "bid-sector-links";
      sectorToggle.setAttribute("aria-controls", sectors.id);
      showSectors(false);
      const menuIcon = bidLink.querySelector("svg.menu-item__icon");
      for (const [path, label, iconPath] of [
        ["/construction-bid-writing.html", "Construction bid writing",
          "M3 21h10M6 21V3h4v18M6 3 2 8h20L10 3M6 8l4 4-4 4 4 5M18 8v5a2 2 0 1 1-2 2"],
        ["/healthcare-bid-writing.html", "Healthcare & NHS bid writing",
          "M8 6V3h8v3M4 6h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM12 10v7M8.5 13.5h7"],
      ]) {
        const link = document.createElement("a");
        link.className = "menu-item";
        link.href = path;
        if (menuIcon) {
          const icon = menuIcon.cloneNode(false);
          const shape = document.createElementNS(icon.namespaceURI, "path");
          shape.setAttribute("d", iconPath);
          icon.append(shape);
          link.append(icon);
        }
        link.append(label);
        if (location.pathname === path) link.setAttribute("aria-current", "page");
        sectors.append(link);
      }
      bidLink.replaceWith(branch);
      branch.append(bidLink, sectorToggle, sectors);
      sectorToggle.addEventListener("click", () => showSectors(sectors.hidden));
      branch.addEventListener("pointerenter", event => {
        if (!desktopQuery.matches || event.pointerType !== "mouse") return;
        clearTimeout(sectorTimer);
        sectorTimer = setTimeout(() => showSectors(true), 140);
      });
      branch.addEventListener("pointerleave", event => {
        if (!desktopQuery.matches || event.pointerType !== "mouse") return;
        clearTimeout(sectorTimer);
        if (!sectors.contains(document.activeElement)) {
          sectorTimer = setTimeout(() => showSectors(false), 180);
        }
      });
      branch.addEventListener("focusout", event => {
        if (!branch.contains(event.relatedTarget)) showSectors(false);
      });
      branch.addEventListener("keydown", event => {
        if (event.key === "ArrowRight" && !sectors.contains(event.target)) {
          event.preventDefault();
          showSectors(true);
          sectors.firstElementChild.focus();
        } else if (event.key === "ArrowLeft" && !sectors.hidden) {
          event.preventDefault();
          sectorToggle.focus();
          showSectors(false);
        }
      });
    }

    if (grid) {
      const shortcuts = document.createElement("div");
      shortcuts.className = "mobile-shortcuts";
      document.querySelectorAll(".primary-nav a").forEach(link => {
        const shortcut = document.createElement("a");
        shortcut.href = link.href;
        shortcut.textContent = link.textContent.trim();
        if (link.pathname === location.pathname) shortcut.setAttribute("aria-current", "page");
        shortcuts.append(shortcut);
      });
      if (shortcuts.childElementCount) grid.prepend(shortcuts);

      const toggles = [];
      grid.querySelectorAll(".menu-capability").forEach((group, index) => {
        const heading = group.querySelector(".menu-heading");
        const links = group.querySelector(".menu-links");
        if (!heading || !links) return;
        const label = ["Bid & tenders", "Recruitment", "Digital & IT"][index];
        const button = document.createElement("button");
        button.type = "button";
        button.className = "mobile-service";
        links.id ||= "mobile-services-" + index;
        button.setAttribute("aria-controls", links.id);
        button.setAttribute("aria-expanded", "false");
        button.append(heading.querySelector(".menu-icon-badge").cloneNode(true), label);
        const overview = document.createElement("a");
        overview.className = "menu-item mobile-overview";
        overview.href = heading.href;
        overview.textContent = "View all " + label + " services";
        links.append(overview);
        group.prepend(button);
        toggles.push(button);
        button.addEventListener("click", () => {
          showSectors(false);
          const expand = button.getAttribute("aria-expanded") === "false";
          toggles.forEach(toggle => toggle.setAttribute("aria-expanded", String(expand && toggle === button)));
          if (button.getBoundingClientRect().top < panel.getBoundingClientRect().top) {
            panel.scrollTop = 0;
          }
        });
      });
    }

    const isMenuOpen = () => menu.classList.contains("is-open");

    const setMenuOpen = (open) => {
      clearTimeout(closeFinishTimer);
      if (open) {
        if (!menu.open) {
          menu.open = true;
          if (panel) void panel.offsetHeight;
        }
        menu.classList.add("is-open");
        servicesLink?.setAttribute("aria-expanded", "true");
      } else {
        showSectors(false);
        menu.classList.remove("is-open");
        servicesLink?.setAttribute("aria-expanded", "false");
        if (reducedMotionQuery.matches) {
          menu.open = false;
        } else {
          closeFinishTimer = setTimeout(() => {
            if (!menu.classList.contains("is-open")) menu.open = false;
          }, 300);
        }
      }
    };

    const scheduleClose = () => {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => setMenuOpen(false), 150);
    };

    const cancelClose = () => {
      clearTimeout(closeTimer);
      clearTimeout(closeFinishTimer);
    };

    if (trigger) {
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        cancelClose();
        setMenuOpen(!isMenuOpen());
      });
    }

    if (servicesLink && panel) {
      servicesLink.setAttribute("aria-expanded", "false");
      servicesLink.setAttribute("aria-haspopup", "true");
      servicesLink.addEventListener("keydown", event => {
        if (!desktopQuery.matches || event.key !== "ArrowDown") return;
        event.preventDefault();
        cancelClose();
        setMenuOpen(true);
        panel.querySelector(".menu-heading")?.focus();
      });
      menu.addEventListener("focusout", event => {
        if (desktopQuery.matches && event.relatedTarget && !menu.contains(event.relatedTarget)) {
          setMenuOpen(false);
        }
      });
      servicesLink.addEventListener("pointerenter", () => {
        if (!desktopQuery.matches) return;
        cancelClose();
        setMenuOpen(true);
      });
      servicesLink.addEventListener("pointerleave", () => {
        if (!desktopQuery.matches) return;
        scheduleClose();
      });
      panel.addEventListener("pointerenter", () => {
        if (!desktopQuery.matches) return;
        cancelClose();
      });
      panel.addEventListener("pointerleave", () => {
        if (!desktopQuery.matches || menu.querySelector(":focus-visible")) return;
        scheduleClose();
      });
    }

    desktopQuery.addEventListener?.("change", () => {
      cancelClose();
      setMenuOpen(false);
    });

    document.addEventListener("click", (event) => {
      if ((menu.open || isMenuOpen()) && !menu.contains(event.target) && event.target !== servicesLink) {
        cancelClose();
        setMenuOpen(false);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !(menu.open || isMenuOpen())) return;
      if (bidLink && !sectors.hidden) {
        if (branch.contains(document.activeElement)) sectorToggle.focus();
        showSectors(false);
        return;
      }
      const focusInMenu = menu.contains(document.activeElement);
      cancelClose();
      setMenuOpen(false);
      if (focusInMenu) (desktopQuery.matches && servicesLink ? servicesLink : trigger).focus();
    });
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        cancelClose();
        setMenuOpen(false);
        if (link.pathname === location.pathname && link.hash) {
          document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
        }
      });
    });
  }

  document.querySelectorAll(".primary-nav a").forEach((link) => {
    const isArticle = link.pathname === "/blog.html" && location.pathname.startsWith("/blog/");
    if (link.pathname === location.pathname) link.setAttribute("aria-current", "page");
    if (isArticle) link.setAttribute("aria-current", "location");
  });

  const meeting = document.getElementById("meetingPanel");
  if (meeting && typeof meeting.showModal === "function") {
    let opener;
    document.querySelectorAll("[data-meeting]").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        opener = link;
        meeting.showModal();
      });
    });
    meeting.querySelector("[data-close-meeting]").addEventListener("click", () => meeting.close());
    meeting.addEventListener("click", (event) => {
      if (event.target === meeting) meeting.close();
    });
    meeting.addEventListener("close", () => opener?.focus({ preventScroll: true }));
  }

  const cookie = document.getElementById("cookieBanner");
  if (cookie) {
    try {
      cookie.hidden = Boolean(localStorage.getItem("alioth_cookie_ack"));
    } catch {
      cookie.hidden = false;
    }
    cookie.querySelector("[data-cookie]").addEventListener("click", () => {
      try {
        localStorage.setItem("alioth_cookie_ack", "1");
      } catch {
        // The notice can still be dismissed when storage is disabled.
      }
      cookie.hidden = true;
    });
  }

  const enquiry = document.querySelector("#enquiry select[name=route]");
  if (enquiry) {
    const route = new URLSearchParams(location.search).get("route");
    const routeLabels = new Map([
      ["proposal", "COMPETE"],
      ["recruitment", "BUILD"],
      ["grow", "GROW"],
      ["just-talk", "Something else"],
    ]);
    const label = routeLabels.get(route);
    if (label) {
      const option = Array.from(enquiry.options).find((item) => item.text.startsWith(label));
      if (option) enquiry.value = option.value;
    }
  }

  const file = document.getElementById("tenderFile");
  const fileNote = document.getElementById("fileName");
  if (file && fileNote) {
    const extensions = new Set(file.accept.toLowerCase().split(","));
    const maxSizeMb = 10;
    const bytesPerMb = 1_000_000;
    const validateFile = () => {
      const attachment = file.files[0];
      let error = "";
      if (attachment) {
        const extension = attachment.name.slice(attachment.name.lastIndexOf(".")).toLowerCase();
        if (!extensions.has(extension) || !attachment.name.includes(".")) {
          error = "Choose a PDF, DOC, DOCX, XLS, XLSX or ZIP file.";
        } else if (attachment.size > maxSizeMb * bytesPerMb) {
          error = "Choose a file no larger than " + maxSizeMb + " MB.";
        }
      }
      file.setCustomValidity(error);
      if (error) file.setAttribute("aria-invalid", "true");
      else file.removeAttribute("aria-invalid");
      fileNote.textContent = error || (attachment
        ? attachment.name + " · " + (attachment.size / bytesPerMb).toFixed(2) + " MB"
        : "");
    };
    file.addEventListener("change", validateFile);
    window.addEventListener("pageshow", validateFile);
  }

  document.querySelectorAll("form[data-validate]").forEach((form) => {
    const submit = form.querySelector("button[type=submit]");
    const originalText = submit.textContent;
    form.addEventListener("submit", (event) => {
      if (form.getAttribute("aria-busy") === "true") {
        event.preventDefault();
        return;
      }
      form.setAttribute("aria-busy", "true");
      submit.textContent = "Sending…";
    });
    window.addEventListener("pageshow", () => {
      form.removeAttribute("aria-busy");
      submit.textContent = originalText;
    });
  });

  const contents = document.querySelector(".article-toc");
  const article = document.querySelector(".article-content");
  if (contents && article) {
    const headings = Array.from(contents.querySelectorAll('a[href^="#"]'), (link) => ({
      link,
      heading: document.getElementById(link.hash.slice(1)),
    })).filter(({ heading }) => heading && article.contains(heading));
    const header = document.querySelector("[data-header]");
    let activeLink;
    let frame;

    function updateContents() {
      frame = undefined;
      const headerBottom = header.getBoundingClientRect().bottom;
      const readingLine = headerBottom + (window.innerHeight - headerBottom) * .25;
      let current = null;
      for (const { link, heading } of headings) {
        if (heading.getBoundingClientRect().top > readingLine) break;
        current = link;
      }
      if (current === activeLink) return;
      activeLink?.removeAttribute("aria-current");
      current?.setAttribute("aria-current", "location");
      const list = current?.closest("ol");
      if (list && list.scrollHeight > list.clientHeight && !list.matches(":focus-within")) {
        const item = current.getBoundingClientRect();
        const bounds = list.getBoundingClientRect();
        if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom + 4;
        else if (item.top < bounds.top) list.scrollTop -= bounds.top - item.top + 4;
      }
      activeLink = current;
    }

    function scheduleUpdate() {
      if (frame === undefined) frame = requestAnimationFrame(updateContents);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("load", scheduleUpdate);
    updateContents();
  }
})();
