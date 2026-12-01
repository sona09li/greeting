const express = require("express");
const cors = require("cors");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CARDS_FILE = path.join(__dirname, "cards.json");
const ALLOWED_OCCASIONS = new Set(["birthday", "friendship", "festival", "congratulations", "thankyou"]);
const ALLOWED_THEMES = new Set(["birthday", "love", "friendship", "festival"]);

app.use(cors());
app.use(express.json({ limit: "16kb" }));

async function readCards() {
  const contents = await fs.readFile(CARDS_FILE, "utf8");
  const cards = JSON.parse(contents);
  if (!Array.isArray(cards)) {
    throw new Error("Card storage must contain a JSON array.");
  }
  return cards;
}

async function removePersonalDataFromStoredCards() {
  const cards = await readCards();
  const sanitizedCards = cards.map((card) => {
    if (
      !card ||
      typeof card.id !== "string" ||
      !ALLOWED_OCCASIONS.has(card.occasion) ||
      !ALLOWED_THEMES.has(card.theme) ||
      typeof card.createdAt !== "string"
    ) {
      throw new Error("Card storage contains an invalid entry; refusing to overwrite it.");
    }
    return {
      id: card.id,
      occasion: card.occasion,
      theme: card.theme,
      createdAt: card.createdAt,
    };
  });
  const temporaryFile = `${CARDS_FILE}.tmp`;
  await fs.writeFile(temporaryFile, `${JSON.stringify(sanitizedCards, null, 2)}\n`, "utf8");
  await fs.rename(temporaryFile, CARDS_FILE);
}

// Keep file mutations in order so simultaneous requests cannot overwrite one another.
let writeQueue = Promise.resolve();
function updateCards(update) {
  const operation = writeQueue.then(async () => {
    const cards = await readCards();
    const { nextCards, result } = update(cards);
    const temporaryFile = `${CARDS_FILE}.tmp`;
    await fs.writeFile(temporaryFile, `${JSON.stringify(nextCards, null, 2)}\n`, "utf8");
    await fs.rename(temporaryFile, CARDS_FILE);
    return result;
  });
  writeQueue = operation.catch(() => {});
  return operation;
}

app.get("/api/cards", async (req, res, next) => {
  try {
    await writeQueue;
    res.json(await readCards());
  } catch (error) {
    next(error);
  }
});

app.post("/api/cards", async (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Request body must be an object containing an occasion and theme." });
  }
  const unexpectedFields = Object.keys(body).filter((key) => !["occasion", "theme"].includes(key));
  if (unexpectedFields.length) {
    return res.status(400).json({ error: "Only occasion and theme may be submitted. Personal information is not accepted." });
  }
  const { occasion, theme } = body;
  const errors = [];
  if (!ALLOWED_OCCASIONS.has(occasion)) {
    errors.push("Choose a valid greeting occasion.");
  }
  if (!ALLOWED_THEMES.has(theme)) {
    errors.push("Choose a valid card theme.");
  }
  if (errors.length) {
    return res.status(400).json({ error: errors.join(" ") });
  }

  const card = {
    id: randomUUID(),
    occasion,
    theme,
    createdAt: new Date().toISOString(),
  };
  try {
    await updateCards((cards) => ({ nextCards: [card, ...cards], result: card }));
    res.status(201).json(card);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/cards/:id", async (req, res, next) => {
  try {
    const removed = await updateCards((cards) => {
      const nextCards = cards.filter((card) => card.id !== req.params.id);
      return { nextCards, result: nextCards.length !== cards.length };
    });
    if (!removed) {
      return res.status(404).json({ error: "That greeting card was not found." });
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  res.status(500).json({ error: "The server couldn't complete your request. Please try again." });
});

async function startServer() {
  try {
    await fs.access(CARDS_FILE);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await fs.writeFile(CARDS_FILE, "[]\n", "utf8");
  }
  await removePersonalDataFromStoredCards();
  app.listen(PORT, () => {
    console.log(`Greeting card API listening at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Could not start the greeting card API:", error);
  process.exitCode = 1;
});
