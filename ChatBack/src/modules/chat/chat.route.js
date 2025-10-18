import { Router } from "express";
import { isAuth } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/errorhandling.js";
import * as cc from "./chat.controller.js";
const router = Router();

router.post("/", isAuth(), asyncHandler(cc.sendMessage));
router.get("/ovo/:destId", isAuth(), asyncHandler(cc.getChatMessages));


export default router;