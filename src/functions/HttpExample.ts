import {
  app,
  HttpRequest,
  HttpResponseInit,
  InvocationContext,
} from "@azure/functions";

function toTitleCase(str: string): string {
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase()
  );
}

export async function HttpExample(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  context.log(`Http function processed request for url "${request.url}"`);

  // Try to get from query string
  const query = request.query;
  let name = query.get("name");
  let email = query.get("email");
  let age = query.get("age");

  // If any missing, try to get from JSON body
  let body: any = {};
  if (!name || !email || !age) {
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    name = name || body.name;
    email = email || body.email;
    age = age || body.age;
  }

  // Apply defaults
  name = name ? toTitleCase(String(name)) : "World";
  email = email ? String(email).toLowerCase() : "unknown@example.com";
  let ageValue: number | string = parseInt(age, 10);
  if (isNaN(ageValue)) {
    ageValue = "not provided";
  }

  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      age: ageValue,
    }),
  };
}

app.http("HttpExample", {
  methods: ["GET", "POST"],
  authLevel: "function",
  handler: HttpExample,
});
