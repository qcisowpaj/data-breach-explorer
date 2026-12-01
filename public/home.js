async function getBreaches() {
    const response = await fetch("/api/breaches");
    const breaches = await response.json();
    return breaches;
}
function getSource(breach) {
    if (breach.IsStealerLog) {
        return "Stealer log";
    }
    if (breach.IsMalware) {
        return "Malware";
    }
    if (breach.IsSpamList) {
        return "Spam list";
    }
    return "Website breach";
}
async function printLargestBreach() {
    const breaches = await getBreaches();
    let largest = breaches[0];
    for (const breach of breaches) {
        if (breach.PwnCount > largest.PwnCount && breach.Domain != '')
            largest = breach;
    }
    let name = document.querySelector("#largest-name");
    let accounts = document.querySelector("#largest-accounts");
    let date = document.querySelector("#largest-date");
    let data = document.querySelector("#largest-data");
    name.textContent = largest.Name;
    accounts.textContent = largest.PwnCount;
    date.textContent = largest.BreachDate;
    data.textContent = [...largest.DataClasses].join(', ');
}
async function printRecentBreach() {
    const breaches = await getBreaches();
    let recent = breaches[0];
    for (const breach of breaches) {
        if (breach.BreachDate >= recent.BreachDate && breach.Domain != '')
            recent = breach;
    }
    let name = document.querySelector("#recent-name");
    let accounts = document.querySelector("#recent-accounts");
    let date = document.querySelector("#recent-date");
    let data = document.querySelector("#recent-data");
    name.textContent = recent.Name;
    accounts.textContent = recent.PwnCount;
    date.textContent = recent.BreachDate;
    data.textContent = [...recent.DataClasses].join(', ');
}



async function searchBreaches() {
    const input = document.querySelector("#search input");
    const results = document.querySelector("#search-results");
    const text = input.value.trim().toLowerCase();
    results.textContent = "";
    if (text == "") return;
    results.textContent = "Searching...";
    try {
        const breaches = await getBreaches();
        let matches = [];
        for (const breach of breaches) {
            if (breach.Name.toLowerCase().includes(text) ||
                breach.Title.toLowerCase().includes(text) ||
                breach.Domain.toLowerCase().includes(text))
                matches.push(breach);
        }
        results.textContent = "";
        if (matches.length == 0) {
            results.textContent = "No breaches found.";
            return;
        }
        const count = document.createElement("p");
        count.className = "search-result-count";
        count.textContent = matches.length + " breach(es) found";
        results.appendChild(count);
        for (const breach of matches) {
            const card = document.createElement("a");
            card.className = "breach-card";
            card.href = "breach.html?name=" + encodeURIComponent(breach.Name);
            const header = document.createElement("div");
            header.className = "breach-card-header";
            const titleBox = document.createElement("div");
            const title = document.createElement("h3");
            const domain = document.createElement("p");
            title.textContent = breach.Title || breach.Name;
            domain.className = "breach-domain";
            domain.textContent = breach.Domain || "Domain unavailable";
            titleBox.append(title, domain);
            header.appendChild(titleBox);
            if (breach.IsVerified) {
                const badge = document.createElement("span");
                badge.className = "breach-badge";
                badge.textContent = "Verified";
                header.appendChild(badge);
            }
            const info = document.createElement("div");
            info.className = "breach-info";
            const date = document.createElement("div");
            const dateLabel = document.createElement("span");
            const dateValue = document.createElement("strong");
            dateLabel.textContent = "Breach Date";
            dateValue.textContent = breach.BreachDate || "Unknown";
            date.append(dateLabel, dateValue);
            const accounts = document.createElement("div");
            const accountsLabel = document.createElement("span");
            const accountsValue = document.createElement("strong");
            accountsLabel.textContent = "Affected Accounts";
            accountsValue.textContent = breach.PwnCount.toLocaleString();
            accounts.append(accountsLabel, accountsValue);
            info.append(date, accounts);
            const dataSection = document.createElement("div");
            dataSection.className = "breach-data";
            const dataLabel = document.createElement("p");
            dataLabel.textContent = "Exposed Data";
            const tags = document.createElement("div");
            tags.className = "breach-tags";
            const dataTypes = breach.DataClasses || [];
            for (let i = 0; i < dataTypes.length && i < 3; i++) {
                const tag = document.createElement("span");
                tag.textContent = dataTypes[i];
                tags.appendChild(tag);
            }
            if (dataTypes.length > 3) {
                const more = document.createElement("span");
                more.textContent = "+" + (dataTypes.length - 3) + " more";
                tags.appendChild(more);
            }
            if (dataTypes.length == 0)
                tags.textContent = "Not specified";
            dataSection.append(dataLabel, tags);
            const link = document.createElement("div");
            link.className = "breach-link";
            link.textContent = "View breach details →";
            card.append(header, info, dataSection, link);
            results.appendChild(card);
        }
    } catch (error) {
        results.textContent = "Failed to load breach data.";
        console.error(error);
    }
}


printLargestBreach();
printRecentBreach();
const searchButton = document.querySelector("#search button");
const searchInput = document.querySelector("#search input");
searchButton.addEventListener("click", searchBreaches);
searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchBreaches();
    }
});