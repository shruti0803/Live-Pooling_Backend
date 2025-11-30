import Question from "../Models/question.js";
import Student from "../Models/students.js";
import Answer from "../Models/answer.js";
export const createQuestion = async (req, res) => {
  try {
    const { text, options, correctOption, timer } = req.body;

    // Basic validation
    if (!text || !options || options.length < 2) {
      return res.status(400).json({ message: "Question and at least 2 options required." });
    }

    // Create new question
    const question = await Question.create({
      text,
      options,
      correctOption,
      timer,
      isActive: true
    });

    // 🔥 Auto-deactivate after timer expires
    setTimeout(async () => {
      try {
        await Question.findByIdAndUpdate(question._id, { isActive: false });
        console.log(`Question ${question._id} auto-deactivated`);
      } catch (err) {
        console.error("Error auto-deactivating question:", err);
      }
    }, timer * 1000);

    return res.status(201).json({
      message: "Question created successfully",
      question
    });
  } 
  catch (error) {
    console.error("Error creating question:", error);
    return res.status(500).json({ message: "Server error" });
  }
};






export const registerStudent = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({ message: "Name is required" });
    }

    // Check if student already exists
    let student = await Student.findOne({ name });

    if (student) {
      return res.status(200).json({
        message: "Student already exists. Continue.",
        student
      });
    }

    // Create new student
    student = await Student.create({ name });

    return res.status(201).json({
      message: "Student created successfully",
      student
    });
  } 
  catch (error) {
    console.error("Error registering student:", error);
    return res.status(500).json({ message: "Server error" });
  }
};







export const submitAnswer = async (req, res) => {
  try {
    const { studentId, questionId, selectedOption } = req.body;

    if (!studentId || !questionId || selectedOption === undefined) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // Prevent duplicate answer
    const existing = await Answer.findOne({ studentId, questionId });
    if (existing) {
      return res.status(400).json({ message: "Already answered this question" });
    }

    const answer = await Answer.create({
      studentId,
      questionId,
      selectedOption
    });

    return res.status(201).json({
      message: "Answer submitted",
      answer
    });

  } catch (error) {
    console.error("Submit answer error:", error);
    res.status(500).json({ message: "Server error" });
  }
};





export const getPollResults = async (req, res) => {
  try {
    const { questionId } = req.params;

    // 1. Check if question exists
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    // 2. Fetch all answers for this question
    // 🔥 MAIN FIX: QUERY BY questionId
    const answers = await Answer.find({ questionId: questionId });

    const totalResponses = answers.length;

    // 3. Count responses for each option
    const optionCounts = Array(question.options.length).fill(0);

    answers.forEach((ans) => {
      if (ans.selectedOption >= 0) {
        optionCounts[ans.selectedOption]++;
      }
    });

    // 4. Calculate percentage
    const percentage = optionCounts.map((count) =>
      totalResponses === 0 ? 0 : Math.round((count / totalResponses) * 100)
    );

    // 5. Send results
    return res.status(200).json({
      
      question: question.questionText, // your question text field
      options: question.options,
      correctOption: question.correctOption,
      totalResponses,
      optionCounts,
      percentage,
    });

  } catch (error) {
    console.error("Error getting poll results:", error);
    res.status(500).json({ message: "Server error" });
  }
};





export const getActiveQuestions = async (req, res) => {
  try {
    const activeQuestions = await Question.find({ isActive: true }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Active questions fetched successfully",
      questions: activeQuestions
    });

  } catch (error) {
    console.error("Error fetching active questions:", error);
    return res.status(500).json({ message: "Server error" });
  }
};







export const getParticipants = async (req, res) => {
  try {
    // Fetch all active participants from DB
    const students = await Student.find({ isActive: true }).select(
      "_id name avatar"
    );

    res.status(200).json(students);
  } catch (err) {
    console.error("Error fetching participants:", err);
    res.status(500).json({ error: "Server error" });
  }
};