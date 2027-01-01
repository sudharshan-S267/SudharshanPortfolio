# Sudharshan S — Portfolio

Professional portfolio website showcasing skills, projects, achievements, and contact information.

## Features

- **Home** — Hero with stats, CTA buttons, and profile card
- **About** — Bio, career objective, education, location, languages
- **Skills** — Languages, frontend, data/BI, and concepts
- **Projects** — All four resume projects with details
- **Achievements** — Competition timeline and certifications
- **Contact** — Email, phone, location, GitHub, and contact form.

## Contact form inbox

Contact submissions are stored in a private Google Sheet. To connect the form:

1. Open [Google Apps Script](https://script.google.com), create a project, and paste in `google-apps-script.js`.
2. Run `setupContactInbox` once and approve Google Sheets access. The created spreadsheet URL appears in the Apps Script execution log and in your Drive.
3. Deploy the project as a **Web app**, executing as your Google account, with access set to **Anyone**. Copy the deployment URL ending in `/exec`.
4. Set `VITE_CONTACT_ENDPOINT` to that URL in the build environment and rebuild/redeploy the portfolio.

Until a deployment URL is configured, the form explicitly reports that it only saved on the current device; that device archive is not a shared inbox.

