// Constants and state
const API_URL = "/books";
const booksList = document.getElementById("books-list");
const loadingMessage = document.getElementById("loading-message");
const emptyMessage = document.getElementById("empty-message");
const errorMessage = document.getElementById("error-message");
let allBooks = [];

// Helpers
function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderBooks() {
  if (allBooks.length === 0) {
    booksList.innerHTML = "";
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;

  booksList.innerHTML = allBooks
    .map((book) => {
      const title = escapeHTML(book.title);
      const author = escapeHTML(book.author);
      const status = escapeHTML(book.status);
      const rating = escapeHTML(book.rating);
      const coverUrl = escapeHTML(book.link);

      const cover = coverUrl
        ? `<img
            src="${coverUrl}"
            alt="Cover of ${title}"
            class="h-48 w-full rounded-md object-cover"
            onerror="this.outerHTML = '<div class=&quot;flex h-48 w-full items-center justify-center rounded-md bg-bg text-muted&quot;>No cover</div>'"
          />`
        : `<div class="flex h-48 w-full items-center justify-center rounded-md bg-bg text-muted">
            No cover
          </div>`;

      return `
        <li>
          <article class="h-full rounded-lg border border-border bg-surface p-4">
            ${cover}
            <h3 class="mt-4 text-lg font-semibold">${title}</h3>
            <p class="mt-1 text-muted">By ${author}</p>
            <p class="mt-3 text-sm">Status: ${status}</p>
            <p class="mt-1 text-sm">Rating: ${rating} out of 5</p>
          </article>
        </li>
      `;
    })
    .join("");
}

// API
async function loadBooks() {
  loadingMessage.hidden = false;
  emptyMessage.hidden = true;
  errorMessage.hidden = true;
  booksList.innerHTML = "";

  try {
    const response = await axios.get(API_URL);
    allBooks = response.data;
    renderBooks();
  } catch (error) {
    console.error("Failed to load books:", error);
    booksList.innerHTML = "";
    errorMessage.hidden = false;
  } finally {
    loadingMessage.hidden = true;
  }
}
// Start
loadBooks();
