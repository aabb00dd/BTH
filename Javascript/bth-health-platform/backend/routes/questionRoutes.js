// backend/routes/questionRoutes.js
const express = require("express");
const router = express.Router();

const { db } = require("../db/initdatabase");

const { addRecord, getTable, getRecordById, updateRecord } = require("../models/questionModel");
const { isPositiveInteger } = require("../helpers/routeHelpers");
const { generateValues, parseQuestionValues, formatQuestionText, checkAnswer, calculateAnswer } = require("../helpers/questionHelpers");
const { evaluateExpression } = require("../helpers/expression");

const { issuePracticeToken, readPracticeToken } = require("../helpers/practiceToken");

function questionFields(body) {
    const { question, answer_unit_id, answer_formula, variating_values, course_codes, question_type_id, hints = [] } = body;
    if (typeof question !== "string" || !question.trim() || !answer_formula || !variating_values || !course_codes) {
        throw { status: 400, message: "Missing required fields" };
    }
    if (!Array.isArray(course_codes) || !course_codes.length ||
        !course_codes.every(code => typeof code === "string" && code.trim())) {
        throw { status: 400, message: "course_codes must be a non-empty array of strings." };
    }
    if (!isPositiveInteger(answer_unit_id) || !isPositiveInteger(question_type_id)) {
        throw { status: 400, message: "Invalid answer_unit_id or question_type_id format. Must be positive integers." };
    }
    if (!Array.isArray(hints)) throw { status: 400, message: "hints must be an array." };
    let values;
    try {
        values = parseQuestionValues(variating_values);
        evaluateExpression(answer_formula, {}, true);
        if (values.condition !== undefined) evaluateExpression(values.condition, {}, true);
        if (!Object.keys(values).every(key => !key.includes(".") || /^(medicine\.(id|namn))$/.test(key) && Array.isArray(values[key]))) {
            throw new Error("Unsupported question lookup");
        }
    } catch {
        throw { status: 400, message: "Provide a JSON object for variating_values and a valid arithmetic formula." };
    }
    return {
        question, answer_unit_id, answer_formula, variating_values: JSON.stringify(values),
        course_codes: [...new Set(course_codes.map(code => code.trim().toUpperCase()))],
        question_type_id, hints,
    };
}

function questionError(res, error) {
    const status = error.status || 500;
    if (status >= 500) console.error("Question operation failed:", error.message);
    return res.status(status).json({ success: false, message: status >= 500 ? "Error processing question." : error.message });
}

// ----------------------------- Add Entry -----------------------------
//
// POST /question/add
router.post("/add", async (req, res) => {
    try {
        const fields = questionFields(req.body);
        const result = await addRecord("question_data", Object.keys(fields), Object.values(fields));
        res.status(201).json({ success: true, message: "Question successfully added", id: result.id });
    } catch (error) {
        questionError(res, error);
    }
});

// ----------------------------- Get Question -----------------------------
//
// GET /question/random
// Expects a query parameter: course_code
router.get("/random", async (req, res) => {
  try {
    const { course_code, count = 1 } = req.query;
    const questionCount = Number(count);
    // ---- Validate input parameters ----
    if (typeof course_code !== "string" || !course_code.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: "A course code must be provided." 
      });
    }

    const upperCourseCode = course_code.trim().toUpperCase();
    if (!isPositiveInteger(questionCount)) {
      return res.status(400).json({ success: false, message: "Count must be a positive integer." });
    }

    // Fetch number of questions for the course
    const course_row = await new Promise((resolve, reject) => {
      db.get(
        `SELECT num_questions FROM course WHERE course_code = ?`,
        [upperCourseCode],
        (err, row) => {
          if (err) return reject(err);
          resolve(row);
        }
      );
    });

    if (!course_row) {
      return res.status(404).json({
        success: false,
        message: `Course with code "${upperCourseCode}" not found.`
      });
    }

    if (course_row.num_questions === 0) {
      return res.status(404).json({ success: false, message: "No questions found." });
    }
    if (questionCount > course_row.num_questions) {
      return res.status(400).json({ 
        success: false,
        message: `Count must be between 1 and ${course_row.num_questions} for ${course_code}.`
      });
    }

    // ---- Fetch random questions ----
    const sql = `
      SELECT *
      FROM question_data
      WHERE EXISTS (
        SELECT 1 FROM json_each(question_data.course_codes)
        WHERE json_each.value = ?
      )
      ORDER BY RANDOM()
      LIMIT ?;
    `;

    const getQuestions = () => {
      return new Promise((resolve, reject) => {
        db.all(sql, [upperCourseCode, questionCount], (err, questions) => {
          if (err) {
            reject({ status: 500, message: "Database error", error: err.message });
            return;
          }
          if (!questions || questions.length === 0) {
            reject({ status: 404, message: "No questions found." });
            return;
          }
          resolve(questions);
        });
      });
    };

    // Fetch questions from the database
    const questions = await getQuestions();


    const rendered = await Promise.all(
      questions.map(async (q) => {
        // 1) generateValues does parsing, DB‐fetch, placeholder replacement, formula eval
        const { question_text, generatedValues, medicineInfo } = await generateValues(q);
        // console.log("Generated Question text:", question_text);
        // console.log("Generated values:", generatedValues);
        // console.log("Medicine info:", medicineInfo);

        const correctAnswer = calculateAnswer(q.answer_formula, generatedValues);

        // 2) format the final question text
        const renderedText = formatQuestionText(question_text, generatedValues);

        // 3) lookup the answer unit record
        const unitRecord = await getRecordById("units", q.answer_unit_id);

        // 4) parse the JSON columns
        const parsedHints = JSON.parse(q.hints || "[]");

        const resultObj = {
            id:             q.id,
            question:       renderedText,
            generated_values: generatedValues,
            answer_formula: q.answer_formula,
            answer_units:   unitRecord,
            hints:          parsedHints,
            medicine_link:  medicineInfo,
            computed_answer: correctAnswer,
            practice_token: issuePracticeToken({
              questionId: q.id, correctAnswer, correctUnit: unitRecord,
              formula: q.answer_formula, courseCode: upperCourseCode,
            })
            };
        return resultObj;
      })
    );
    return res.json({ success: true, data: rendered });
  } catch (err) {
    return questionError(res, err.status === 404 && err.message === "No questions found." ? err : new Error(err.message));
  }
});




// ----------------------------- Check Answer -----------------------------
//
// POST /check-answer
router.post("/check-answer", async (req, res) => {
    const { answer, practice_token } = req.body;
    if (typeof answer !== "string" || !answer.trim() || answer.length > 256 || !practice_token) {
        return res.status(400).json({ correct: false, message: "An answer and a practice token are required." });
    }
    const practice = readPracticeToken(practice_token);
    if (!practice) {
        return res.status(400).json({ correct: false, message: "Invalid or expired practice question." });
    }
    const { correctAnswer, correctUnit, formula, questionId, courseCode } = practice;

    const result = checkAnswer(answer, correctAnswer, correctUnit, formula);

    if (result.message_type === "Fel accepted_answers format.") {
        return res.status(400).json(result);
    }

    // Log the answer into answer_history (1 for correct, -1 for wrong) along with the selected course.
    try {
        await addRecord("answer_history", ["question_id", "correct", "course_code"], [questionId, result.correct ? 1 : -1, courseCode]);
    } catch (err) {
        console.error("Failed to insert answer record:", err);
        // We won't fail the endpoint because of logging issues.
    }

    res.json(result);
});

// GET /question/all
router.get("/all", async (req, res) => {
    try {
      const questions = await getTable("question_data");
      res.status(200).json({ success: true, records: questions });
    } catch (err) {
      res.status(500).json({ success: false, message: "Error retrieving questions" });
    }
});

// GET /question/counts
router.get("/counts", (req, res) => {
    const sql = `
        SELECT c.course_code, COUNT(DISTINCT qd.id) as count
        FROM course c
        LEFT JOIN question_data qd ON EXISTS (
            SELECT 1 
            FROM json_each(qd.course_codes) 
            WHERE json_each.value = c.course_code
        )
        GROUP BY c.course_code
    `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error("Error getting question counts:", err.message);
            return res.status(500).json({ success: false, message: "Database error" });
        }

        // Convert array of rows to an object with course codes as keys
        const counts = rows.reduce((acc, row) => {
            acc[row.course_code] = row.count;
            return acc;
        }, {});

        res.json({ success: true, counts });
    });
});



router.get("/questions/:id", async (req, res) => {
    try {
        const question = await getRecordById("question_data", req.params.id);
        res.json({
            ...question,
            course_codes: JSON.parse(question.course_codes),
            hints: JSON.parse(question.hints),
            variating_values: parseQuestionValues(question.variating_values),
        });
    } catch (error) {
        questionError(res, error);
    }
});

router.put("/questions/:id", async (req, res) => {
    try {
        await updateRecord("question_data", req.params.id, questionFields(req.body));
        res.json({ success: true });
    } catch (error) {
        questionError(res, error);
    }
});

module.exports = router;
