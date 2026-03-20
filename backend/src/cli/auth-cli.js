import { env } from "../config/env.js";

const normalizeBaseUrl = (value) => {
  if (!value || typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/\/+$/, "");
};

const backendBaseUrl =
  normalizeBaseUrl(process.env.API_BASE_URL) ||
  `${env.appProtocol}://${env.appHost}:${env.port}`;

const args = process.argv.slice(2);
const command = args[0];

const getArg = (name) => {
  const prefix = `--${name}=`;
  const byEquals = args.find((arg) => arg.startsWith(prefix));
  if (byEquals) {
    return byEquals.slice(prefix.length);
  }

  const index = args.indexOf(`--${name}`);
  if (index >= 0 && args[index + 1]) {
    return args[index + 1];
  }

  return "";
};

const printUsage = () => {
  console.log("Uso:");
  console.log(
    "  npm run cli:auth -- login --email usuario@gmail.com --password TuClave123!"
  );
  console.log(
    "  npm run cli:auth -- register --firstName Juan --lastName Perez --email usuario@gmail.com --password TuClave123!"
  );
  console.log("  npm run cli:auth -- forgot --email usuario@gmail.com");
  console.log(
    "  npm run cli:auth -- reset --token <token> --password Nueva123! --confirmPassword Nueva123!"
  );
  console.log("  npm run cli:auth -- validate-token --token <token>");
  console.log("\nOpcional:");
  console.log(
    "  API_BASE_URL=http://100.70.206.38:4000 npm run cli:auth -- login --email ... --password ..."
  );
};

const requestJson = async (path, options = {}) => {
  const url = `${backendBaseUrl}${path}`;
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = { ok: false, errors: ["Respuesta no JSON del servidor."] };
  }

  if (!response.ok || payload?.ok === false) {
    const details = payload?.errors?.join(" ") || payload?.message || `HTTP ${response.status}`;
    throw new Error(details);
  }

  return payload;
};

const commands = {
  login: async () => {
    const email = getArg("email");
    const password = getArg("password");

    if (!email || !password) {
      throw new Error("Faltan --email o --password.");
    }

    return requestJson("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },

  register: async () => {
    const firstName = getArg("firstName");
    const lastName = getArg("lastName");
    const email = getArg("email");
    const password = getArg("password");

    if (!firstName || !lastName || !email || !password) {
      throw new Error("Faltan --firstName, --lastName, --email o --password.");
    }

    return requestJson("/auth/register", {
      method: "POST",
      body: JSON.stringify({ firstName, lastName, email, password })
    });
  },

  forgot: async () => {
    const email = getArg("email");

    if (!email) {
      throw new Error("Falta --email.");
    }

    return requestJson("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email })
    });
  },

  "validate-token": async () => {
    const token = getArg("token");

    if (!token) {
      throw new Error("Falta --token.");
    }

    return requestJson(`/auth/validate-reset-token?token=${encodeURIComponent(token)}`);
  },

  reset: async () => {
    const token = getArg("token");
    const password = getArg("password");
    const confirmPassword = getArg("confirmPassword");

    if (!token || !password || !confirmPassword) {
      throw new Error("Faltan --token, --password o --confirmPassword.");
    }

    return requestJson("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password, confirmPassword })
    });
  }
};

const run = async () => {
  if (!command || !commands[command]) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  try {
    console.log(`Base URL: ${backendBaseUrl}`);
    const result = await commands[command]();
    console.log("Operacion exitosa:");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Error:", error.message || error);
    process.exitCode = 1;
  }
};

run();
