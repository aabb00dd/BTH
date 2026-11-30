const { generateValues } = require("../../../backend/helpers/questionHelpers");
const { db } = require("../../../backend/db/initdatabase");
require("../../../backend/models/questionModel");

afterAll(() => new Promise((resolve, reject) => {
  db.close(error => error ? reject(error) : resolve());
}));

const generate = (question, variatingValues) => generateValues({
  question,
  variating_values: JSON.stringify(variatingValues)
});

describe("UT 24: Comprehensive tests for generateValues", () => {

  test("Range-based value for 'x' within [1, 3]", async () => {
    const variatingValues = { x: [1, 3] };
    const questionText = "Value for x: %%x%%";
    const { generatedValues: values, question_text: text } = await generate(questionText, variatingValues);
    expect(values).toHaveProperty("x");
    expect(values.x).toBeGreaterThanOrEqual(1);
    expect(values.x).toBeLessThanOrEqual(3);
  });

  test("Step-based value for 'y' with [2, 10, 2]", async () => {
    const variatingValues = { y: [2, 10, 2] };
    const questionText = "Value for y: %%y%%";
    const { generatedValues: values, question_text: text } = await generate(questionText, variatingValues);
    const validValues = [2, 4, 6, 8, 10];
    expect(validValues).toContain(values.y);
  });

  test("List selection for 'color'", async () => {
    const colors = ["red", "blue", "green"];
    const variatingValues = { color: colors };
    const questionText = "Color: %%color%%";
    const { generatedValues: values, question_text: text } = await generate(questionText, variatingValues);
    expect(colors).toContain(values.color);
  });

  test("Automatic name generation for 'name'", async () => {
    const namesList = [
      "Alice", "Bob", "Charlie", "Diana", "Elias", "Frida",
      "Gustav", "Hanna", "Isak", "Jasmine", "Kasper", "Lina",
      "Mikael", "Nora", "Oskar", "Petra", "Quentin", "Rebecca",
      "Simon", "Tove", "Ulf", "Vera", "Wilhelm", "Xenia",
      "Yasmine", "Zack"
    ];
    // No variatingValues for 'name', so the function should pick a random name.
    const variatingValues = {};
    const questionText = "Name: %%name%%";
    const { generatedValues: values, question_text: text } = await generate(questionText, variatingValues);
    expect(namesList).toContain(text.match(/(?:Name: |name: )([A-Z][a-z]+)$/)[1]);
  });

  test("Condition evaluation: 'x' must be even", async () => {
    const variatingValues = { x: [1, 3], condition: "x % 2 === 0" };
    const questionText = "Value for x: %%x%%";
    const { generatedValues: values, question_text: text } = await generate(questionText, variatingValues);
    // Only the even number in [1, 3] is 2.
    expect(values.x).toBe(2);
  });

  test("Undefined variable: should not assign a value if variable not found", async () => {
    const variatingValues = { x: [1, 3] };  // 'z' is not defined
    const questionText = "Undefined: %%z%%";
    const { generatedValues: values, question_text: text } = await generate(questionText, variatingValues);
    expect(values).not.toHaveProperty("z");
    expect(text).toContain("%%z%%");
  });

  test("Multiple variables: 'x', 'color', and 'name'", async () => {
    const namesList = [
      "Alice", "Bob", "Charlie", "Diana", "Elias", "Frida",
      "Gustav", "Hanna", "Isak", "Jasmine", "Kasper", "Lina",
      "Mikael", "Nora", "Oskar", "Petra", "Quentin", "Rebecca",
      "Simon", "Tove", "Ulf", "Vera", "Wilhelm", "Xenia",
      "Yasmine", "Zack"
    ];
    const colors = ["red", "green", "blue"];
    const variatingValues = { 
      x: [1, 3],
      color: colors
    };
    const questionText = "x: %%x%%, color: %%color%%, name: %%name%%";
    const { generatedValues: values, question_text: text } = await generate(questionText, variatingValues);
    expect(values.x).toBeGreaterThanOrEqual(1);
    expect(values.x).toBeLessThanOrEqual(3);
    expect(colors).toContain(values.color);
    expect(namesList).toContain(text.match(/(?:Name: |name: )([A-Z][a-z]+)$/)[1]);
  });

  test("Medicine selection: use 'dose' from medicine data", async () => {
    await new Promise((resolve, reject) => {
      db.run("INSERT INTO medicine (namn, fass_link, variating_values) VALUES (?, ?, ?)",
        ["Training example", "https://www.fass.se/", JSON.stringify({ dose: [10, 20] })],
        error => error ? reject(error) : resolve());
    });
    const { generatedValues: values, medicineInfo } = await generate(
      "Dose: %%medicine[0].dose%%", { "medicine.namn": ["Training example"] }
    );
    expect(medicineInfo).toEqual({ "Training example": "https://www.fass.se/" });
    expect(values).toHaveProperty(["medicine[0].dose"]);
    expect(values["medicine[0].dose"]).toBeGreaterThanOrEqual(10);
    expect(values["medicine[0].dose"]).toBeLessThanOrEqual(20);
  });

  test("Impossible condition: returns value after max attempts", async () => {
    const variatingValues = { x: [1, 3], condition: "x > 3" }; // condition cannot be met
    const questionText = "Value for x: %%x%%";
    const { generatedValues: values, question_text: text } = await generate(questionText, variatingValues);
    // Even though the condition is never met, x is still generated within the range.
    expect(values.x).toBeGreaterThanOrEqual(1);
    expect(values.x).toBeLessThanOrEqual(3);
  });

});
