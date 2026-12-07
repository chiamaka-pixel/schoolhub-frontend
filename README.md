# SchoolHub - Frontend

The website for SchoolHub, a multi-school management system. It talks to the backend API (repo `-schoolhub`).

Stack: React, TypeScript, Vite, Tailwind CSS, React Router, Axios, lucide-react icons.
Design: red, black and white. No blue.

## Run it on your computer

```powershell
npm install
npm run dev
```

The site opens at `http://localhost:5173`. It needs the backend running on port 8001.

Create a file `.env` in this folder:

Other commands:

```powershell
npm run build     # checks the code and creates the dist folder
npm run preview   # serves the built site locally
```

## Pages

| Address | Page | Who |
|---|---|---|
| `/` | Public homepage | Everyone |
| `/login`, `/register-school` | Sign in, register a school | Everyone |
| `/forgot-password`, `/reset-password` | Password reset | Everyone |
| `/dashboard` | Admin and Super Admin dashboard | Admins |
| `/schools/:id` | One school (Super Admin view) | Super Admin |
| `/students`, `/teachers` | People lists | Admins |
| `/fees` | Fees and invoices | Admins, parents |
| `/timetable` | Timetable | Admins, teachers |
| `/teacher-dashboard` | My classes, subjects, students | Teachers |
| `/teaching` | Today's lessons | Teachers |
| `/classes/:id` | Class page and attendance | Teachers, admins |
| `/classes/:id/results` | Enter results | Teachers, admins |
| `/classes/:id/report-cards` | Report cards (printable) | Teachers, admins |
| `/parent-dashboard` | Parent dashboard | Parents |
| `/student-dashboard` | Student dashboard | Students |

## Folder guide

## Notes

- The login token is kept in the browser (`localStorage`) and sent with every request. A 401 answer sends the user to `/login`.
- `StatCard` can be a plain box, a link (`to`), or a tab (`selected` and `onClick`). A selected card turns fully red.
- The notification bell checks the backend every 60 seconds.
- To change the homepage photos, replace the three files in `public/images` and keep the same names.

## Deploy

Render static site "School Hub Web". Build command `npm install && npm run build`, publish folder `dist`,
environment variable `VITE_API_URL` set to the backend address plus `/api`, and a rewrite rule from `/*` to `/index.html`.
Push to `main` and Render rebuilds. Push the backend first when both changed.

Full project documentation is in the backend repo: `docs/PROJECT_DOCUMENTATION.md`.