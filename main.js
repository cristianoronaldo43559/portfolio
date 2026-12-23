/* Kunal Sharma portfolio interactions */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Footer year
  $$("[data-year]").forEach(node => {
    node.textContent = new Date().getFullYear();
  });

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("menu-open", isOpen);
    });

    $$("a", mainNav).forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
      });
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
      }
    });
  }

  // Scroll progress indicator
  const progress = $("#scrollProgress");
  let ticking = false;

  const updateProgress = () => {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${Math.min(100, Math.max(0, amount))}%`;
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  updateProgress();

  // Reveal-on-scroll animations. Content remains visible if observer is unavailable.
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Copy Discord username (works on HTTPS or localhost; fallback for unsupported clipboard).
  const copyButton = $("#copyDiscord");
  const copyStatus = $("#copyStatus");
  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const username = "_.cristiano_ronaldo";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(username);
        } else {
          const temporary = document.createElement("textarea");
          temporary.value = username;
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.appendChild(temporary);
          temporary.select();
          const copied = document.execCommand("copy");
          temporary.remove();
          if (!copied) throw new Error("Clipboard unavailable");
        }
        if (copyStatus) copyStatus.textContent = "Copied to clipboard.";
      } catch (error) {
        if (copyStatus) copyStatus.textContent = "Copy unavailable — select the username above.";
      }
    });
  }

  // Contact form: FormSubmit AJAX endpoint.
  // First submission may require activation of the receiving email address.
  const contactForm = $("#contactForm");
  if (contactForm) {
    const submitButton = $("#sendButton");
    const formStatus = $("#formStatus");

    contactForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!contactForm.reportValidity()) return;

      const name = $("#senderName").value.trim();
      const email = $("#senderEmail").value.trim();
      const message = $("#senderMessage").value.trim();

      if (!name || !email || !message) {
        formStatus.textContent = "Please complete all fields.";
        formStatus.className = "form-status error";
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
      formStatus.textContent = "Sending your message securely...";
      formStatus.className = "form-status";

      const payload = {
        name,
        email,
        message,
        _subject: `Portfolio message from ${name}`,
        _captcha: "true",
        _template: "table"
      };

      try {
        const response = await fetch("https://formsubmit.co/ajax/sharmakunal66343@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json();
        const success = result.success === true || result.success === "true";

        if (!response.ok || !success) {
          throw new Error(result.message || "The form service did not accept the message.");
        }

        contactForm.reset();
        formStatus.textContent = "Message sent. Thanks for reaching out!";
        formStatus.className = "form-status success";
      } catch (error) {
        console.error("Contact form submission failed:", error);
        formStatus.textContent = "Couldn't send right now. Email me directly using the address on this page.";
        formStatus.className = "form-status error";
      } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = 'Send message <span>↗</span>';
      }
    });
  }
})();