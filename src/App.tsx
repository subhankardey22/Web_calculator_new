import { useState } from "react";

export default function App() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");

  const handleClick = (value: string) => {
    if (value === "C") {
      setInput("");
      setResult("");
    } else if (value === "=") {
      try {
        // Evaluate expression with a small safe evaluator (no eval)
        const expr = input.replace(/×/g, "*").replace(/÷/g, "/");
        const evalResult = evaluateExpression(expr);
        setResult(evalResult.toString());
      } catch {
        setResult("Error");
      }
    } else {
      setInput(input + value);
    }
  };

  // Simple expression evaluator using shunting-yard + RPN evaluation.
  // Supports + - * /, parentheses and decimal numbers. Does not use eval or Function.
  function evaluateExpression(expression: string): number {
    if (!expression || !expression.trim()) throw new Error('Empty expression');

    // Normalize unary minus: add 0 in front of leading '-' and '(-'
    let expr = expression.replace(/\s+/g, '');
    if (expr[0] === '-') expr = '0' + expr;
  expr = expr.replace(/\(-/g, '(0-');

    // Tokenize numbers, operators, parentheses
  const tokens = expr.match(/\d+(?:\.\d+)?|[()+*/-]/g);
    if (!tokens) throw new Error('Invalid expression');

    const outputQueue: string[] = [];
    const opStack: string[] = [];

    const precedence: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 };

    for (const token of tokens) {
      if (/^\d/.test(token)) {
        outputQueue.push(token);
      } else if ('+-*/'.includes(token)) {
        while (
          opStack.length &&
          '+-*/'.includes(opStack[opStack.length - 1]) &&
          precedence[opStack[opStack.length - 1]] >= precedence[token]
        ) {
          outputQueue.push(opStack.pop() as string);
        }
        opStack.push(token);
      } else if (token === '(') {
        opStack.push(token);
      } else if (token === ')') {
        while (opStack.length && opStack[opStack.length - 1] !== '(') {
          outputQueue.push(opStack.pop() as string);
        }
        if (!opStack.length) throw new Error('Mismatched parentheses');
        opStack.pop(); // remove '('
      } else {
        throw new Error('Unknown token: ' + token);
      }
    }

    while (opStack.length) {
      const op = opStack.pop() as string;
      if (op === '(' || op === ')') throw new Error('Mismatched parentheses');
      outputQueue.push(op);
    }

    // Evaluate RPN
    const evalStack: number[] = [];
    for (const tok of outputQueue) {
      if (/^\d/.test(tok)) {
        evalStack.push(parseFloat(tok));
      } else if ('+-*/'.includes(tok)) {
        const b = evalStack.pop();
        const a = evalStack.pop();
        if (a === undefined || b === undefined) throw new Error('Invalid expression');
        let res: number;
        switch (tok) {
          case '+':
            res = a + b;
            break;
          case '-':
            res = a - b;
            break;
          case '*':
            res = a * b;
            break;
          case '/':
            if (b === 0) throw new Error('Division by zero');
            res = a / b;
            break;
          default:
            throw new Error('Unknown operator: ' + tok);
        }
        evalStack.push(res);
      } else {
        throw new Error('Unknown RPN token: ' + tok);
      }
    }

    if (evalStack.length !== 1) throw new Error('Invalid expression result');
    return evalStack[0];
  }

  const buttons = [
    "C", "(", ")", "÷",
    "7", "8", "9", "×",
    "4", "5", "6", "-",
    "1", "2", "3", "+",
    "0", ".", "="
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 p-4">
      <div className="bg-gray-900 text-white rounded-2xl shadow-2xl p-6 w-full max-w-xs sm:max-w-sm md:max-w-md">
        <div className="mb-4">
          <div className="text-gray-400 text-right text-sm truncate">{input}</div>
          <div className="text-3xl text-right font-mono font-bold">{result || "0"}</div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {buttons.map((btn) => (
            <button
              key={btn}
              onClick={() => handleClick(btn)}
              className={`p-4 rounded-xl text-lg font-semibold transition-all ${
                btn === "="
                  ? "bg-blue-600 hover:bg-blue-700"
                  : btn === "C"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-gray-700 hover:bg-gray-600"
              }`}
            >
              {btn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
