import handler from "../api/chat.js";

function fakeResponse() {
  const result = { status: 200, body: null, headers: {} };
  const res = {
    status(code) {
      result.status = code;
      return res;
    },
    json(body) {
      result.body = body;
      return res;
    },
    setHeader(name, value) {
      result.headers[name] = value;
      return res;
    },
  };
  return { res, result };
}

async function call(method, body) {
  const { res, result } = fakeResponse();
  await handler({ method, body }, res);
  return result;
}

const question = [{ role: "user", content: "What is the memory of the Jetson Nano?" }];
const checks = [];
const expect = (name, condition) => checks.push([name, Boolean(condition)]);

delete process.env.DEMO_ACCESS_CODE;
expect("no access code configured gives 503", (await call("POST", { accessCode: "", ping: true })).status === 503);

process.env.DEMO_ACCESS_CODE = "test-code";
process.env.GEMINI_API_KEY = "dummy-key";

expect("GET is rejected with 405", (await call("GET")).status === 405);
expect("wrong access code gives 401", (await call("POST", { accessCode: "nope", messages: question })).status === 401);
expect("ping with right code gives demo mode", (await call("POST", { accessCode: "test-code", ping: true })).body?.mode === "demo");
expect("empty question gives 400", (await call("POST", { accessCode: "test-code", messages: [] })).status === 400);
expect("too-long question gives 400", (await call("POST", { accessCode: "test-code", messages: [{ role: "user", content: "x".repeat(1501) }] })).status === 400);
expect("last message must be the user's", (await call("POST", { accessCode: "test-code", messages: [{ role: "assistant", content: "hi" }] })).status === 400);
const demo = await call("POST", { accessCode: "test-code", messages: question });
expect("dummy key answers in demo mode", demo.status === 200 && demo.body?.mode === "demo" && demo.body?.answer);

for (const [name, passed] of checks) console.log(`${passed ? "PASS" : "FAIL"}  ${name}`);
const failed = checks.filter(([, passed]) => !passed).length;
console.log(failed ? `${failed} check(s) failed` : "All API checks passed");
process.exitCode = failed ? 1 : 0;
