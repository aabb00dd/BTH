const parse = require("jsep");

const binary = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => a / b,
    "%": (a, b) => a % b,
    "^": (a, b) => a ** b,
    "<": (a, b) => a < b,
    "<=": (a, b) => a <= b,
    ">": (a, b) => a > b,
    ">=": (a, b) => a >= b,
    "==": (a, b) => a === b,
    "!=": (a, b) => a !== b,
    "===": (a, b) => a === b,
    "!==": (a, b) => a !== b,
    "&&": (a, b) => a && b,
    "||": (a, b) => a || b,
};

function variableName(node) {
    if (node.type === "Identifier") return node.name;
    if (node.type === "MemberExpression" && !node.computed &&
        node.property.type === "Identifier" && node.object.type === "MemberExpression") {
        const { object, property, computed } = node.object;
        if (computed && object.type === "Identifier" && property.type === "Literal" &&
            Number.isSafeInteger(property.value) && property.value >= 0) {
            return `${object.name}[${property.value}].${node.property.name}`;
        }
    }
    throw new Error("Unsupported expression");
}

function evaluate(node, values, validateOnly) {
    if (node.type === "Literal" && typeof node.value === "number") return node.value;
    if (node.type === "Identifier" || node.type === "MemberExpression") {
        const name = variableName(node);
        if (validateOnly) return 1;
        if (!Object.hasOwn(values, name)) throw new Error(`Missing required values for formula: ${name}`);
        if (!Number.isFinite(values[name])) throw new Error(`Invalid formula value: ${name}`);
        return values[name];
    }
    if (node.type === "UnaryExpression" && ["+", "-", "!"].includes(node.operator)) {
        const value = evaluate(node.argument, values, validateOnly);
        if (node.operator === "+") return +value;
        if (node.operator === "-") return -value;
        return !value;
    }
    if (node.type === "BinaryExpression" && Object.hasOwn(binary, node.operator)) {
        const left = evaluate(node.left, values, validateOnly);
        if (!validateOnly && node.operator === "&&" && !left) return left;
        if (!validateOnly && node.operator === "||" && left) return left;
        return binary[node.operator](left, evaluate(node.right, values, validateOnly));
    }
    throw new Error("Unsupported expression");
}

function evaluateExpression(source, values, validateOnly = false) {
    if (typeof source !== "string" || !source.trim() || source.length > 512 || /\+\+|--/.test(source)) {
        throw new Error("Invalid expression");
    }
    return evaluate(parse(source), values, validateOnly);
}

module.exports = { evaluateExpression };
