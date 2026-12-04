# Fortis Cerebrum One: project document register

Register of project documents for the Project Assistant knowledge collection. It records what exists, who owns it and whether its wording may be indexed. Only wording that is **published** or **explicitly approved for public release** goes into the assistant's index ([app/content/knowledge/entries.json](../../app/content/knowledge/entries.json)).

Last updated: 3 December 2026 · Maintained by: the website team, with Anthony and the Fortis project team

## How to read this register

- **Public-release status:** *Published* (live on the website), *Approved* (signed off for public use, not yet on the website), *Pending approval* (drafted, waiting for sign-off), *Not yet available*, or *Internal: do not index*.
- **In assistant index:** the knowledge entry IDs built from the document. Wording marked pending approval is served only on Preview for testing, never in Production.
- **Owner:** the person who approves changes to the wording. "To confirm" means Anthony needs to name an owner.

## Register

| # | Document | Date / version | Owner | Public-release status | In assistant index | Notes |
|---|---|---|---|---|---|---|
| 0 | **Official document: "Fortis Cerebrum Website" (Draft website content)** | 1 Dec 2026 | Fortis | Governs all website text | 29 passage entries; every served answer | **The source of truth.** Every answer the assistant serves is verbatim text from this document (checked by `npm test` against `tests/fixtures/official-document.txt`). |
| 1 | Community website: Overview section | 1 Dec 2026 (site copy) | To confirm | Published | `site-overview` | Verbatim website copy. |
| 2 | Community website: Powering our digital world section | 1 Dec 2026 (site copy) | To confirm | Published | Covered by the "Data centres explained" FAQs | General background, not project commitments. |
| 3 | Community website: Responsible design section (five design priorities and commitment) | 1 Dec 2026 (site copy) | To confirm | Published | `design-renewable-energy`, `design-cooling`, `design-water`, `design-community-impacts`, `design-standards`, `design-commitment` | Verbatim website copy. |
| 4 | Community website: Project timeline | 1 Dec 2026 (site copy) | To confirm | Published | `timeline-milestones` | Dates are indicative and targets, subject to approvals. |
| 5 | Community website: Ask a question prepared questions (28) | 3 Dec 2026, v2 | To confirm | Published | 28 FAQ entries (`what-is-project` … `contact`) | The questions are website UI. Since v2 their **answers are verbatim passages from the official document** (`docRefs`); the earlier drafted answers are no longer served. |
| 6 | Water and cooling answer (Anthony) | 3 Dec 2026 | Anthony | **Retired: not in the official document** | `water-v2` (retired) | Not served anywhere. Reinstate only once this wording is added to the official document. |
| 7 | Have your say survey (questions and privacy wording) | 1 Dec 2026 (site copy) | To confirm | Published | Referenced by `have-your-say`, `formal-submission` | Survey **responses** are resident submissions: never indexed. |
| 8 | Social Impact Assessment (approved public summary) | Not yet available | To confirm | Not yet available | None | Add an approved summary when released. The full report stays out of the index unless released in full. |
| 9 | Community Benefits Statement (approved public summary) | Not yet available | To confirm | Not yet available | None | Add when approved. Until then the assistant says benefits and job numbers have not been published. |
| 10 | Development application and supporting technical studies | Not yet lodged (target mid-2027) | To confirm | Not yet available | None | Index only the public versions once lodged and published by the assessing authority. |
| 11 | Noise, traffic, flooding, ecology and other technical assessments | In preparation | To confirm | Internal: do not index | None | Consultant reports stay out of the index. Index approved public summaries when released. |
| 12 | Energy supply and grid connection arrangements | Not yet announced | To confirm | Not yet available | None | Household electricity bills and grid impacts: no published answer yet. |
| 13 | Commercial documents, contact lists, resident submissions | — | — | Internal: do not index | None | Never indexed. |

## Topics to prioritise (from the brief)

| Topic | Published answer today | Gap to close |
|---|---|---|
| Planning and approvals | `approved`, `assessment`, `formal-submission`, `timeline-milestones` | Which authority assesses the application (council or state) has not been published. |
| Cooling and water | `cooling`, `design-cooling`, `design-water`, `water` (`water-v2` pending) | Approve `water-v2`. Total site water use is still to be determined. |
| Power and grid | `electricity`, `renewable`, `design-renewable-energy` | Grid connection, energy supply contracts, effect on household bills. |
| Noise | `noise`, `design-community-impacts` | Noise levels, night-time operation, backup generators. |
| Traffic | `traffic`, `construction` | Truck routes, vehicle numbers, road upgrades. |
| Construction | `construction`, `timeline-milestones` | Hours, staging, dust management. |
| Community feedback | `have-your-say`, `stay-connected`, `contact`, `design-commitment` | Consultation dates and formats in early 2027. |
| Benefits | `jobs` | Community Benefits Statement, job numbers, local procurement. |

## Review workflow

1. Draft answer wording with Anthony from an approved source document.
2. Flag anything that needs technical or community sign-off in the Notes column.
3. Add the entry to `entries.json` with `approval: "pending-approval"`. It becomes testable on Preview only.
4. Once signed off, change `approval` to `approved` (or `published` when it also appears on the website) and set `effectiveDate`.
5. When wording changes, add a new entry with a higher version that lists the old ID in `supersedes`. The old entry drops out automatically.
