const request = require("supertest");
const express = require("express");

jest.mock("../../../backend/models/questionModel", () => ({
  addRecord: jest.fn(), getTable: jest.fn(), getRecordById: jest.fn(), updateRecord: jest.fn(),
}));
jest.mock("../../../backend/db/initdatabase", () => ({
  db: { get: jest.fn(), all: jest.fn() },
}));

const { db } = require("../../../backend/db/initdatabase");
const model = require("../../../backend/models/questionModel");
const router = require("../../../backend/routes/questionRoutes");
const app = express();
app.use(express.json());
app.use("/question", router);

const basicQuestion = {
  question: "What is %%a%% + %%b%%?",
  answer_unit_id: 1,
  answer_formula: "a+b",
  variating_values: { a: [1], b: [2] },
  course_codes: ["test"],
  question_type_id: 1,
};
const unit = { ascii_name: "kg", accepted_answer: '["kg"]', precision: 2 };
const requestRandom = query => request(app).get("/question/random").query(query || { course_code: "TEST" });

function storedQuestion(overrides = {}) {
  return {
    ...basicQuestion, id: 1, hints: "[]", course_codes: '["TEST"]',
    variating_values: JSON.stringify(basicQuestion.variating_values), ...overrides,
  };
}

beforeEach(() => {
  jest.resetAllMocks();
  model.addRecord.mockResolvedValue({ id: 1 });
  model.getRecordById.mockResolvedValue(unit);
  db.get.mockImplementation((sql, params, callback) => callback(null, { num_questions: 1 }));
  db.all.mockImplementation((sql, params, callback) => callback(null, [storedQuestion()]));
});

describe("POST /question/add", () => {
  test.each([
    [{}, /Missing required fields/],
    [{ ...basicQuestion, answer_unit_id: -1 }, /positive integers/],
    [{ ...basicQuestion, variating_values: "[]" }, /JSON object/],
    [{ ...basicQuestion, answer_formula: "round(a)" }, /valid arithmetic formula/],
    [{ ...basicQuestion, course_codes: [17] }, /array of strings/],
  ])("rejects invalid input", async (payload, message) => {
    const res = await request(app).post("/question/add").send(payload);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(message);
    expect(model.addRecord).not.toHaveBeenCalled();
  });

  test("normalizes course codes and persists the template without replacing placeholders", async () => {
    const res = await request(app).post("/question/add").send(basicQuestion);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ success: true, id: 1, message: "Question successfully added" });
    expect(model.addRecord).toHaveBeenCalledWith(
      "question_data",
      ["question", "answer_unit_id", "answer_formula", "variating_values", "course_codes", "question_type_id", "hints"],
      [basicQuestion.question, 1, "a+b", '{"a":[1],"b":[2]}', ["TEST"], 1, []],
    );
  });

  test.each([
    [{ status: 400, message: "Foreign key constraint failed." }, 400, "Foreign key constraint failed."],
    [{ status: 500, message: "Database unavailable." }, 500, "Error processing question."],
  ])("returns an appropriate response for a model error", async (error, status, message) => {
    model.addRecord.mockRejectedValue(error);
    const res = await request(app).post("/question/add").send(basicQuestion);
    expect(res.status).toBe(status);
    expect(res.body).toEqual({ success: false, message });
  });
});

describe("GET /question/random", () => {
  test("requires a course code, validates count and rejects unknown courses", async () => {
    expect((await requestRandom({})).status).toBe(400);
    expect((await requestRandom({ course_code: "TEST", count: "1.5" })).status).toBe(400);
    db.get.mockImplementation((sql, params, callback) => callback(null, undefined));
    const res = await requestRandom();
    expect(res.status).toBe(404);
    expect(res.body.message).toContain('Course with code "TEST"');
  });

  test("returns 404 if the course has no matching questions", async () => {
    db.all.mockImplementation((sql, params, callback) => callback(null, []));
    const res = await requestRandom();
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("No questions found.");
  });

  test.each([
    ["addition", "a+b", { a: [1], b: [2] }, 3],
    ["dose conversion", "a/b", { a: [15], b: [5] }, 3],
    ["multiplication", "a*b", { a: [4], b: [2] }, 8],
    ["weighted formula", "a*b/10", { a: [20], b: [5] }, 10],
    ["infusion formula", "(a*b)/2", { a: [20], b: [3] }, 30],
    ["fractional quantities", "a*b", { a: [2], b: [0.5] }, 1],
    ["division", "a/b", { a: [12], b: [2] }, 6],
    ["combined quantities", "a/(b*2)", { a: [12], b: [2] }, 3],
  ])("generates values and computes the result for %s", async (name, formula, values, expected) => {
    db.all.mockImplementation((sql, params, callback) => callback(null, [
      storedQuestion({ answer_formula: formula, variating_values: JSON.stringify(values) }),
    ]));
    const res = await requestRandom({ course_code: "test" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      data: [{
        id: 1, computed_answer: expected, answer_units: unit,
        question: `What is ${values.a[0]} + ${values.b[0]}?`,
      }],
    });
    expect(db.all).toHaveBeenCalledWith(expect.stringContaining("json_each"), ["TEST", 1], expect.any(Function));
  });

  test.each([
    { variating_values: "invalid-json" },
    { variating_values: '{"a":[1]}' },
    { answer_formula: "a+b+c" },
    { variating_values: '{"a":[1],"b":["xyz"]}' },
    { answer_formula: "a++b" },
    { answer_formula: "a/(b-b)" },
  ])("returns a generic server error for invalid stored question data", async overrides => {
    db.all.mockImplementation((sql, params, callback) => callback(null, [storedQuestion(overrides)]));
    const res = await requestRandom();
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ success: false, message: "Error processing question." });
  });

  test("returns a server error if a stored question references a missing unit", async () => {
    model.getRecordById.mockRejectedValue({ message: "Unit not found", status: 404 });
    const res = await requestRandom();
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ success: false, message: "Error processing question." });
  });
});

describe("POST /question/check-answer", () => {
  const { issuePracticeToken } = require("../../../backend/helpers/practiceToken");
  const reference = { questionId: 1, courseCode: "TEST", correctAnswer: 5.5, correctUnit: unit, formula: "5.5" };
  const practice_token = issuePracticeToken(reference);

  test("rejects missing input and malformed units without logging an attempt", async () => {
    expect((await request(app).post("/question/check-answer").send({})).status).toBe(400);
    const res = await request(app).post("/question/check-answer").send({
      answer: "5.5 kg", practice_token: issuePracticeToken({ ...reference, correctUnit: { accepted_answer: "not-json" } }),
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid accepted_answers format.");
    expect(model.addRecord).not.toHaveBeenCalled();
  });

  test("rejects an invalid practice token", async () => {
    const res = await request(app).post("/question/check-answer").send({ answer: "5.5 kg", practice_token: "invalid" });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid or expired practice question.");
    expect(model.addRecord).not.toHaveBeenCalled();
  });

  test.each([
    ["5,5 KG", true, "Rätt Svar!"],
    ["5.556 kg", false, "Fel värde"],
    ["5.5", false, "Fel Enhet"],
    ["5.5 lb", false, "Fel Enhet"],
  ])("grades %s and records the result", async (answer, correct, message) => {
    const res = await request(app).post("/question/check-answer").send({ practice_token, answer });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ correct, message });
    expect(model.addRecord).toHaveBeenCalledWith(
      "answer_history", ["question_id", "correct", "course_code"], [1, correct ? 1 : -1, "TEST"]
    );
  });
});

test("loads a question for editing with parsed fields", async () => {
  model.getRecordById.mockResolvedValue(storedQuestion());
  const res = await request(app).get("/question/questions/1");
  expect(res.status).toBe(200);
  expect(res.body).toMatchObject({ hints: [], course_codes: ["TEST"], variating_values: { a: [1], b: [2] } });
});

test("does not report success when the question update fails", async () => {
  model.updateRecord.mockRejectedValue({ status: 404, message: "Record not found" });
  const res = await request(app).put("/question/questions/1").send(basicQuestion);
  expect(res.status).toBe(404);
  expect(res.body).toEqual({ success: false, message: "Record not found" });
});
