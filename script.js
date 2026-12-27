const STORAGE_KEY = "frontend_internships_v1";
const USER_KEY = "frontend_user_email";
const PER_PAGE = 6;

const SEED_DATA = [
  { id: 1, title: "Frontend Developer Intern", company: "PixelCraft", location: "Remote", stipend: "₹15,000/mo" },
  { id: 2, title: "UI Engineer Intern", company: "BayLeaf Labs", location: "Chennai", stipend: "₹12,000/mo" },
  { id: 3, title: "Full Stack Intern", company: "CloudScale", location: "Bengaluru", stipend: "₹20,000/mo" },
  { id: 4, title: "Web Accessibility Intern", company: "OpenGrid", location: "Remote", stipend: "Unpaid" },
  { id: 5, title: "Product Design Intern", company: "Kaveri Tech", location: "Chennai", stipend: "₹10,000/mo" },
  { id: 6, title: "React Intern", company: "NorthStar", location: "Bengaluru", stipend: "₹18,000/mo" },
  { id: 7, title: "QA & Frontend Intern", company: "MetricPulse", location: "Remote", stipend: "₹14,000/mo" }
];

const cardsGrid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const locationSelect = document.getElementById("locationSelect");
const prevPage = document.getElementById("prevPage");
const nextPage = document.getElementById("nextPage");
const pageLabel = document.getElementById("pageLabel");

const authToggleBtn = document.getElementById("authToggleBtn");
const authPanel = document.getElementById("authPanel");
const authForm = document.getElementById("authForm");
const emailInput = document.getElementById("emailInput");
const sessionStatus = document.getElementById("sessionStatus");

const addDemoBtn = document.getElementById("addDemoBtn");
const addPanel = document.getElementById("addPanel");
const addForm = document.getElementById("addForm");

let currentPage = 1;

function loadItems() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    return [...SEED_DATA];
  }
  return JSON.parse(saved);
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function escapeHtml(text = "") {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function syncUserUI() {
  const email = localStorage.getItem(USER_KEY);
  sessionStatus.textContent = email ? `Signed in as ${email}` : "Guest mode";
  authToggleBtn.textContent = email ? "Logout" : "Login";
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const loc = locationSelect.value;

  const filtered = loadItems().filter((item) => {
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.company.toLowerCase().includes(q);
    const matchesLoc = !loc || item.location === loc;
    return matchesQuery && matchesLoc;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  currentPage = Math.min(currentPage, totalPages);

  const start = (currentPage - 1) * PER_PAGE;
  const pageItems = filtered.slice(start, start + PER_PAGE);

  if (!pageItems.length) {
    cardsGrid.innerHTML = `<p>No matching internships found.</p>`;
  } else {
    cardsGrid.innerHTML = pageItems
      .map(
        (item) => `
        <article class="card">
          <span class="badge">${escapeHtml(item.location)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.company)}</p>
          <p>${escapeHtml(item.stipend || "Unpaid")}</p>
        </article>
      `
      )
      .join("");
  }

  pageLabel.textContent = `Page ${currentPage} of ${totalPages}`;
  prevPage.disabled = currentPage <= 1;
  nextPage.disabled = currentPage >= totalPages;
}

authToggleBtn.addEventListener("click", () => {
  if (localStorage.getItem(USER_KEY)) {
    localStorage.removeItem(USER_KEY);
    syncUserUI();
  } else {
    authPanel.classList.toggle("hidden");
  }
});

authForm.addEventListener("submit", (e) => {
  e.preventDefault();
  localStorage.setItem(USER_KEY, emailInput.value.trim());
  authPanel.classList.add("hidden");
  authForm.reset();
  syncUserUI();
});

addDemoBtn.addEventListener("click", () => {
  addPanel.classList.toggle("hidden");
});

addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const items = loadItems();
  items.unshift({
    id: Date.now(),
    title: document.getElementById("titleInput").value.trim(),
    company: document.getElementById("companyInput").value.trim(),
    location: document.getElementById("locationInput").value,
    stipend: document.getElementById("stipendInput").value.trim() || "Unpaid",
  });
  saveItems(items);
  addForm.reset();
  addPanel.classList.add("hidden");
  currentPage = 1;
  render();
});

searchInput.addEventListener("input", () => {
  currentPage = 1;
  render();
});

locationSelect.addEventListener("change", () => {
  currentPage = 1;
  render();
});

prevPage.addEventListener("click", () => {
  currentPage -= 1;
  render();
});

nextPage.addEventListener("click", () => {
  currentPage += 1;
  render();
});

syncUserUI();
render();