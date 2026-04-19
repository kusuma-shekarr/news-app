require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.NEWS_API_KEY;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

const CATEGORIES = ["general", "business", "technology", "sports", "entertainment", "health", "science"];

app.get("/", async (req, res) => {
  const category = req.query.category || "general";
  try {
    const response = await axios.get("https://newsapi.org/v2/top-headlines", {
      params: { category, country: "us", pageSize: 12, apiKey: API_KEY },
    });
    const articles = response.data.articles.filter(a => a.title && a.urlToImage);
    res.render("index", { articles, category, categories: CATEGORIES, query: "", error: null });
  } catch (err) {
    res.render("index", { articles: [], category, categories: CATEGORIES, query: "", error: "Failed to fetch news. Check your API key." });
  }
});

app.get("/search", async (req, res) => {
  const query = req.query.q || "";
  if (!query.trim()) return res.redirect("/");
  try {
    const response = await axios.get("https://newsapi.org/v2/everything", {
      params: { q: query, sortBy: "publishedAt", pageSize: 12, language: "en", apiKey: API_KEY },
    });
    const articles = response.data.articles.filter(a => a.title && a.urlToImage);
    res.render("index", { articles, category: "", categories: CATEGORIES, query, error: articles.length === 0 ? `No results for "${query}"` : null });
  } catch (err) {
    res.render("index", { articles: [], category: "", categories: CATEGORIES, query, error: "Search failed. Try again." });
  }
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));