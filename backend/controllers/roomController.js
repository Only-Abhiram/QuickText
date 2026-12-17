import { randomInt, randomUUID } from "node:crypto";
import Room from "../models/Room.js";

const ROOM_LIFETIME_MS = 10 * 60 * 1000;
// const ROOM_CODE_LENGTH = 8;
const MAX_TEXTS = 100;
// const ROOM_CODE_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;


const ROOM_CODE_LENGTH = 6;
const ROOM_CODE_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
const ROOM_CODE_PATTERN = /^[a-z0-9]{6}$/;

// Generate a random six-character room code.
function generateRoomCode() {
  let code = "";
  for (let i = 0; i < ROOM_CODE_LENGTH; i += 1) {
    code += ROOM_CODE_CHARS[randomInt(ROOM_CODE_CHARS.length)];
  }
  return code;
}

// Return the public fields of a room.
function serializeRoom(room) {
  return {
    code: room.code,
    texts: room.texts,
    createdAt: room.createdAt,
    expiresAt: room.expiresAt,
    version: room.version,
  };
}

// Check that text blocks have valid content, unique IDs, and fit room limits.
function validateTexts(texts) {
  if (!Array.isArray(texts) || texts.length > MAX_TEXTS) {
    return false;
  }

  const ids = new Set();
  return texts.every((text) => {
    if (
      !text ||
      typeof text.id !== "string" ||
      text.id.length < 1 ||
      text.id.length > 100 ||
      typeof text.content !== "string" ||
      text.content.length > 1000000 ||
      ids.has(text.id)
    ) {
      return false;
    }

    ids.add(text.id);
    return true;
  });
}

// Create a room with an initial text block and a ten-minute lifetime.
export async function createRoom(_req, res, next) {
  try {
    console.log("reached backend")
    for (let attempt = 0; attempt < 5; attempt += 1) {
      // const code = randomBytes(6).toString("base64url").slice(0, ROOM_CODE_LENGTH);
      const code = generateRoomCode();
      const createdAt = new Date();
      try {
        console.log("reached here")
        const room = await Room.create({
          code,
          texts: [{ id: randomUUID(), content: "" }],
          createdAt,
          expiresAt: new Date(createdAt.getTime() + ROOM_LIFETIME_MS),
          version: 0,
        });
        return res.status(201).json({ room: serializeRoom(room) });
      } catch (error) {
        if (error?.code !== 11000) {
          throw error;
        }
      }
    }
    const error = new Error("Could not generate a unique room code. Please try again.");
    error.status = 503;
    return next(error);
  } catch (error) {
    return next(error);
  }
}

// Load a room by code and reject missing or expired rooms.
export async function getRoom(req, res, next) {
  try {
    if (!ROOM_CODE_PATTERN.test(req.params.code)) {
      return res.status(404).json({ code: "ROOM_NOT_FOUND", error: "Room not found." });
    }
    const room = await Room.findOne({ code: req.params.code });
    if (!room) {
      return res.status(404).json({ code: "ROOM_NOT_FOUND", error: "Room not found." });
    }
    if (room.expiresAt.getTime() <= Date.now()) {
      return res.status(404).json({ code: "ROOM_EXPIRED", error: "This room has expired." });
    }
    return res.json({ room: serializeRoom(room) });
  } catch (error) {
    return next(error);
  }
}

// Save text blocks only when the room version still matches.
export async function updateRoom(req, res, next) {
  try {
    if (!ROOM_CODE_PATTERN.test(req.params.code)) {
      return res.status(404).json({ code: "ROOM_NOT_FOUND", error: "Room not found." });
    }
    const { texts, version } = req.body ?? {};
    if (!validateTexts(texts) || !Number.isSafeInteger(version) || version < 0) {
      return res.status(400).json({
        code: "INVALID_REQUEST",
        error: "Provide no more than 100 text items with unique IDs and a valid room version.",
      });
    }

    const now = new Date();
    const updatedRoom = await Room.findOneAndUpdate(
      { code: req.params.code, expiresAt: { $gt: now }, version },
      { $set: { texts }, $inc: { version: 1 } },
      { new: true, runValidators: true },
    );
    if (updatedRoom) {
      return res.json({ room: serializeRoom(updatedRoom) });
    }

    const currentRoom = await Room.findOne({ code: req.params.code });
    if (!currentRoom) {
      return res.status(404).json({ code: "ROOM_NOT_FOUND", error: "Room not found." });
    }
    if (currentRoom.expiresAt.getTime() <= Date.now()) {
      return res.status(404).json({ code: "ROOM_EXPIRED", error: "This room has expired." });
    }
    return res.status(409).json({
      code: "VERSION_CONFLICT",
      error: "This room was saved by someone else. Refresh to load the latest version.",
      version: currentRoom.version,
    });
  } catch (error) {
    return next(error);
  }
}
