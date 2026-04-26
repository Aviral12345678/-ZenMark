const addBookmarkBtn = document.getElementById("add-bookmark");
const bookmarkList = document.getElementById("bookmark-list");
const bookmarkNameInput = document.getElementById("bookmark-name");
const bookmarkTagInput = document.getElementById("bookmark-tag");
const bookmarkUrlInput = document.getElementById("bookmark-url");
const searchInput = document.getElementById("search-input");
const totalCountDisplay = document.getElementById("total-count");
const notificationContainer = document.getElementById("notification-container");

document.addEventListener("DOMContentLoaded", () => {
  loadBookmarks();
  updateUIState();
});

addBookmarkBtn.addEventListener("click", () => {
  const name = bookmarkNameInput.value.trim();
  const tag = bookmarkTagInput.value.trim() || "General";
  let url = bookmarkUrlInput.value.trim();

  if (!name || !url) {
    showNotification("Please enter both name and URL", "error");
    return;
  }

  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = "https://" + url;
  }

  try {
    new URL(url);
  } catch (e) {
    showNotification("Please enter a valid URL", "error");
    return;
  }

  const id = Date.now();
  const bookmark = { id, name, url, tag };
  
  addBookmarkToDOM(bookmark);
  saveBookmark(bookmark);
  
  // Clear inputs
  bookmarkNameInput.value = "";
  bookmarkTagInput.value = "";
  bookmarkUrlInput.value = "";
  
  updateUIState();
  showNotification("Bookmark added!", "success");
});

searchInput.addEventListener("input", (e) => {
  const searchTerm = e.target.value.toLowerCase();
  const bookmarks = document.querySelectorAll(".bookmark-item");
  
  bookmarks.forEach(item => {
    const name = item.querySelector("a").textContent.toLowerCase();
    const url = item.querySelector("a").href.toLowerCase();
    const tag = item.querySelector(".tag-badge").textContent.toLowerCase();
    
    if (name.includes(searchTerm) || url.includes(searchTerm) || tag.includes(searchTerm)) {
      item.style.display = "flex";
    } else {
      item.style.display = "none";
    }
  });
});

function addBookmarkToDOM({ id, name, url, tag }) {
  const li = document.createElement("li");
  li.className = "bookmark-item";
  li.dataset.id = id;

  const domain = new URL(url).hostname;
  const faviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;

  li.innerHTML = `
    <div class="bookmark-info">
      <img src="${faviconUrl}" alt="" class="favicon" onerror="this.src='https://www.google.com/s2/favicons?sz=64&domain=google.com'">
      <div class="bookmark-details">
        <a href="${url}" target="_blank">${name}</a>
        <span class="tag-badge">${tag}</span>
      </div>
    </div>
    <button class="delete-btn" title="Delete">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
    </button>
  `;

  li.querySelector(".delete-btn").addEventListener("click", () => {
    li.style.animation = "slideOut 0.3s ease-in forwards";
    setTimeout(() => {
      li.remove();
      removeBookmarkFromStorage(id);
      updateUIState();
      showNotification("Bookmark removed", "error");
    }, 300);
  });

  bookmarkList.appendChild(li);
}

function getBookmarksFromStorage() {
  const bookmarks = localStorage.getItem("zen-bookmarks-v2");
  return bookmarks ? JSON.parse(bookmarks) : [];
}

function saveBookmark(bookmark) {
  const bookmarks = getBookmarksFromStorage();
  bookmarks.push(bookmark);
  localStorage.setItem("zen-bookmarks-v2", JSON.stringify(bookmarks));
}

function loadBookmarks() {
  const bookmarks = getBookmarksFromStorage();
  bookmarkList.innerHTML = "";
  bookmarks.forEach(addBookmarkToDOM);
}

function removeBookmarkFromStorage(id) {
  let bookmarks = getBookmarksFromStorage();
  bookmarks = bookmarks.filter(b => b.id !== id);
  localStorage.setItem("zen-bookmarks-v2", JSON.stringify(bookmarks));
}

function updateUIState() {
  const bookmarks = getBookmarksFromStorage();
  totalCountDisplay.textContent = `${bookmarks.length} Bookmark${bookmarks.length !== 1 ? 's' : ''}`;
  
  const existingEmpty = document.querySelector(".empty-state");
  if (bookmarks.length === 0) {
    if (!existingEmpty) {
      const emptyMsg = document.createElement("div");
      emptyMsg.className = "empty-state";
      emptyMsg.textContent = "Your digital space is empty.";
      bookmarkList.appendChild(emptyMsg);
    }
  } else if (existingEmpty) {
    existingEmpty.remove();
  }
}

function showNotification(message, type) {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${message}</span>
  `;
  
  notificationContainer.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = "slideOut 0.3s ease-in forwards";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

