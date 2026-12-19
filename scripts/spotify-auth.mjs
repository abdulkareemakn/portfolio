import { createServer } from "node:http";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

const redirectUri = "http://127.0.0.1:8888/callback";
const scopes = [
  "user-read-currently-playing",
  "user-read-recently-played",
].join(" ");
const readline = createInterface({ input: stdin, output: stdout });

async function readSecret() {
  readline.close();
  if (!stdin.isTTY) throw new Error("Run this command in an interactive terminal.");
  stdout.write("Spotify Client Secret (input hidden): ");
  stdin.setRawMode(true);
  stdin.resume();
  return new Promise((resolve, reject) => {
    let value = "";
    const onData = (chunk) => {
      for (const character of chunk.toString()) {
        if (character === "\u0003") {
          stdin.setRawMode(false);
          stdin.off("data", onData);
          reject(new Error("Cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          stdin.setRawMode(false);
          stdin.off("data", onData);
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
        } else {
          value += character;
        }
      }
    };
    stdin.on("data", onData);
  });
}

try {
  const clientId = (await readline.question("Spotify Client ID: ")).trim();
  const clientSecret = (await readSecret()).trim();
  if (!clientId || !clientSecret) throw new Error("Client ID and secret are required.");

  const state = randomBytes(24).toString("hex");
  const authorizationUrl = new URL("https://accounts.spotify.com/authorize");
  authorizationUrl.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: scopes,
    state,
  }).toString();

  const server = createServer(async (request, response) => {
    const callback = new URL(request.url ?? "/", redirectUri);
    if (callback.pathname !== "/callback") {
      response.writeHead(404).end("Not found");
      return;
    }

    const returnedState = callback.searchParams.get("state") ?? "";
    const validState =
      returnedState.length === state.length &&
      timingSafeEqual(Buffer.from(returnedState), Buffer.from(state));
    if (!validState) {
      response.writeHead(400).end("OAuth state did not match. You can close this tab.");
      return;
    }

    const code = callback.searchParams.get("code");
    if (!code) {
      response
        .writeHead(400, { "content-type": "text/plain; charset=utf-8" })
        .end(`Spotify authorization failed: ${callback.searchParams.get("error") ?? "no code returned"}. You can close this tab.`);
      server.close();
      return;
    }

    try {
      const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
          authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
          "content-type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri,
        }),
      });
      const token = await tokenResponse.json();
      if (!tokenResponse.ok) {
        throw new Error(token.error_description ?? token.error ?? "Token exchange failed");
      }

      response
        .writeHead(200, { "content-type": "text/plain; charset=utf-8" })
        .end("Spotify connected. Return to the terminal to see the refresh token. You can close this tab.");
      stdout.write(`\nSPOTIFY_REFRESH_TOKEN=${token.refresh_token}\n`);
      stdout.write("Save this as a secret on your Cloudflare Worker.\n");
      server.close();
    } catch (error) {
      response
        .writeHead(502, { "content-type": "text/plain; charset=utf-8" })
        .end("Could not exchange the Spotify authorization code. Check the terminal output.");
      console.error(error instanceof Error ? error.message : error);
      server.close();
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(8888, "127.0.0.1", resolve);
  });

  stdout.write(`\nRegister this exact Spotify Redirect URI (no trailing slash):\n${redirectUri}\n\n`);
  stdout.write("Open this URL and approve access:\n");
  stdout.write(`${authorizationUrl}\n\n`);
  stdout.write("Waiting for Spotify callback…\n");
  await new Promise((resolve) => server.once("close", resolve));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  readline.close();
}
