const progressBar = document.querySelector(".scroll-progress");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const siteHeader = document.querySelector(".site-header");
const backToTop = document.querySelector(".back-to-top");
const artStage = document.querySelector("#art-stage");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const navSections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...siteNav.querySelectorAll('a[href^="#"]')];
const filterButtons = [...document.querySelectorAll(".filter-chip")];
const projectCards = [...document.querySelectorAll(".project-card")];
const projectResults = document.querySelector(".project-results");
const heroProfilePhoto = document.querySelector("#hero-profile-photo");
const introStatus = document.querySelector("#intro-status");
const avatarIntro = "I'm Battula Ramana Trivedi — a developer shaping useful, thoughtful products with code, data, and generative AI.";

function updateScrollState() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  progressBar.style.width = `${Math.min(progress * 100, 100)}%`;
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);

  const marker = window.innerHeight * 0.32;
  const activeSection = navSections.find((section) => {
    const bounds = section.getBoundingClientRect();
    return bounds.top <= marker && bounds.bottom > marker;
  });

  navLinks.forEach((link) => {
    if (activeSection && link.hash === `#${activeSection.id}`) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const showBackToTop = window.scrollY > 640;
  backToTop.classList.toggle("is-visible", showBackToTop);
  backToTop.setAttribute("aria-hidden", String(!showBackToTop));
  backToTop.tabIndex = showBackToTop ? 0 : -1;
}

let scrollFrame = 0;

window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(() => {
    updateScrollState();
    scrollFrame = 0;
  });
}, { passive: true });
window.addEventListener("resize", updateScrollState, { passive: true });
updateScrollState();

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  menuToggle.querySelector(".sr-only").textContent = isOpen ? "Close navigation" : "Open navigation";
  siteNav.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("pointerdown", (event) => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  if (isOpen && !siteHeader.contains(event.target)) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedFilter = button.dataset.filter;
    let visibleCount = 0;

    projectCards.forEach((card) => {
      const isVisible = selectedFilter === "all" || card.dataset.category === selectedFilter;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    projectResults.textContent = selectedFilter === "all"
      ? `Showing all ${visibleCount} projects`
      : `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
  });
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

function enablePointerTilt(element, surface, strength) {
  surface.addEventListener("pointermove", (event) => {
    const bounds = surface.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    element.style.setProperty("--tilt-x", `${x * strength}deg`);
    element.style.setProperty("--tilt-y", `${-y * strength}deg`);
    element.style.setProperty("--shine-x", element === artStage ? `${x * 150}px` : `${(x + 0.5) * 100}%`);
    element.style.setProperty("--shine-y", element === artStage ? `${y * 150}px` : `${(y + 0.5) * 100}%`);
  });

  surface.addEventListener("pointerleave", () => {
    element.style.removeProperty("--tilt-x");
    element.style.removeProperty("--tilt-y");
    element.style.removeProperty("--shine-x");
    element.style.removeProperty("--shine-y");
  });
}

const heroArt = artStage && artStage.closest(".hero-art");

if (heroArt && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  enablePointerTilt(artStage, heroArt, 7);

  document.querySelectorAll(".project-visual, .capability-card").forEach((element) => {
    enablePointerTilt(element, element, element.matches(".capability-card") ? 3 : 4);
  });

  document.querySelectorAll(".button").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const bounds = button.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      button.style.setProperty("--magnet-x", `${x * 7}px`);
      button.style.setProperty("--magnet-y", `${y * 5}px`);
    });

    button.addEventListener("pointerleave", () => {
      button.style.removeProperty("--magnet-x");
      button.style.removeProperty("--magnet-y");
    });
  });

  heroArt.addEventListener("click", (event) => {
    const bounds = heroArt.getBoundingClientRect();
    const originX = event.clientX - bounds.left;
    const originY = event.clientY - bounds.top;

    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      const distance = 23 + (index % 3) * 9;
      const particle = document.createElement("span");
      particle.className = "magic-burst-particle";
      particle.setAttribute("aria-hidden", "true");
      particle.textContent = index % 2 === 0 ? "✦" : "✳";
      particle.style.setProperty("--spark-x", `${originX}px`);
      particle.style.setProperty("--spark-y", `${originY}px`);
      particle.style.setProperty("--spark-dx", `${Math.cos(angle) * distance}px`);
      particle.style.setProperty("--spark-dy", `${Math.sin(angle) * distance}px`);
      particle.addEventListener("animationend", () => particle.remove(), { once: true });
      heroArt.append(particle);
    }
  });
}

if (heroProfilePhoto && introStatus && "speechSynthesis" in window) {
  let introHasStarted = false;
  let introStartPending = false;
  let gestureFallbackAdded = false;
  let startTimeout = 0;

  function loadVoices() {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length) return Promise.resolve(voices);

    return new Promise((resolve) => {
      let timeoutId = 0;
      const finish = () => {
        window.clearTimeout(timeoutId);
        window.speechSynthesis.removeEventListener("voiceschanged", onVoicesChanged);
        resolve(window.speechSynthesis.getVoices());
      };
      const onVoicesChanged = () => {
        if (window.speechSynthesis.getVoices().length) finish();
      };

      window.speechSynthesis.addEventListener("voiceschanged", onVoicesChanged);
      timeoutId = window.setTimeout(finish, 1500);
    });
  }

  function getPreferredVoice(voices) {
    const femaleNames = /zira|samantha|victoria|karen|susan|sara|serena|female|aria|jenny|emma|ava|heera|priya|veena/i;
    return voices.find((voice) => femaleNames.test(`${voice.name} ${voice.voiceURI}`))
      || voices.find((voice) => /^en/i.test(voice.lang))
      || voices[0]
      || null;
  }

  function startAfterGesture() {
    document.removeEventListener("pointerdown", startAfterGesture);
    document.removeEventListener("keydown", startAfterGesture);
    gestureFallbackAdded = false;
    if (!introHasStarted && !introStartPending) startIntro();
  }

  function enableGestureFallback() {
    if (gestureFallbackAdded) return;
    gestureFallbackAdded = true;
    document.addEventListener("pointerdown", startAfterGesture, { once: true });
    document.addEventListener("keydown", startAfterGesture, { once: true });
  }

  async function startIntro() {
    if (introHasStarted || introStartPending) return;
    introStartPending = true;
    introStatus.textContent = "Starting spoken introduction";
    const voices = await loadVoices();
    const preferredVoice = getPreferredVoice(voices);
    if (document.visibilityState !== "visible") {
      introStartPending = false;
      return;
    }

    const utterance = new SpeechSynthesisUtterance(avatarIntro);
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.rate = 0.92;
    utterance.pitch = 1.2;

    utterance.onstart = () => {
      introHasStarted = true;
      introStartPending = false;
      window.clearTimeout(startTimeout);
      introStatus.textContent = "Speaking in a female voice";
    };

    utterance.onend = () => {
      introStatus.textContent = "Spoken introduction finished";
    };

    utterance.onerror = (event) => {
      introStartPending = false;
      introStatus.textContent = event.error === "not-allowed"
        ? "Autoplay was blocked. Interact with the page to start the introduction."
        : "The spoken introduction could not start.";
      enableGestureFallback();
    };

    window.speechSynthesis.speak(utterance);
    startTimeout = window.setTimeout(() => {
      if (!introHasStarted && introStartPending) {
        introStartPending = false;
        introStatus.textContent = "Waiting for browser permission to speak";
        enableGestureFallback();
      }
    }, 3000);
  }

  function startIntroWhenVisible() {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", startIntroWhenVisible);
    startIntro();
  }

  window.setTimeout(() => {
    if (document.visibilityState === "visible") {
      startIntroWhenVisible();
    } else {
      document.addEventListener("visibilitychange", startIntroWhenVisible);
    }
  }, 500);

  window.addEventListener("beforeunload", () => window.speechSynthesis.cancel());
} else if (heroProfilePhoto && introStatus) {
  introStatus.textContent = "Speech playback isn't supported in this browser.";
}

document.querySelector("#year").textContent = new Date().getFullYear();
