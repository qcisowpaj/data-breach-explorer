// supabase
require("dotenv").config();
const express = require("express");
const { createClient } = require("@supabase/supabase-js");
const app = express();
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);
app.use(express.json());
app.use(express.static("public"));

// get content
app.get("/api/breaches", async (req, res) => {
    const response = await fetch(
        "https://haveibeenpwned.com/api/v3/breaches",
        {
            headers: {
                "User-Agent": "DataBreachExplorer"
            }
        }
    );

    const data = await response.json();
    res.json(data);
});

async function getBookmarkUser(req) {
    const authorization = req.headers.authorization || "";
    if (!authorization.startsWith("Bearer "))
        return null;
    const token = authorization.slice(7);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user)
        return null;
    const client = createClient(
        supabaseUrl,
        supabaseKey,
        {
            accessToken: async () => token,
            auth: {
                persistSession: false,
                autoRefreshToken: false
            }
        }
    );
    return { user: data.user, client: client };
}
// get request
app.get("/api/bookmarks", async (req, res) => {
    try {
        const session = await getBookmarkUser(req);
        if (!session)
            return res.status(401).json({ error: "Unauthorized" });
        const { data, error } = await session.client
            .from("bookmarks")
            .select("breach_name, created_at")
            .order("created_at", { ascending: false });
        if (error)
            throw error;
        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to load bookmarks" });
    }
});
// post request
app.post("/api/bookmarks", async (req, res) => {
    try {
        const session = await getBookmarkUser(req);
        if (!session)
            return res.status(401).json({ error: "Unauthorized" });
        const name = req.body?.breach_name;
        if (typeof name != "string" || name.trim() == "" || name.length > 200)
            return res.status(400).json({ error: "Invalid breach name" });
        const { error } = await session.client
            .from("bookmarks")
            .insert({
                user_id: session.user.id,
                breach_name: name
            });
        if (error) {
            if (error.code == "23505")
                return res.json({ message: "Already saved" });
            throw error;
        }
        res.status(201).json({ message: "Saved" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to save bookmark" });
    }
});
// get bookmarks
app.get("/api/passwords/range/:prefix", async (req, res) => {
    const prefix = req.params.prefix.toUpperCase();
    if (!/^[A-F0-9]{5}$/.test(prefix))
        return res.status(400).json({ error: "Invalid hash prefix" });
    try {
        const response = await fetch("https://api.pwnedpasswords.com/range/" + prefix, {
            headers: {
                "User-Agent": "DataBreachExplorer",
                "Add-Padding": "true"
            }
        });
        if (!response.ok)
            throw new Error("HIBP error: " + response.status);
        const data = await response.text();
        res.type("text/plain").send(data);
    } catch (error) {
        console.error(error);
        res.status(502).json({ error: "Password API unavailable" });
    }
});
// delete bookmarks
app.delete("/api/bookmarks/:name", async (req, res) => {
    try {
        const session = await getBookmarkUser(req);
        if (!session)
            return res.status(401).json({ error: "Unauthorized" });
        const name = req.params.name;
        const { data, error } = await session.client
            .from("bookmarks")
            .delete()
            .eq("user_id", session.user.id)
            .eq("breach_name", name)
            .select("breach_name");
        if (error)
            throw error;
        if (data.length == 0)
            return res.status(404).json({ error: "Bookmark not found" });
        res.json({ message: "Removed" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to remove bookmark" });
    }
});
app.get("/", (req, res) => {
    res.redirect("/home.html");
});
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});