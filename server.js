// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

const BASE_URL = "https://v3.football.api-sports.io";

// Helper to fetch from API-Football
async function fetchFromAPI(endpoint, params = "") {
  const url = `${BASE_URL}${endpoint}${params}`;
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "x-apisports-key": process.env.API_KEY }
    });
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
    return { error: "Failed to fetch from API-Football" };
  }
}

// Test route
app.get("/", (req, res) => {
  res.send("Backend is working successfully!");
});

// Get live matches worldwide
app.get("/api/live", async (req, res) => {
  const data = await fetchFromAPI("/fixtures?live=all");
  const liveMatches = data.response || [];
  res.json({ response: liveMatches });
});

// Get today’s matches worldwide if no live matches
app.get("/api/today", async (req, res) => {
  const today = new Date().toISOString().split("T")[0];

  // You can extend this array with more leagues if your plan supports it
  const popularLeagues = [39, 140, 135, 78, 61]; // Premier League, La Liga, Serie A, Bundesliga, Ligue 1
  let allMatches = [];

  for (const league of popularLeagues) {
    const data = await fetchFromAPI(`/fixtures?league=${league}&season=2023&date=${today}`);
    if (data.response) {
      allMatches = allMatches.concat(data.response);
    }
  }

  res.json({ response: allMatches });
});

// Combined endpoint for frontend convenience
app.get("/api/matches", async (req, res) => {
  // 1️⃣ Try live matches first
  const liveData = await fetchFromAPI("/fixtures?live=all");
  let matches = liveData.response || [];

  // 2️⃣ If no live matches, fetch today’s matches
  if (matches.length === 0) {
    const today = new Date().toISOString().split("T")[0];
    const popularLeagues = [39, 140, 135, 78, 61];
    let todayMatches = [];

    for (const league of popularLeagues) {
      const data = await fetchFromAPI(`/fixtures?league=${league}&season=2023&date=${today}`);
      if (data.response) todayMatches = todayMatches.concat(data.response);
    }

    matches = todayMatches;
  }

  res.json({ response: matches });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
