async function getBreaches() {
    const response = await fetch("/api/breaches");
    if (!response.ok)
        throw new Error("API error: " + response.status);
    const breaches = await response.json();
    return breaches;
}

function getSource(breach) {
    if (breach.IsStealerLog) {
        return "Stealer log";
    } else if (breach.IsMalware) {
        return "Malware";
    } else if (breach.IsSpamList) {
        return "Spam list";
    }
    return "Website breach";
}

async function loadBreach() {
    const params = new URLSearchParams(window.location.search);
    const name = params.get("name");
    const message = document.querySelector("#detail-message");
    const content = document.querySelector("#breach-content");
    if (!name) {
        message.textContent = "No breach selected.";
        return;
    }
    try {
        const breaches = await getBreaches();
        let selected = null;
        for (const breach of breaches) {
            if (breach.Name == name) {
                selected = breach;
                break;
            }
        }
        if (selected == null) {
            message.textContent = "Breach not found.";
            return;
        }
        document.querySelector("#save-button").dataset.name = selected.Name;
        document.dispatchEvent(new Event("saveButtonsRendered"));
        document.title = (selected.Title || selected.Name) + " | Data Breach Explorer";
        document.querySelector("#breach-title").textContent = selected.Title || selected.Name;
        document.querySelector("#breach-domain").textContent = selected.Domain || "Domain unavailable";
        document.querySelector("#breach-accounts").textContent = typeof selected.PwnCount == "number" ? selected.PwnCount.toLocaleString() : "Unknown";
        document.querySelector("#breach-date").textContent = selected.BreachDate || "Unknown";
        document.querySelector("#breach-source").textContent = getSource(selected);
        document.querySelector("#breach-name").textContent = selected.Name;
        document.querySelector("#breach-added").textContent = selected.AddedDate ? selected.AddedDate.slice(0, 10) : "Unknown";
        document.querySelector("#breach-modified").textContent = selected.ModifiedDate ? selected.ModifiedDate.slice(0, 10) : "Unknown";
        document.querySelector("#breach-verified").textContent = selected.IsVerified ? "Verified" : "Unverified";
        const status = document.querySelector("#breach-status");
        const verified = document.createElement("span");
        verified.textContent = selected.IsVerified ? "Verified" : "Unverified";
        if (selected.IsVerified)
            verified.className = "verified";
        status.appendChild(verified);
        if (selected.IsSensitive) {
            const sensitive = document.createElement("span");
            sensitive.textContent = "Sensitive";
            status.appendChild(sensitive);
        }
        if (selected.IsFabricated) {
            const fabricated = document.createElement("span");
            fabricated.textContent = "Fabricated";
            status.appendChild(fabricated);
        }
        const tags = document.querySelector("#breach-tags");
        const dataTypes = selected.DataClasses || [];
        for (const type of dataTypes) {
            const tag = document.createElement("span");
            tag.textContent = type;
            tags.appendChild(tag);
        }
        if (dataTypes.length == 0)
            tags.textContent = "No data types specified.";
        const description = new DOMParser().parseFromString(selected.Description || "", "text/html");
        document.querySelector("#description-text").textContent = description.body.textContent || "No description available.";
        message.hidden = true;
        content.hidden = false;
    } catch (error) {
        message.textContent = "Failed to load breach details.";
        console.error(error);
    }
}

loadBreach();


