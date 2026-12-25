# TutorFlow — Student Enquiry & Trial Management

An independent concept prototype exploring how a tutoring business could organise student enquiries, tutor matching, trial lessons and follow-ups in one lightweight workspace.

> **Demo only:** This is not affiliated with or connected to Grow Up Tutoring. All names and records are fictional sample data. Do not enter real student, parent or other personal information.

## Run locally

No build tools or dependencies are required.

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

## Demo features

- Overview dashboard with enquiry, matching, trial and follow-up counts
- Searchable and filterable enquiry list
- Add fictional sample enquiries
- Match sample tutors by subject and level
- Assign a tutor and create a trial entry
- Update trial lesson status
- Mark follow-ups as contacted
- Responsive desktop and mobile layout

## Automated browser QA

The Playwright suite runs desktop Chromium and an iPhone-sized Chromium context through GitHub Actions. It checks enquiry creation, trial/enquiry linking, tutor reassignment, status transitions, filters, form validation, follow-up actions and mobile navigation.

Run locally with Node.js and Python installed:

```bash
npm install
npx playwright install chromium
npm run test:qa
```

GitHub Actions uploads the HTML report, screenshots, traces and videos when available as a workflow artifact.

## Files

- `index.html` — application structure
- `style.css` — responsive styling
- `app.js` — fictional demo data and browser interactions

## Scope and limitations

This v0.1 prototype saves changes in this browser only (localStorage). Nothing syncs between devices. It has no authentication, database, email/WhatsApp integration, calendar sync or production security controls. It is for workflow discussion and discovery, not live operations.

## Next step

Validate the workflow with a tutoring team before deciding what should be built for real. Agree requirements, data handling, access permissions and privacy safeguards before any production implementation.

**Status:** Independent concept prototype · v0.1
