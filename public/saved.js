import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const supabase = createClient("https://deibzeqipuadrqtawapo.supabase.co", "sb_publishable_EtjnyA9xbYg9_Lp4OPitWQ_HaYrZKE8");
const list = document.querySelector("#saved-list");
const resultCount = document.querySelector("#results-count");
const message = document.querySelector("#saved-message");

function createSavedRow(bookmark) {
    const row = document.createElement("a");
    row.className = "saved-row";
    row.href = "breach.html?name=" + encodeURIComponent(bookmark.breach_name);
    const name = document.createElement("span");
    name.className = "saved-name";
    name.textContent = bookmark.breach_name;
    const date = document.createElement("span");
    date.className = "saved-date";
    date.textContent = bookmark.created_at ? bookmark.created_at.slice(0, 10) : "Unknown";
    const arrow = document.createElement("span");
    arrow.className = "saved-arrow";
    arrow.textContent = "→";
    row.append(name, date, arrow);
    const item = document.createElement("div");
    item.className = "saved-item";
    const remove = document.createElement("button");
    remove.className = "remove-button";
    remove.type = "button";
    remove.textContent = "Unsave";
    remove.dataset.name = bookmark.breach_name;
    item.append(row, remove);
    return item;
}

async function loadSavedBreaches() {
    try {
        const { data, error } = await supabase.auth.getSession();
        if (error)
            throw error;
        if (!data.session) {
            resultCount.textContent = "0 saved breaches";
            message.textContent = "No saved breaches in this browser session.";
            return;
        }
        const response = await fetch("/api/bookmarks", {
            headers: {
                "Authorization": "Bearer " + data.session.access_token
            }
        });
        if (!response.ok)
            throw new Error("Failed to load bookmarks: " + response.status);
        const bookmarks = await response.json();
        if (!Array.isArray(bookmarks))
            throw new Error("Invalid bookmark data");
        resultCount.textContent = bookmarks.length + " saved breaches";
        if (bookmarks.length == 0) {
            message.textContent = "No saved breaches yet.";
            return;
        }
        for (const bookmark of bookmarks)
            list.appendChild(createSavedRow(bookmark));
        message.hidden = true;
    } catch (error) {
        message.textContent = "Failed to load saved breaches.";
        console.error(error);
    }
}


document.addEventListener("click", async event => {
    const button = event.target.closest(".remove-button");
    if (!button) return;
    const name = button.dataset.name;
    button.disabled = true;
    try {
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session)
            throw new Error("No active session");
        const response = await fetch("/api/bookmarks/" + encodeURIComponent(name), {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + data.session.access_token
            }
        });
        if (!response.ok)
            throw new Error("Failed to remove bookmark");
        button.closest(".saved-item").remove();
        const count = document.querySelectorAll(".saved-item").length;
        resultCount.textContent = count + " saved breaches";
        if (count == 0) {
            message.hidden = false;
            message.textContent = "No saved breaches yet.";
        }
    } catch (error) {
        button.disabled = false;
        console.error(error);
        alert("Failed to remove bookmark.");
    }
});


loadSavedBreaches();


