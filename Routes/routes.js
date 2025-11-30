import express from "express";
import { createQuestion, getActiveQuestions, getParticipants, getPollResults, registerStudent, submitAnswer } from "../Controllers/controller.js";


const router = express.Router();

router.post("/create", createQuestion );
router.post("/student/register", registerStudent);
router.post("/answer/submit", submitAnswer);
router.get("/result/:questionId", getPollResults);
router.get("/active", getActiveQuestions);
router.get("/participants", getParticipants);
export default router;
