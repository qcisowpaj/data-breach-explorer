import Fuse from "https://cdn.jsdelivr.net/npm/fuse.js@7.5.0/dist/fuse.min.mjs";

let fuse;

const sortBy = document.querySelector("#sort-by");
const sortDirection = document.querySelector("#sort-direction");
const searchInput = document.querySelector("#breach-search");
const list = document.querySelector("#breach-list");
const resultCount = document.querySelector("#results-count");
const message = document.querySelector("#list-message");
let allBreaches = [];
let direction = "asc";
const pageSize = document.querySelector("#page-size");
const prevPage = document.querySelector("#prev-page");
const nextPage = document.querySelector("#next-page");
const pageInfo = document.querySelector("#page-info");
let currentPage = 1;

function updateDirectionButton() {
    const mode = sortBy.value;
    let label = "";
    if (mode == "alphabetical")
        label = direction == "asc" ? "A → Z" : "Z → A";
    if (mode == "date")
        label = direction == "asc" ? "Oldest first" : "Newest first";
    if (mode == "accounts")
        label = direction == "asc" ? "Fewest first" : "Most first";
    sortDirection.textContent = label;
    sortDirection.setAttribute("aria-label", "Sort order: " + label + ". Click to reverse.");
}

function makeCell(className, text) {
    const element = document.createElement("div");
    element.className = className;
    element.textContent = text;
    return element;
}

function createBreachRow(breach) {
    const row = document.createElement("a");
    row.className = "breach-row";
    row.href = "breach.html?name=" + encodeURIComponent(breach.Name);
    const company = document.createElement("div");
    company.className = "breach-company";
    const title = document.createElement("strong");
    title.textContent = breach.Title || breach.Name;
    company.append(title, makeCell("breach-domain", breach.Domain || "Domain unavailable"));
    const date = makeCell("breach-date", breach.BreachDate || "Unknown");
    const accounts = makeCell("breach-accounts", breach.PwnCount.toLocaleString());
    const tags = document.createElement("div");
    tags.className = "breach-tags";
    const types = breach.DataClasses || [];
    for (let i = 0; i < types.length && i < 2; i++) {
        tags.appendChild(makeCell("breach-tag", types[i]));
    }
    if (types.length > 2)
        tags.appendChild(makeCell("breach-tag", "+" + (types.length - 2) + " more"));
    if (types.length == 0)
        tags.appendChild(makeCell("breach-tag", "Not specified"));
    const wrapper = document.createElement("div");
    wrapper.className = "breach-item";
    const save = document.createElement("button");
    save.className = "save-button";
    save.type = "button";
    save.textContent = "Save";
    save.dataset.name = breach.Name;
    row.append(company, date, accounts, tags);
    wrapper.append(row, save);
    return wrapper;
}


function renderBreaches() {
    const text = searchInput.value.trim().toLowerCase();
    if (text != "" && !fuse) return;
    const mode = sortBy.value;
    let matches = [];
    if (text == "") {
        matches = [...allBreaches];
    } else {
        const found = fuse.search(text);
        for (const result of found)
            matches.push(result.item);
    }
    matches.sort((a, b) => {
        let result = 0;
        if (mode == "alphabetical")
            result = a.Title.localeCompare(b.Title);
        if (mode == "date")
            result = a.BreachDate.localeCompare(b.BreachDate);
        if (mode == "accounts")
            result = a.PwnCount - b.PwnCount;
        if (direction == "desc")
            result = -result;
        return result;
    });
    const size = Number(pageSize.value);
    const totalPages = Math.max(1, Math.ceil(matches.length / size));
    if (currentPage > totalPages)
        currentPage = totalPages;
    const start = (currentPage - 1) * size;
    const end = Math.min(start + size, matches.length);
    const visible = matches.slice(start, end);
    resultCount.textContent = "Showing " + (matches.length == 0 ? 0 : start + 1) + "–" + end + " of " + matches.length.toLocaleString() + " matches (" + allBreaches.length.toLocaleString() + " total)";
    pageInfo.textContent = "Page " + currentPage + " of " + totalPages;
    prevPage.disabled = currentPage == 1;
    nextPage.disabled = currentPage == totalPages;
    list.innerHTML = "";
    message.hidden = matches.length > 0;
    if (matches.length == 0)
        message.textContent = "No matching breaches found.";
    for (const breach of visible)
        list.appendChild(createBreachRow(breach));
    document.dispatchEvent(new Event("saveButtonsRendered"));
}

async function loadBreaches() {
    try {
        const response = await fetch("/api/breaches");
        const breaches = await response.json();
        allBreaches = breaches;
        fuse = new Fuse(allBreaches, {
            keys: ["Title", "Name", "Domain"],
            threshold: 0.3, // test
            ignoreLocation: true
        });
    renderBreaches();
    } catch (error) {
        message.hidden = false;
        message.textContent = "Failed to load breach data. Check that server.js is running.";
        console.error(error);
    }
}

sortBy.addEventListener("change", () => {
    if (sortBy.value == "alphabetical")
        direction = "asc";
    else
        direction = "desc";
    updateDirectionButton();
    currentPage = 1;
    renderBreaches();
});

sortDirection.addEventListener("click", () => {
    if (direction == "asc")
        direction = "desc";
    else
        direction = "asc";
    updateDirectionButton();
    currentPage = 1;
    renderBreaches();
});

searchInput.addEventListener("input", () => {
    currentPage = 1;
    renderBreaches();
});
pageSize.addEventListener("change", () => {
    currentPage = 1;
    renderBreaches();
});
prevPage.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        renderBreaches();
    }
});
nextPage.addEventListener("click", () => {
    currentPage++;
    renderBreaches();
});

updateDirectionButton();
loadBreaches();


