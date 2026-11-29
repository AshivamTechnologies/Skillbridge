# SkillBridge — Learning Management Platform (Frontend)

A responsive, interactive EdTech learning platform built with **HTML, CSS and vanilla JavaScript**. The interface is inspired by the reference learning dashboard image supplied for the assignment, but uses its own layout, styling and content.

## Features
- Course marketplace with search and category filters
- Course enrollment and learning dashboard
- Course player interface with lesson outline and progress tracking
- Quick quiz with feedback
- Completion state and certificate download (demo text certificate)
- Instructor studio and course creation form with validation
- Upcoming event cards and notification interaction
- Responsive layout, mobile sidebar and navigation
- Empty states, basic loading-free local demo interactions
- State saved to `localStorage`

## Run locally
1. Download or clone this project.
2. Open `index.html` in a browser (or use VS Code Live Server).

No build step, framework, API keys, or backend is needed.

## Deploy (Vercel)
This is a static site. You can import the repository in Vercel or deploy the folder using the Vercel CLI. Framework preset: **Other**; build command: leave blank; output directory: `.`.

## GitHub upload
Create a repository, then upload `index.html`, `style.css`, `script.js`, and `README.md` (or push using Git).

## Demo limitations
- Video playback is represented by a clickable placeholder.
- API integration is not connected; course and progress data are local browser data.
- Quiz logic is a simple demo question.
- Certificate downloads as a text file and is not an official credential.
- Instructor course drafts persist in browser storage only and are not visible in the student catalogue.

## Files
- `index.html` — page structure
- `style.css` — styles and responsive breakpoints
- `script.js` — navigation, course state, progress, quiz, instructor form, certificate action
