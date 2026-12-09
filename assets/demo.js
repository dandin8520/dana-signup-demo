// Demo behaviour of the sign-up page, without the CRM behind it: the terms window (approve only after
// reading to the end), the consent tick, and "continue to payment", which goes to n8n for a fresh SUMIT payment page.
(() => {
  const PAY_ADDRESS = "https://n8n.danalivsits.com/webhook/isracard-demo-pay";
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

  // Every visit starts with the terms not yet approved, also when the browser brings the page back from
  // its memory (pressing Back on SUMIT's page). The filled-in details stay as they are.
  window.addEventListener("pageshow", () => {
    accepted = false;
    consent.checked = false;
    approveButton.disabled = true;
    if (hint) hint.hidden = false;
    body.scrollTop = 0;
    showError("");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = false;
    button.setAttribute("aria-busy", "false");
  });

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
    const button = form.querySelector('button[type="submit"]');
    button.setAttribute("aria-busy", "true");
    button.disabled = true;
    // n8n asks SUMIT for a brand-new payment page on every press and sends the visitor straight to it.
    window.location.href = PAY_ADDRESS;
  });
})();
