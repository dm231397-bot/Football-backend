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

// Helper function to fetch from API-Football
async function fetchFromAPI(endpoint, params = "") {
  const url = `${BASE_URL}${endpoint}${params}`;
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "x-apisports-key": process.env.API_KEY,
      },
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return { error: "Failed to fetch from API-Football" };
  }
}

// Test route
app.get("/", (req, res) => {
  res.send("Backend is working successfully!");
});

// Multi-league live + upcoming matches endpoint
app.get("/api/matches", async (req, res) => {
  try {
    const leagues = [39, 140, 78, 135, 61]; // Premier League, La Liga, Bundesliga, Serie A, Ligue 1
    const season = 2023;

    let allLiveMatches = [];

    // 1️⃣ Fetch live matches per league
    for (const league of leagues) {
      const data = await fetchFromAPI(`/fixtures?league=${league}&season=${season}&live=all`);
      allLiveMatches = allLiveMatches.concat(data.response || []);
    }

    let allUpcomingMatches = [];

    // 2️⃣ If no live matches, fetch today’s upcoming matches
    if (allLiveMatches.length === 0) {
      const today = new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"
      for (const league of leagues) {
        const data = await fetchFromAPI(`/fixtures?league=${league}&season=${season}&date=${today}`);
        allUpcomingMatches = allUpcomingMatches.concat(data.response || []);
      }
    }

    res.json({
      live: allLiveMatches,
      upcoming: allUpcomingMatches,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch matches" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
