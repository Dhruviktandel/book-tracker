# Book Tracker: project guide

This guide is kept in `CLAUDE.md` (Claude Code) and `AGENTS.md` (Codex and other assistants). Keep both files identical: any change to one must be made in the other.

## 1. Working rules

- Keep replies short, in simple English.
- Work on one branch at a time, in the order in section 9.
- Before writing code, discuss the plan and files, then wait for approval.
- Write simple code with short comments, easy to explain line by line.
- Ask if something is unclear or technically wrong. Do not guess or drop requirements.
- Stop after each branch. When told "branch complete", tick it and discuss the next one.

## 2. Stack

HTML, vanilla JavaScript, Tailwind CSS with Tailwind CLI, json-server, Axios. Single-page application. No React, Vite or CDN.

Requires Node.js 22 or newer. Install exact versions:
`npm install -E tailwindcss@4.3.5 @tailwindcss/cli@4.3.5 json-server@1.0.0-beta.15 axios`

- Use Axios for all API requests; do not use `fetch`.
- In `index.html`, load `<script src="node_modules/axios/dist/axios.min.js"></script>` before `src/main.js`.

## 3. package.json scripts

```json
"scripts": {
  "build": "tailwindcss -i ./src/input.css -o ./dist/output.css --minify",
  "watch": "tailwindcss -i ./src/input.css -o ./dist/output.css --watch",
  "start": "json-server db.json --static . --port 3000"
}
```

- Development: run `npm start` and `npm run watch` in two terminals, then open http://localhost:3000.
- Run `npm run build` before committing markup, class or style changes.

## 4. File structure

```
book-tracker/
├── index.html       # all page markup
├── src/
│   ├── main.js      # all JavaScript
│   └── input.css    # Tailwind import + color variables
├── dist/output.css  # built by Tailwind CLI, committed, do not edit
├── db.json          # { "books": [] }
├── package.json
├── package-lock.json
├── .gitignore       # node_modules
├── README.md
├── AGENTS.md
└── CLAUDE.md
```

**index.html order:** header, stats, add form (title, author, status, rating, optional cover image URL), toolbar (filter, sort), message area, book list, edit `<dialog>`.

**main.js order (comment headings):** constants and state, API, render, localStorage, events, edit dialog, start.

## 5. Features

- Book: `{ id, title, author, status: "to-read"|"reading"|"finished", rating: 1-5, link }`
- `id` is a string created by json-server. Save `rating` as a number.
- API (same origin): `GET /books`, `POST /books`, `PATCH /books/:id`, `DELETE /books/:id`
- Add, list, edit (in `<dialog>` with `showModal()`), delete (with confirm).
- Filter by status. Sort by rating, highest first.
- Save the filter and sort choice in `localStorage` and restore them after refresh.
- Stats from all books: total, count per status, average rating of finished books ("-" if none).
- Data stays after refresh because json-server saves it in db.json.

## 6. Book cover images

- `link` is optional and stores a cover image URL (http or https), not a webpage link.
- The add and edit forms label it "Cover image URL".
- The book list shows the image with `alt` text such as `Cover of [book title]`.
- If `link` is empty or the image fails to load, show a "No cover" placeholder.

## 7. Loading and error states

- Show "Loading books..." during the request and hide it in `finally`.
- Use `try/catch` around every Axios request. Read results from `response.data`.
- Server down: "Cannot reach the server. Please try again."
- Empty list: "No books found."
- If saving fails, show an error and keep the typed values.
- Disable the submit button while saving.

## 8. Styling and colors

Define all colors in `src/input.css`:

```css
@import "tailwindcss";

@theme {
  --color-*: initial; /* removes Tailwind's default colors */

  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;
  --color-on-primary: #ffffff;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-text: #0f172a;
  --color-muted: #475569;
  --color-border: #e2e8f0;
  --color-danger: #dc2626;
  --color-success: #15803d;
  --color-warning: #b45309;
}
```

- No hex, rgb or default palette colors in HTML or JavaScript.
- Use classes such as `bg-primary/10`, `text-primary`, `border-primary`.
- Page `bg-bg text-text`; cards `bg-surface border border-border`; secondary text `text-muted`.
- Primary button: `bg-primary text-on-primary hover:bg-primary-hover`.
- Delete button: `text-danger hover:bg-danger/10`.
- All controls: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`.
- Status: to-read `warning`, reading `primary`, finished `success`. Always show the text too.
- Write full class names in JavaScript, never built from pieces.
- Mobile first: one column, more columns from `sm:` and `lg:`.

## 9. Git workflow and branches

- Never commit to main.
- One branch and one pull request per feature, reviewed by a buddy before merge.
- After merge: `git switch main`, `git pull`, then create the next branch.
- Commit prefixes: `feat:`, `fix:`, `chore:`, `docs:`

Branch order:

- [ ] `chore/setup`: packages, scripts, colors, empty layout
- [ ] `feat/list-books`: show books and cover images
- [ ] `feat/loading-error`: loading, error and empty messages
- [ ] `feat/add-book`: form with validation
- [ ] `feat/edit-delete`: dialog edit, confirm delete
- [ ] `feat/filter-sort`: filter and sort, saved
- [ ] `feat/stats`: summary that updates after changes
- [ ] `docs/readme`: overview, requirements, install, run, features; clear for a newcomer
- Use `fix/<name>` for bugs found after merge.

## 10. Deployment

- Deploy on the practice server and submit the live URL.
- Start command: `npm start`
- `dist/output.css` is committed, so no build step is needed on the server.
- json-server listens on localhost by default. If the live URL does not connect, check whether the server needs `--host 0.0.0.0`.
- Confirm the server steps before deploying.
- Run `npm install` on the server before `npm start`.

## 11. Icons

- Inline Heroicons outline SVGs only. No icon packages or CDN.
- Copy the SVG from heroicons.com; do not invent paths.
- Every icon: `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.5"`, class `size-5`.
- Name each with `data-icon="<Heroicons name>"`: Add `plus`, Edit `pencil-square`, Delete `trash`, Filter `funnel`, Sort `arrows-up-down`, Book `book-open`, Close `x-mark`, Rating `star` (add class `fill-current`), Search `magnifying-glass` (reserved; no search feature is required).
- Decorative icons: `aria-hidden="true"`.
- Icon-only buttons: `aria-label`, for example "Close dialog".
- Rating: include readable text such as "4 out of 5".
- Icons for book items go inside a `<template>` in index.html, which JavaScript clones.
