// backend/helpers/questionHelpers.js

const { db } = require("../db/initdatabase");
const { evaluateExpression } = require("./expression");

function parseQuestionValues(value) {
  let parsed = typeof value === "string" ? JSON.parse(value) : value;
  if (typeof parsed === "string") parsed = JSON.parse(parsed);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Variating values must be a JSON object.");
  }
  return parsed;
}

async function generateValues(question) {
  const questionText = addRandomName(question.question);
  const { tableData, variables, condition } = parseVariatingValues(parseQuestionValues(question.variating_values));
  const resolvedData = await fetchTableValues(tableData);
  const medicineInfo = Object.fromEntries(
    Object.values(resolvedData.medicine || {})
      .filter(medicine => medicine.namn && medicine.fass_link)
      .map(medicine => [medicine.namn, medicine.fass_link])
  );

  const names = new Set([
    ...Object.keys(variables),
    ...Array.from(questionText.matchAll(/%%(.*?)%%/g), match => match[1]),
    ...(question.answer_formula || "").match(/[\p{L}_][\p{L}\p{N}_]*(?:\[\d+\]\.[\p{L}_][\p{L}\p{N}_]*)?/gu) || [],
  ]);
  const sources = {};
  for (const name of names) {
    const reference = /^([\p{L}_]+)\[(\d+)\]\.([\p{L}\p{N}_]+)$/u.exec(name);
    if (reference) {
      const [, table, index, field] = reference;
      const row = resolvedData[table]?.[index];
      if (row && Object.hasOwn(row, field)) Object.defineProperty(sources, name, { value: row[field], enumerable: true });
    } else if (Object.hasOwn(variables, name)) {
      Object.defineProperty(sources, name, { value: variables[name], enumerable: true });
    }
  }

  let generatedValues;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    generatedValues = Object.fromEntries(Object.entries(sources).map(([name, value]) => [
      name, Array.isArray(value) ? generateFromArray(value) : value
    ]));
    if (!condition || evaluateExpression(condition, generatedValues)) break;
  }

  return { question_text: questionText, generatedValues, medicineInfo };
}

function calculateAnswer(formula, values) {
  const result = evaluateExpression(formula, values);
  if (!Number.isFinite(result)) throw new Error("Formula must return a finite number.");
  return result;
}

/**
 * Safely escape any RegExp metacharacters in a placeholder name
 */
function escapeForRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Replaces placeholders in a question with generated values
function formatQuestionText(question, generatedValues) {
    let q = question;
    for (const [key, rawValue] of Object.entries(generatedValues)) {
        // skip any internals
        if (key.startsWith("__")) continue;

        // escape the key so that ".", "[", "]" etc. match literally
        const safeKey = escapeForRegExp(key);
        const regex   = new RegExp(`%%${safeKey}%%`, "g");
        q = q.replace(regex, () => String(rawValue));
    }
    return q;
}

// Formats numbers in formulas
function formatFormula(formula) {
  return formula.replace(/\d+\.\d+/g, match => parseFloat(match).toFixed(2));
}

// Compares user input to correct value and unit
function checkAnswer(userAnswer, correctAnswer, correctUnits_obj, formula) {
  const result = {
    correct: false,
    formula: formatFormula(formula),
    message_type: "Fel Svar",
    message: null,
    additional_info: null
  };
  let correctUnits = correctUnits_obj?.accepted_answer;
  try {
    if (typeof correctUnits === "string") correctUnits = JSON.parse(correctUnits);
    if (!Array.isArray(correctUnits) || !correctUnits.every(unit => typeof unit === "string")) {
      throw new Error("Invalid units");
    }
  } catch {
    return { ...result, message_type: "Fel accepted_answers format.", message: "Invalid accepted_answers format." };
  }

  const match = /^\s*([+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+))\s*(.*?)\s*$/.exec(userAnswer);
  if (!match) {
    return { ...result, message_type: "Fel Format", message: "Använd siffror följt av en enhet." };
  }

  const precision = correctUnits_obj.precision ?? 2;
  const factor = 10 ** precision;
  const correctValue = Number(match[1].replace(",", ".")) === Math.round(correctAnswer * factor) / factor;
  const normalizeUnit = unit => unit.toLowerCase().replace(/\s+/g, "");
  const correctUnit = correctUnits.length === 0 || correctUnits.some(unit => normalizeUnit(unit) === normalizeUnit(match[2]));
  if (correctValue && correctUnit) {
    return { ...result, correct: true, message_type: "Rätt Svar", message: "Rätt Svar!" };
  }
  result.message = !correctValue && !correctUnit ? "Fel värde & Fel Enhet" : correctValue ? "Fel Enhet" : "Fel värde";
  if (!correctUnit) result.additional_info = `Godkända enheter: ${correctUnits.join(", ")}`;
  return result;
}

// STEP 1: Helper to add name to question text
function addRandomName(questionText) {
  const namesList = [
    "Alice", "Bob", "Charlie", "Diana", "Elias", "Frida",
    "Gustav", "Hanna", "Isak", "Jasmine", "Kasper", "Lina",
    "Mikael", "Nora", "Oskar", "Petra", "Quentin", "Rebecca",
    "Simon", "Tove", "Ulf", "Vera", "Wilhelm", "Xenia",
    "Yasmine", "Zack"
  ];

  const randomName = namesList[Math.floor(Math.random() * namesList.length)];
  return questionText.replace(/%%(.*?)%%/g, (fullMatch, key) => {
    if (key === "name" || key === "namn") {
      return randomName;
    }
    return fullMatch;
  });
}

// STEP 2: Helper to parse variating_values
function parseVariatingValues(variatingValues) {
  const tableData = Object.create(null);
  const variables = Object.create(null);
  let condition = null;

  for (const key in variatingValues) {
    if (key === "condition") {
      condition = variatingValues[key];
      continue;
    }

    const valueArray = variatingValues[key];
    const dotParts = key.split(".");
    if (dotParts.length === 2) {
      const [table, field] = dotParts;
      if (table !== "medicine" || !["id", "namn"].includes(field) || !Array.isArray(valueArray)) {
        throw new Error("Unsupported question lookup.");
      }
      if (!tableData[table]) tableData[table] = {};

      valueArray.forEach((val, idx) => {
        if (!tableData[table][idx]) tableData[table][idx] = {};
        tableData[table][idx][field] = val;
    });
       
    } else {
      variables[key] = valueArray;
    }
  }

  return { tableData, variables, condition };
}


// STEP 3: Fetch values from DB for each entry in tableData
async function fetchTableValues(tableData) {
  const filledTableData = {};

  for (const table in tableData) {
    filledTableData[table] = {};

    for (const index in tableData[table]) {
      const queryFields = tableData[table][index];
      const whereClause = Object.entries(queryFields)
        .map(([key, val]) => `${key} = ?`)
        .join(" AND ");
      const values = Object.values(queryFields);
      const sql = `SELECT * FROM medicine WHERE ${whereClause} LIMIT 1`;

      let row = await new Promise((resolve) => {
        db.get(sql, values, (err, result) => {
          if (err) {
            console.error(`❌ Error querying ${table}[${index}]`, err.message);
            return resolve(null);
          }
          resolve(result);
        });
      });

      if (row) {
        filledTableData[table][index] = row;
        if(row.variating_values) {
            let var_values = row.variating_values;
            if (typeof var_values === "string") {
                try { var_values = JSON.parse(var_values); }
                catch (e) { console.error("⚠️ Failed parsing variating_values:", e); }
            }
            
            row = { ...row, ...var_values };
            delete row.variating_values;
        }
        

        filledTableData[table][index] = row;
        //console.log("Row:  ", row);
      } else {
        console.error(`⚠️ No match for ${table}[${index}]`, queryFields);
        filledTableData[table][index] = { __error__: true };
      }
    }
  }

  return filledTableData;
}


// STEP 4: Generate values from arrays
/**
 * Given an array, decide what kind of generation to do:
 *  - [min, max]                → random integer between min and max inclusive
 *  - [min, max, step]          → random number from min..max stepping by step
 *  - [a, b, c, …] or any mix   → pick one of the entries at random
 */
function generateFromArray(arr) {
  // guard
  if (!Array.isArray(arr) || arr.length === 0) return undefined;

  if (arr.length === 1) {
    // single value
    return arr[0];
  }

  // all numbers?
  const allNum = arr.every(x => typeof x === "number");

  if (allNum && arr.length === 2 && arr.every(Number.isInteger) && arr[0] < arr[1]) {
    // integer range
    const [min, max] = arr;
    const low = Math.ceil(min), high = Math.floor(max);
    return Math.floor(Math.random() * (high - low + 1)) + low;
  }

  if (allNum && arr.length === 3 && arr[0] < arr[1] && arr[2] > 0 && arr[1] - arr[0] >= arr[2]) {
    // range with step
    const [min, max, step] = arr;
    const count = Math.floor((max - min) / step) + 1;
    const idx = Math.floor(Math.random() * count);
    const val = min + idx * step;
    // to avoid floating-point quirks, round to the same decimals as step:
    const decimals = (step.toString().split(".")[1] || "").length;
    return +(val.toFixed(decimals));
  }

  // otherwise: pick one element (could be numbers or strings)
  return arr[Math.floor(Math.random() * arr.length)];
}

module.exports = {
  generateValues,
  parseQuestionValues,
  formatQuestionText,
  checkAnswer,
  calculateAnswer
};
