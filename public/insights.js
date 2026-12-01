async function getBreaches() {
    const response = await fetch("/api/breaches");
    if (!response.ok)
        throw new Error("API error: " + response.status);
    const breaches = await response.json();
    if (!Array.isArray(breaches))
        throw new Error("Invalid breach data");
    return breaches;
}
function printOverview(breaches) {
    let verified = 0;
    let dataTypes = new Set();
    for (const breach of breaches) {
        if (breach.IsVerified)
            verified++;
        for (const type of breach.DataClasses || [])
            dataTypes.add(type);
    }
    document.querySelector("#total-breaches").textContent = breaches.length.toLocaleString();
    document.querySelector("#verified-breaches").textContent = verified.toLocaleString();
    document.querySelector("#total-datatypes").textContent = dataTypes.size.toLocaleString();
}
function printYearChart(breaches) {
    let counts = {};
    for (const breach of breaches) {
        if (!breach.BreachDate) continue;
        const year = breach.BreachDate.slice(0, 4);
        if (counts[year] == undefined)
            counts[year] = 0;
        counts[year]++;
    }
    const years = Object.keys(counts).sort();
    const values = [];
    for (const year of years)
        values.push(counts[year]);
    new Chart(document.querySelector("#year-chart"), {
        type: "line",
        data: {
            labels: years,
            datasets: [{
                label: "Breaches",
                data: values,
                borderColor: "#7DB7FF",
                backgroundColor: "rgba(125, 183, 255, 0.15)",
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { ticks: { color: "#AFC4E8" } },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#AFC4E8", precision: 0 }
                }
            }
        }
    });
}
function printDatatypeChart(breaches) {
    let counts = {};
    for (const breach of breaches) {
        for (const type of breach.DataClasses || []) {
            if (counts[type] == undefined)
                counts[type] = 0;
            counts[type]++;
        }
    }
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 10);
    const names = [];
    const values = [];
    for (const item of top) {
        names.push(item[0]);
        values.push(item[1]);
    }
    new Chart(document.querySelector("#datatype-chart"), {
        type: "bar",
        data: {
            labels: names,
            datasets: [{
                label: "Number of breaches",
                data: values,
                backgroundColor: "#4F7FB8",
                borderRadius: 4
            }]
        },
        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { color: "#AFC4E8", precision: 0 }
                },
                y: { ticks: { color: "#DCE8F8" } }
            }
        }
    });
}
function printLargestChart(breaches) {
    const sorted = [...breaches].sort((a, b) => (b.PwnCount || 0) - (a.PwnCount || 0));
    const top = sorted.slice(0, 10);
    const names = [];
    const values = [];
    for (const breach of top) {
        names.push(breach.Title || breach.Name);
        values.push((breach.PwnCount || 0) / 1000000);
    }
    new Chart(document.querySelector("#largest-chart"), {
        type: "bar",
        data: {
            labels: names,
            datasets: [{
                label: "Affected accounts (millions)",
                data: values,
                backgroundColor: "#7DB7FF",
                borderRadius: 4
            }]
        },
        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Millions of accounts",
                        color: "#AFC4E8"
                    },
                    ticks: { color: "#AFC4E8" }
                },
                y: { ticks: { color: "#DCE8F8" } }
            }
        }
    });
}
async function loadInsights() {
    const message = document.querySelector("#insights-message");
    const content = document.querySelector("#insights-content");
    try {
        const breaches = await getBreaches();
        printOverview(breaches);
        printYearChart(breaches);
        printDatatypeChart(breaches);
        printLargestChart(breaches);
        message.hidden = true;
        content.hidden = false;
    } catch (error) {
        message.textContent = "Failed to load breach statistics.";
        console.error(error);
    }
}
loadInsights();
