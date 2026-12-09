// Demo behaviour of the sign-up page, without the CRM behind it: the terms window (approve only after
// reading to the end), the consent tick, and "continue to payment", which opens the fixed SUMIT payment page.
(() => {
  const form = document.getElementById("demo-form");
  const consent = form.querySelector('input[name="consent"]');
  const gate = form.querySelector(".agreement-consent-gate");
  const dialog = document.querySelector(".agreement-terms-dialog");
  const body = dialog.querySelector(".agreement-dialog-body");
  const [closeButton, approveButton] = dialog.querySelectorAll(".agreement-dialog-foot button");
  const hint = dialog.querySelector(".agreement-dialog-hint");
  let accepted = false;

  function checkEnd() {
    if (body.scrollTop + body.clientHeight >= body.scrollHeight - 8) {
      approveButton.disabled = false;
      if (hint) hint.hidden = true;
    }
  }
  function openTerms() {
    dialog.showModal();
    checkEnd();
  }
  function showError(message) {
    gate.classList.toggle("has-error", Boolean(message));
    consent.setAttribute("aria-invalid", String(Boolean(message)));
    let bubble = gate.querySelector(".agreement-field-bubble");
    if (!message) return bubble?.remove();
    if (!bubble) {
      bubble = document.createElement("div");
      bubble.className = "agreement-field-bubble";
      bubble.setAttribute("role", "status");
      gate.append(bubble);
    }
    bubble.textContent = message;
  }

  body.addEventListener("scroll", checkEnd);
  form.querySelector(".agreement-text-link-inline").addEventListener("click", (event) => {
    event.preventDefault();
    openTerms();
  });
  consent.addEventListener("change", () => {
    if (!consent.checked) return;
    if (accepted) return showError("");
    consent.checked = false;
    openTerms();
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  approveButton.addEventListener("click", () => {
    accepted = true;
    consent.checked = true;
    showError("");
    dialog.close();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!consent.checked) {
      showError("יש לאשר את התקנון כדי להמשיך");
      gate.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!window.DEMO_PAY_URL) {
      alert("קישור התשלום עדיין לא הוגדר בדף ההדגמה.");
      return;
    }
    const button = form.querySelector('button[type="submit"]');
    button.setAttribute("aria-busy", "true");
    window.location.href = window.DEMO_PAY_URL;
  });
})();
