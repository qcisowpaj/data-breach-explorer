const input = document.querySelector("#password-input");
const button = document.querySelector("#check-button");
const result = document.querySelector("#check-result");

async function checkPassword() {
    if (button.disabled) return;
    const password = input.value;
    result.className = "";
    result.textContent = "";
    if (password == "") {
        result.textContent = "Please enter a password.";
        return;
    }
    button.disabled = true;
    result.textContent = "Checking...";
    try {
        const encoded = new TextEncoder().encode(password);
        const buffer = await crypto.subtle.digest("SHA-1", encoded);
        let hash = "";
        for (const byte of new Uint8Array(buffer)) {
            hash += byte.toString(16).padStart(2, "0");
        }
        hash = hash.toUpperCase();
        const prefix = hash.slice(0, 5);
        const suffix = hash.slice(5);
        const response = await fetch("/api/passwords/range/" + prefix);
        if (!response.ok)
            throw new Error("API error: " + response.status);
        const data = await response.text();
        const lines = data.split("\n");
        let count = 0;
        for (const line of lines) {
            const parts = line.trim().split(":");
            if (parts[0] == suffix) {
                count = Number(parts[1]);
                break;
            }
        }
        if (count > 0) {
            result.className = "exposed";
            result.textContent = "Password exposed! Found " + count.toLocaleString() + " times in known breach data.";
        } else {
            result.className = "safe";
            result.textContent = "Password not found in known breaches.";
        }
    } catch (error) {
        result.className = "";
        result.textContent = "Failed to check password. Please try again.";
        console.error(error);
    } finally {
        button.disabled = false;
        input.value = "";
    }
}
button.addEventListener("click", checkPassword);
input.addEventListener("keydown", event => {
    if (event.key == "Enter")
        checkPassword();
});
