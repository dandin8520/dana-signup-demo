// Asks SUMIT for a fresh payment page for the demo and writes its link to pay-url.json, which the demo's
// "להמשיך לתשלום" button reads when it is pressed. Run by .github/workflows/refresh-pay-page.yml every
// 15 minutes, so a page that was paid or has expired is replaced without anyone doing anything.
// Needs the repository secrets SUMIT_COMPANY_ID and SUMIT_API_KEY. The key is never printed.
import { writeFileSync } from "node:fs";

const companyId = Number(process.env.SUMIT_COMPANY_ID);
const apiKey = process.env.SUMIT_API_KEY;
if (!Number.isFinite(companyId) || companyId <= 0 || !apiKey) {
  console.error("The SUMIT_COMPANY_ID and SUMIT_API_KEY secrets are not set on this repository.");
  process.exit(1);
}

// A page outlives its 15-minute turn by a day, so a visitor with a slightly older copy of the demo still lands on a working page.
const PAGE_HOURS = 24;

const body = {
  Credentials: { CompanyID: companyId, APIKey: apiKey },
  Customer: { Name: "Isracard demo", Phone: null, EmailAddress: null, ExternalIdentifier: "isracard-demo", SearchMode: 2 },
  Items: [{
    Item: { Name: "שיעורי אנגלית פרטיים", ExternalIdentifier: "CRM-item-isracard-demo", SearchMode: 2 },
    Description: "16 שיעורים | 45 דק'",
    UnitPrice: 1920,
  }],
  VATIncluded: true,
  RedirectURL: null,
  // Far above any real payment request number, so the CRM's payment check never matches a demo payment to a family.
  ExternalIdentifier: "CRM-900000001",
  MaximumPayments: 3,
  ExpirationHours: PAGE_HOURS,
  Header: "שם תלמיד/ה: Noa Isracard",
  DocumentDescription: "שם תלמיד/ה: Noa Isracard",
  DraftDocument: false,
  PreventSavingPaymentMethod: true,
  UpdateCustomerOnSuccess: false,
};

let envelope;
try {
  const response = await fetch("https://api.sumit.co.il/billing/payments/beginredirect/", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  envelope = await response.json();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
} catch (error) {
  console.error(`Could not reach SUMIT: ${error instanceof Error ? error.message : error}. The previous page stays on the demo.`);
  process.exit(1);
}
const url = envelope?.Data?.RedirectURL;
if (envelope?.Status !== 0 || typeof url !== "string" || !url.startsWith("https://")) {
  console.error(`SUMIT refused (status ${envelope?.Status}: ${envelope?.UserErrorMessage ?? "no message"}). The previous page stays on the demo.`);
  process.exit(1);
}

const until = new Date(Date.now() + PAGE_HOURS * 3_600_000);
writeFileSync("pay-url.json", JSON.stringify({ url, until: until.toISOString() }) + "\n");
console.log(`New SUMIT payment page made, valid until ${until.toLocaleString("en-GB", { timeZone: "Asia/Jerusalem" })} (Jerusalem time).`);
