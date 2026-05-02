const express = require("express");
const connectDB = require("./config/db");
const Url = require("./models/Url");
const shortid = require("shortid");

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(express.json());

// Base URL
const BASE_URL = "http://localhost:5000";

// Route: Create Short URL
app.post("/shorten", async (req, res) => {
  const { originalUrl } = req.body;

  try {
    // Check if URL already exists
    let url = await Url.findOne({ originalUrl });

    if (url) {
      return res.json(url);
    }

    const shortCode = shortid.generate();

    const shortUrl = `${BASE_URL}/${shortCode}`;

    url = new Url({
      originalUrl,
      shortCode,
      shortUrl,
    });

    await url.save();

    res.json(url);
  } catch (err) {
    console.error(err);
    res.status(500).json("Server Error");
  }
});

// Route: Redirect to original URL
app.get("/:code", async (req, res) => {
  try {
    const url = await Url.findOne({ shortCode: req.params.code });

    if (url) {
      return res.redirect(url.originalUrl);
    } else {
      return res.status(404).json("No URL found");
    }
  } catch (err) {
    console.error(err);
    res.status(500).json("Server Error");
  }
});


const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
