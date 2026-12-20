// Constants and state
const API_URL = "/books";
const booksList = document.getElementById("books-list");
const loadingMessage = document.getElementById("loading-message");
const emptyMessage = document.getElementById("empty-message");
const errorMessage = document.getElementById("error-message");
const addForm = document.getElementById("add-form");
const addSubmit = document.getElementById("add-submit");
const addError = document.getElementById("add-error");
const titleInput = document.getElementById("add-title");
const authorInput = document.getElementById("add-author");
const statusInput = document.getElementById("add-status");
const ratingInput = document.getElementById("add-rating");
const linkInput = document.getElementById("add-link");
const titleError = document.getElementById("title-error");
const authorError = document.getElementById("author-error");
const statusError = document.getElementById("status-error");
const ratingError = document.getElementById("rating-error");
const linkError = document.getElementById("link-error");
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
// Add book
addForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (addSubmit.disabled) return;

  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const link = linkInput.value.trim();
  const validLink = !link || (linkInput.validity.valid && /^https?:\/\//i.test(link));

  titleError.hidden = Boolean(title);
  authorError.hidden = Boolean(author);
  statusError.hidden = Boolean(statusInput.value);
  ratingError.hidden = Boolean(ratingInput.value);
  linkError.hidden = validLink;
  addError.hidden = true;

  if (!title || !author || !statusInput.value || !ratingInput.value || !validLink) {
    const firstInvalidField = addForm.querySelector("[aria-describedby]:invalid");
    firstInvalidField?.focus();
    return;
  }

  const newBook = {
    title,
    author,
    status: statusInput.value,
    rating: Number(ratingInput.value),
    link,
  };

  addSubmit.disabled = true;

  try {
    const response = await axios.post(API_URL, newBook);
    allBooks.push(response.data);
    renderBooks();
    addForm.reset();
    alert("Book added successfully!");
  } catch (error) {
    console.error("Failed to add book:", error);
    addError.hidden = false;
  } finally {
    addSubmit.disabled = false;
  }
});
// Start
loadBooks();
