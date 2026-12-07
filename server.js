const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// In-memory Digital Twin state
let twinState = {
  temperature: 72,
  alertMode: false,
  lastCommand: "SYSTEM_BOOT"
};

// Endpoint polled by melonJS
app.get("/api/state", (req, res) => {
  res.json(twinState);
});

// Endpoint triggered by AWS Lambda (Alexa) or curl test
app.post("/api/command", (req, res) => {
  const { action } = req.body;

  if (action === "TRIGGER_ALERT") {
    twinState.temperature = 98;
    twinState.alertMode = true;
    twinState.lastCommand = "TRIGGER_ALERT";
  } else if (action === "COOL_DOWN") {
    twinState.temperature = 68;
    twinState.alertMode = false;
    twinState.lastCommand = "COOL_DOWN";
  } else {
    return res.status(400).json({ error: "Unknown action" });
  }

  console.log(`[STATE UPDATED]`, twinState);
  res.json({ status: "ok", state: twinState });
});

app.listen(PORT, () => {
  console.log(`Digital Twin Bridge running at http://localhost:${PORT}`);
});