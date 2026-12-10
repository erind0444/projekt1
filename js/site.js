const menuToggle = document.querySelector(".menu-toggle");
        const navLinks = document.getElementById("nav-links");
        menuToggle.addEventListener("click", () => {
            const expanded = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!expanded));
            menuToggle.setAttribute("aria-label", window.translateSiteText(expanded ? "Hap menynë" : "Mbyll menynë"));
            navLinks.classList.toggle("open", !expanded);
        });
        navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", window.translateSiteText("Hap menynë"));
        }));

        document.getElementById("year").textContent = new Date().getFullYear();

        if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const observer = new IntersectionObserver((entries, currentObserver) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        currentObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });
            document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
        } else {
            document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
        }
