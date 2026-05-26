// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all origins
app.use(cors());
app.use(express.json());

// Base API-Football URL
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

// Get live matches
app.get("/api/live", async (req, res) => {
  const data = await fetchFromAPI("/fixtures?live=all");
  res.json(data);
});

// Get fixtures by query parameters
// Example: /api/fixtures?league=39&season=2023
app.get("/api/fixtures", async (req, res) => {
  const { league, season, team } = req.query;
  let params = "?";
  if (league) params += `league=${league}&`;
  if (season) params += `season=${season}&`;
  if (team) params += `team=${team}&`;

  const data = await fetchFromAPI("/fixtures" + params);
  res.json(data);
});

// Get odds for a fixture
// Example: /api/odds?fixture=86782
app.get("/api/odds", async (req, res) => {
  const { fixture } = req.query;
  if (!fixture) return res.json({ error: "fixture query parameter is required" });

  const data = await fetchFromAPI(`/odds?fixture=${fixture}`);
  res.json(data);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
