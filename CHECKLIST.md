# MEDLABS | Implementation and release checklist

## Audit and design decisions

With owner approval, the baseline was dot’s MEDLABS v0.2 source at revision 1809f27. The separate medpharma checkout and server were unavailable. The saved v1 identity study and the four locally rendered v0.2 routes were reviewed. The existing schema included requests, sessions, workflow and events. It contained no inventory, price, invoice, pharmacist or licensing records. No hosted data was copied.

| Area | Decision |
| --- | --- |
| Landing and Home | Both led with the same slogan. The mobile page prioritised a queue of forms over branch information. Both URLs now serve the same homepage. |
| About | Replace test instructions with information on how the two counters handle unclear prescriptions and missing stock. |
| Staff | Keep reference filters, revision checks, activity history and assignments behind separate access. Add branch-specific publishing. |
| Reference | The reference gives its product the strongest visual position. The miniature shopfront and scooter establish the neighbourhood setting here. The fascia, clock and twin-arch mark inspired the blue and yellow print system. The shop and equipment are generated illustrations. |
| First proof | The desktop headline nearly touched the tree. An isolated final word weakened both layouts. The refined version keeps the opening hours together and aligns the shopfront with the top of the hero. |

Compare the before-index, draft-index, refined-index and after-index files in proofs at 1440 and 390 pixels. Additional screenshots cover individual routes, the private staff view and mobile stock.

## Completed locally

- [x] A single name setting in app/config.js for visible branding, shop fascia, metadata and print. Rebuild and regenerate standees after any rename.
- [x] Branch and language preferences, separate guest paths, lab time preferences, session-gated prescription review, collection or delivery and browser-specific history. Sign-out revokes gated actions. Browser history remains visible on that profile.
- [x] Additive migration 0003. Staff must start review and choose one of four outcomes before closing a prescription. No action authorises supply.
- [x] Branch disclosures with professional fields pending, public list and PTC fields, conditional PTR, filters, print and CSV. INR prices use integer paise. Quantities and lot codes stay private.
- [x] Availability from unexpired batches. Draft validation checks identifiers, prices and changes in stock status. Successful publication records a timestamp. The console flags a review after seven days.
- [x] Four single-page A4 and A5 counter prints. Software decoding of rendered PDFs matched the branch URLs.
- [x] Production build and packaged route checks. Regression tests include old data, session expiry, cross-branch denial, stale revisions, stock changes, overdue dates, price suppression and prior snapshot retention.
- [x] Chromium exercised the prescription path through review, account status, publishing, searches, filters, three language choices and customer copy checks. Screenshots reviewed at desktop and phone widths. No external request observed during the scripted flow.

## Before any public use

- [ ] Verify the name, domain, trademark position and premises imagery. Obtain each legal name, address, drug licence numbers and holders, registered pharmacist details, approved photo, council number and authority. Verify phone numbers, directions, hours and delivery terms. Calls and map pins are withheld.
- [ ] Confirm local requirements separately with Haryana and Chandigarh authorities. The Uttar Pradesh initiative was a design reference only. Check current amendments and the [NPPA memorandum of 4 February 2025](https://www.nppaipdms.gov.in/HIS/hisglobal/newassets/documents/guidelines/O.M.%20dt%2004-02-2025on%20para%2024%20and%2025.pdf) on DPCO paragraphs 24 and 25 with counsel. Consult the [CDSCO directory](https://cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/SLA-List-6.pdf) for authority contacts.
- [ ] Import verified manufacturer or marketer price lists and authorised batches. No prices, quotations or bills were fabricated. Price confirmation remains a counter discussion. Enable hospitalDisclosure only after branch-specific approval. No live inventory connection or batch-entry interface is included.
- [ ] Replace temporary keys and browser-scoped queues with verified identities, durable storage, audit controls and approved consent, retention and privacy policies. No real documents, medical details, appointments, messaging, payments or dispensing.
- [ ] Complete native-language review for remaining English terms, names, abbreviations and staff screens. Perform assistive technology and device tests. Set PRINT_ORIGIN to the verified public HTTPS origin only at rollout. Regenerate and scan each print on real phones. A phone cannot reach the host computer via 127.0.0.1.
