# Book Tracker

Book Tracker is a small single-page app for keeping track of books you want to read, are reading, and have finished.

## Requirements

- Node.js 22 or newer
- npm

## Install

Clone the project and install its dependencies:

```bash
npm install
```

## Run the app

Open two terminals in the project folder.

In the first terminal, start the JSON server and the app:

```bash
npm start
```

In the second terminal, start the Tailwind CSS watcher:

```bash
npm run watch
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build the CSS

To create a minified stylesheet, run:

```bash
npm run build
```

## Features

- Add books with a title, author, reading status, rating, and optional cover image URL
- View book details and cover images
- Edit and delete books
- Filter books by reading status
- Sort books by rating or title
- View total books, counts by status, and the average rating of finished books
- Keep book data in `db.json` between app restarts
