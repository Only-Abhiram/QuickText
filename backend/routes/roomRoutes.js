import { Router } from "express";
import { createRoom, getRoom, updateRoom } from "../controllers/roomController.js";

const router = Router();

router.post("/", createRoom);
router.get("/:code", getRoom);
router.put("/:code", updateRoom);

export default router;
