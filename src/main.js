// Constants and state
const API_URL = "/books";
const booksList = document.getElementById("books-list");
const totalStat = document.getElementById("stat-total");
const toReadStat = document.getElementById("stat-to-read");
const readingStat = document.getElementById("stat-reading");
const finishedStat = document.getElementById("stat-finished");
const averageStat = document.getElementById("stat-avg");
const filterSelect = document.getElementById("filter-status");
const sortSelect = document.getElementById("sort-by");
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
const iconTemplate = document.getElementById("book-icons");
const editDialog = document.getElementById("edit-dialog");
const editForm = document.getElementById("edit-form");
const editTitle = document.getElementById("edit-title");
const editAuthor = document.getElementById("edit-author");
const editStatus = document.getElementById("edit-status");
const editRating = document.getElementById("edit-rating");
const editLink = document.getElementById("edit-link");
const editError = document.getElementById("edit-error");
const editSuccess = document.getElementById("edit-success");
const closeDialogButton = document.getElementById("close-dialog-btn");
const cancelEditButton = document.getElementById("cancel-edit-btn");
const updateButton = editForm.querySelector('button[type="submit"]');
let editingBookId = null;
let editIsSaving = false;
let allBooks = [];
const savedFilter = localStorage.getItem("book-filter") || "all";
const savedSort = localStorage.getItem("book-sort") || "default";
let currentFilter = ["all", "to-read", "reading", "finished"].includes(savedFilter) ? savedFilter : "all";
let currentSort = ["default", "rating-desc", "title-asc"].includes(savedSort) ? savedSort : "default";
filterSelect.value = currentFilter;
sortSelect.value = currentSort;

// Helpers
function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderStats() {
  const toReadBooks = allBooks.filter((book) => book.status === "to-read");
  const readingBooks = allBooks.filter((book) => book.status === "reading");
  const finishedBooks = allBooks.filter((book) => book.status === "finished");

  totalStat.textContent = allBooks.length;
  toReadStat.textContent = toReadBooks.length;
  readingStat.textContent = readingBooks.length;
  finishedStat.textContent = finishedBooks.length;

  if (finishedBooks.length === 0) {
    averageStat.textContent = "-";
    return;
  }

  const ratingTotal = finishedBooks.reduce(
    (total, book) => total + Number(book.rating),
    0,
  );
  averageStat.textContent = `${(ratingTotal / finishedBooks.length).toFixed(1)} / 5`;
}
function renderBooks() {
  renderStats();
  const filteredBooks = currentFilter === "all"
    ? [...allBooks]
    : allBooks.filter((book) => book.status === currentFilter);

  if (currentSort === "rating-desc") {
    filteredBooks.sort((firstBook, secondBook) => Number(secondBook.rating) - Number(firstBook.rating));
  }

  if (currentSort === "title-asc") {
    filteredBooks.sort((firstBook, secondBook) =>
      String(firstBook.title).localeCompare(String(secondBook.title), undefined, { sensitivity: "base" }),
    );
  }

  if (filteredBooks.length === 0) {
    booksList.innerHTML = "";
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;

  const editIcon = iconTemplate.content.querySelector('[data-icon="pencil-square"]').cloneNode(true).outerHTML;
  const deleteIcon = iconTemplate.content.querySelector('[data-icon="trash"]').cloneNode(true).outerHTML;

  booksList.innerHTML = filteredBooks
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
            <div class="mt-4 flex justify-end gap-2">
              <button type="button" data-action="edit" data-id="${escapeHTML(book.id)}" aria-label="Edit ${title}" class="cursor-pointer rounded-md p-2 text-primary hover:bg-primary/10 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">${editIcon}</button>
              <button type="button" data-action="delete" data-id="${escapeHTML(book.id)}" aria-label="Delete ${title}" class="cursor-pointer rounded-md p-2 text-danger hover:bg-danger/10 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger">${deleteIcon}</button>
            </div>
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
// Edit and delete books
function closeEditDialog() {
  if (!editDialog.open || editIsSaving) return;

  editDialog.classList.remove("dialog-enter");
  editDialog.classList.add("dialog-exit");
  window.setTimeout(() => {
    if (editDialog.open) editDialog.close();
    editDialog.classList.remove("dialog-exit");
  }, 180);
}

booksList.addEventListener("click", async (event) => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;

  const bookId = String(actionButton.dataset.id);
  const book = allBooks.find((item) => String(item.id) === bookId);
  if (!book) return;

  if (actionButton.dataset.action === "edit") {
    editingBookId = bookId;
    editTitle.value = book.title;
    editAuthor.value = book.author;
    editStatus.value = book.status;
    editRating.value = String(book.rating);
    editLink.value = book.link || "";
    editError.hidden = true;
    editSuccess.hidden = true;
    editDialog.showModal();
    editDialog.classList.remove("dialog-exit");
    editDialog.classList.add("dialog-enter");
    return;
  }

  if (actionButton.dataset.action === "delete") {
    if (!confirm("Are you sure you want to delete this book?")) return;

    actionButton.disabled = true;
    try {
      await axios.delete(`${API_URL}/${bookId}`);
      allBooks = allBooks.filter((item) => String(item.id) !== bookId);
      errorMessage.hidden = true;
      renderBooks();
    } catch (error) {
      console.error("Failed to delete book:", error);
      actionButton.disabled = false;
      errorMessage.hidden = false;
    }
  }
});

closeDialogButton.addEventListener("click", closeEditDialog);
cancelEditButton.addEventListener("click", closeEditDialog);

editDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeEditDialog();
});

editForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (editIsSaving) return;

  const title = editTitle.value.trim();
  const author = editAuthor.value.trim();
  if (!title || !author) return;

  const link = editLink.value.trim();
  if (link && (!editLink.validity.valid || !/^https?:\/\//i.test(link))) {
    editLink.focus();
    return;
  }

  editIsSaving = true;
  updateButton.disabled = true;
  cancelEditButton.disabled = true;
  closeDialogButton.disabled = true;
  editError.hidden = true;
  editSuccess.hidden = true;

  try {
    const response = await axios.patch(`${API_URL}/${editingBookId}`, {
      title,
      author,
      status: editStatus.value,
      rating: Number(editRating.value),
      link,
    });
    allBooks = allBooks.map((book) =>
      String(book.id) === String(editingBookId) ? response.data : book,
    );
    renderBooks();
    editSuccess.hidden = false;
  } catch (error) {
    console.error("Failed to update book:", error);
    editError.hidden = false;
  } finally {
    editIsSaving = false;
    updateButton.disabled = false;
    cancelEditButton.disabled = false;
    closeDialogButton.disabled = false;
  }
});
// Filter and sort
filterSelect.addEventListener("change", () => {
  currentFilter = filterSelect.value;
  localStorage.setItem("book-filter", currentFilter);
  renderBooks();
});

sortSelect.addEventListener("change", () => {
  currentSort = sortSelect.value;
  localStorage.setItem("book-sort", currentSort);
  renderBooks();
});
// Start
loadBooks();
