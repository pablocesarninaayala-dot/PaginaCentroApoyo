document.documentElement.classList.add("js");

const navigation = document.querySelector("#main-navigation");

if (navigation && window.bootstrap) {
    navigation.addEventListener("click", (event) => {
        if (event.target.closest("a") && window.matchMedia("(max-width: 991.98px)").matches) {
            window.bootstrap.Collapse.getOrCreateInstance(navigation).hide();
        }
    });

    navigation.addEventListener("show.bs.collapse", () => {
        document.querySelector(".navbar-toggler")?.setAttribute("aria-label", "Cerrar menú de navegación");
    });

    navigation.addEventListener("hide.bs.collapse", () => {
        document.querySelector(".navbar-toggler")?.setAttribute("aria-label", "Abrir menú de navegación");
    });
}

const carousel = document.querySelector("[data-carousel]");

if (carousel) {
    const slides = [...carousel.querySelectorAll(".carousel-slide")];
    const indicators = [...carousel.querySelectorAll("[data-slide-to]")];
    const status = carousel.querySelector("[data-carousel-status]");
    const toggle = carousel.querySelector("[data-carousel-toggle]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let activeIndex = 0;
    let timer;
    let manuallyPaused = false;
    let pointerInside = false;
    let focusInside = false;

    const updateSlide = (index, announce = true) => {
        activeIndex = (index + slides.length) % slides.length;

        slides.forEach((slide, slideIndex) => {
            const active = slideIndex === activeIndex;
            slide.classList.toggle("is-active", active);
            slide.setAttribute("aria-hidden", String(!active));

            if (indicators[slideIndex]) {
                indicators[slideIndex].classList.toggle("is-active", active);
                if (active) {
                    indicators[slideIndex].setAttribute("aria-current", "true");
                } else {
                    indicators[slideIndex].removeAttribute("aria-current");
                }
            }
        });

        if (status) {
            status.textContent = `Imagen ${activeIndex + 1} de ${slides.length}`;
            status.setAttribute("aria-live", announce ? "polite" : "off");
        }
    };

    const synchronizeCarousel = () => {
        window.clearInterval(timer);

        const isPaused = manuallyPaused || reducedMotion.matches;
        const isRunning = !isPaused && !pointerInside && !focusInside && !document.hidden;

        if (toggle) {
            toggle.hidden = reducedMotion.matches;
            toggle.setAttribute("aria-label", isPaused ? "Reanudar carrusel" : "Pausar carrusel");
            toggle.innerHTML = `<i class="bi ${isPaused ? "bi-play-fill" : "bi-pause-fill"}" aria-hidden="true"></i>`;
        }

        if (isRunning) {
            timer = window.setInterval(() => updateSlide(activeIndex + 1, false), 6500);
        }
    };

    carousel.querySelector('[data-slide="previous"]')?.addEventListener("click", () => updateSlide(activeIndex - 1));
    carousel.querySelector('[data-slide="next"]')?.addEventListener("click", () => updateSlide(activeIndex + 1));
    indicators.forEach((indicator, index) => indicator.addEventListener("click", () => updateSlide(index)));

    toggle?.addEventListener("click", () => {
        manuallyPaused = !manuallyPaused;
        synchronizeCarousel();
    });

    carousel.addEventListener("mouseenter", () => {
        pointerInside = true;
        synchronizeCarousel();
    });
    carousel.addEventListener("mouseleave", () => {
        pointerInside = false;
        synchronizeCarousel();
    });
    carousel.addEventListener("focusin", () => {
        focusInside = true;
        synchronizeCarousel();
    });
    carousel.addEventListener("focusout", (event) => {
        if (!carousel.contains(event.relatedTarget)) {
            focusInside = false;
            synchronizeCarousel();
        }
    });
    document.addEventListener("visibilitychange", synchronizeCarousel);
    reducedMotion.addEventListener("change", synchronizeCarousel);
    synchronizeCarousel();
}

const revealElements = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach((element) => revealObserver.observe(element));
} else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
}

const year = document.querySelector("#current-year");
if (year) year.textContent = new Date().getFullYear();

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!contactForm.reportValidity()) return;

        const formData = new FormData(contactForm);
        const body = [
            `Hola, mi nombre es ${formData.get("parentName")}.`,
            `Mi correo es ${formData.get("email")}.`,
            `Mi teléfono de contacto es ${formData.get("phone")}.`,
            `Edad de mi hijo/a: ${formData.get("studentAge")}.`,
            `Me interesa: ${formData.get("interest")}.`,
            "",
            "Me gustaría recibir más información."
        ].join("\n");
        const gmailParameters = new URLSearchParams({
            view: "cm",
            fs: "1",
            to: "centroapoyocrecer@gmail.com",
            su: "Consulta de apoyo educativo",
            body
        });
        const feedback = document.querySelector("#form-feedback");

        if (feedback) {
            feedback.textContent = "Gmail se abrirá con tu consulta lista. Revisa el mensaje y pulsa Enviar.";
        }

        window.location.assign(`https://mail.google.com/mail/?${gmailParameters.toString()}`);
    });
}
