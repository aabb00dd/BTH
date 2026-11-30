const request = require("supertest");
const app = require("../../../backend/server");
const { db } = require("../../../backend/db/initdatabase");
const { addRecord } = require("../../../backend/models/questionModel");

afterAll(() => new Promise((resolve, reject) => {
  db.close(error => error ? reject(error) : resolve());
}));

test("persists a question, generates a practice instance and records a graded answer", async () => {
  const { id: unitId } = await addRecord("units", ["ascii_name", "accepted_answer"], ["kg", ["kg"]]);
  const { id: typeId } = await addRecord("qtype", ["name"], ["Arithmetic"]);
  await addRecord("course", ["course_code", "course_name", "question_types"], ["CS1001", "Training", ["Arithmetic"]]);

  const created = await request(app).post("/api/question/add").send({
    question: "Add %%a%% and %%b%%.",
    answer_unit_id: unitId,
    answer_formula: "a+b",
    variating_values: { a: [2], b: [3] },
    course_codes: ["cs1001"],
    question_type_id: typeId,
  }).expect(201);

  const id = created.body.id;
  const fetched = await request(app).get(`/api/question/questions/${id}`).expect(200);
  expect(fetched.body).toMatchObject({ id, course_codes: ["CS1001"], variating_values: { a: [2], b: [3] } });

  await request(app).put(`/api/question/questions/${id}`).send({
    question: "Add %%a%% and %%b%%.",
    answer_unit_id: unitId,
    answer_formula: "a+b",
    variating_values: { a: [3], b: [3] },
    course_codes: ["CS1001"],
    question_type_id: typeId,
  }).expect(200);

  const generated = await request(app).get("/api/question/random").query({ course_code: "CS1001" }).expect(200);
  expect(generated.body.data).toHaveLength(1);
  const [question] = generated.body.data;
  expect(question).toMatchObject({ id, question: "Add 3 and 3.", computed_answer: 6 });

  const checked = await request(app).post("/api/question/check-answer").send({
    answer: "6 kg",
    practice_token: question.practice_token,
  }).expect(200);
  expect(checked.body.correct).toBe(true);
  const history = await request(app).get("/api/answer/history/aggregated").query({ course: "CS1001" }).expect(200);
  expect(history.body.aggregatedData).toEqual([expect.objectContaining({ correct_count: 1, wrong_count: 0 })]);
});

test("rejects malformed JSON without sending an Express error page", async () => {
  const res = await request(app).post("/api/question/add").type("application/json").send("{").expect(400);
  expect(res.body).toEqual({ success: false, message: "Invalid request body" });
});

test("keeps local API responses out of shared caches", async () => {
  await request(app).get("/api/unit/all")
    .set("Origin", "http://localhost:3000").expect("Cache-Control", "no-store").expect(200);
});

test.each([
  ["Origin", "https://example.invalid"],
  ["Origin", "null"],
  ["Host", "example.invalid"],
])("rejects a request with an unrelated %s", async (header, value) => {
  const res = await request(app).get("/api/unit/all").set(header, value).expect(403);
  expect(res.body.success).toBe(false);
});
