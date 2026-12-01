import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const supabase = createClient("https://deibzeqipuadrqtawapo.supabase.co", "sb_publishable_EtjnyA9xbYg9_Lp4OPitWQ_HaYrZKE8");

const savedNames = new Set();

async function getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error)
        throw error;
    if (data.session)
        return data.session;
    const result = await supabase.auth.signInAnonymously();
    if (result.error)
        throw result.error;
    return result.data.session;
}

function updateSaveButtons() {
    const buttons = document.querySelectorAll(".save-button");
    for (const button of buttons) {
        const saved = savedNames.has(button.dataset.name);
        button.textContent = saved ? "Unsave" : "Save";
        button.setAttribute("aria-pressed", saved);
    }
}

async function loadSavedNames() {
    try {
        const { data, error } = await supabase.auth.getSession();
        if (error)
            throw error;
        if (!data.session) return;
        const response = await fetch("/api/bookmarks", {
            headers: {
                "Authorization": "Bearer " + data.session.access_token
            }
        });
        if (!response.ok)
            throw new Error("Failed to load bookmarks");
        const bookmarks = await response.json();
        savedNames.clear();
        for (const bookmark of bookmarks)
            savedNames.add(bookmark.breach_name);
        updateSaveButtons();
    } catch (error) {
        console.error(error);
    }
}

document.addEventListener("click", async event => {
    const button = event.target.closest(".save-button");
    if (!button) return;
    const name = button.dataset.name;
    if (!name) return;
    const saved = savedNames.has(name);
    button.disabled = true;
    try {
        const session = await getSession();
        let response;
        if (saved) {
            response = await fetch("/api/bookmarks/" + encodeURIComponent(name), {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + session.access_token
                }
            });
        } else {
            response = await fetch("/api/bookmarks", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + session.access_token
                },
                body: JSON.stringify({ breach_name: name })
            });
        }
        if (!response.ok)
            throw new Error("Failed to update bookmark: " + response.status);
        if (saved)
            savedNames.delete(name);
        else
            savedNames.add(name);
        updateSaveButtons();
    } catch (error) {
        console.error(error);
        alert("Failed to update bookmark.");
    } finally {
        button.disabled = false;
    }
});


document.addEventListener("saveButtonsRendered", updateSaveButtons);
loadSavedNames();