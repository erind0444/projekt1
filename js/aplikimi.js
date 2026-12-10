const form = document.getElementById("application-form");
        const vatInputs = document.querySelectorAll('input[name="vatStatus"]');
        const capitalSelect = document.getElementById("capital");
        const quoteValue = document.getElementById("quote-value");
        const lookupMessage = document.getElementById("lookup-message");
        const businessNumber = document.getElementById("business-number");
        const feedback = document.getElementById("form-feedback");

        function updateQuote() {
            const vatStatus = document.querySelector('input[name="vatStatus"]:checked')?.value;
            const capital = capitalSelect.value;
            if (!vatStatus || !capital) {
                quoteValue.textContent = "Plotësoni profilin";
                return;
            }
            if (vatStatus === "unknown") {
                quoteValue.textContent = "Pas konfirmimit";
                return;
            }
            const base = vatStatus === "yes" ? 120 : 70;
            const adjustment = capital.endsWith("large") ? 70 : 0;
            quoteValue.textContent = `nga ${base + adjustment}€ / muaj`;
        }

        vatInputs.forEach((input) => input.addEventListener("change", updateQuote));
        capitalSelect.addEventListener("change", updateQuote);

        document.getElementById("lookup-button").addEventListener("click", () => {
            if (!businessNumber.value.trim()) {
                lookupMessage.textContent = "Shënoni fillimisht numrin unik 10-shifror. Ky formular nuk lidhet drejtpërdrejt me ATK-në.";
                businessNumber.focus();
                return;
            }
            if (!/^\d{10}$/.test(businessNumber.value.trim())) {
                lookupMessage.textContent = "Numri duhet të përmbajë saktësisht 10 shifra. Verifikimi zyrtar i ATK-së nuk është i integruar.";
                businessNumber.focus();
                return;
            }
            lookupMessage.textContent = "Numri u pranua për aplikim, por statusi nuk u verifikua: kërkohet integrim zyrtar me ATK-në.";
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            feedback.classList.remove("visible");
            if (!form.reportValidity()) return;

            const data = new FormData(form);
            const payload = Object.fromEntries(data.entries());
            payload.consent = data.has("consent");

            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.setAttribute("aria-busy", "true");
            feedback.textContent = "Aplikimi po dërgohet...";
            feedback.classList.add("visible");

            try {
                const response = await fetch("api/submit-application.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Aplikimi nuk u dërgua. Ju lutemi provoni përsëri.");
                }

                feedback.textContent = result.message;
                form.reset();
                updateQuote();
            } catch (error) {
                feedback.textContent = error instanceof Error
                    ? error.message
                    : "Nuk u lidhëm me serverin. Ju lutemi provoni përsëri.";
            } finally {
                submitButton.disabled = false;
                submitButton.removeAttribute("aria-busy");
                feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
        });
