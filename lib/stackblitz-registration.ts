import { request } from "undici";
import UserAgent from "user-agents";
import { gunzipSync, inflateSync } from "zlib";
import * as crypto from "node:crypto";
import { faker } from "@faker-js/faker";
import { Solver } from '@2captcha/captcha-solver';
import { getMessagesForAddress, getMessageById } from "@/app/actions/tempmail";

const DOMAIN = process.env.TEMP_MAIL_DOMAINS?.split(',')[0] || "eliteskay.dev";

const solver = new Solver(process.env.STACKBLITZ_CAPTCHA_KEY || "");
const SITE_KEY = process.env.STACKBLITZ_CAPTCHA_SITEKEY || "0x4AAAAAABt_LacRZZp7J2A6";

export interface Credentials {
  username: string;
  email: string;
  password: string;
  fingerprint: string;
}

export interface RegistrationResult {
  username: string;
  email: string;
  password: string;
  fingerprint: string;
  csrfToken?: string;
  cookies?: string[];
  confirmationUrl?: string;
  isConfirmed: boolean;
  error?: string;
}

export interface Logger {
  groupStart?: (msg: string) => void;
  step?: (msg: string) => void;
  success?: (msg: string) => void;
  error?: (msg: string) => void;
  groupEnd?: () => void;
}

function generateCredentials(): Credentials {
  const word = faker.word.sample().toLowerCase();
  const num = faker.number.int({ min: 10, max: 999 });
  const username = `${word}${num}`;

  return {
    username,
    email: `${username}@${DOMAIN}`,
    password: username + "!Q",
    fingerprint: crypto.randomBytes(16).toString("hex"),
  };
}

export function formatCookiesForHeader(cookieArray: string[]): string {
  return cookieArray.map((cookie) => cookie.split(";")[0].trim()).join("; ");
}

function parseCookies(setCookieHeader: string | string[] | undefined): string[] {
  if (!setCookieHeader) return [];
  if (Array.isArray(setCookieHeader)) return setCookieHeader;
  return [setCookieHeader];
}

function decompressBody(bodyBuffer: Buffer, encoding?: string) {
  if (!encoding) return bodyBuffer;
  encoding = encoding.toLowerCase();
  if (encoding === "gzip") {
    return gunzipSync(bodyBuffer);
  }
  if (encoding === "deflate") {
    return inflateSync(bodyBuffer);
  }
  return bodyBuffer;
}

interface HttpRequestOptions {
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: any;
  responseType?: "json" | "text";
}

interface HttpResponse {
  body: any;
  headers: Record<string, string | string[]>;
  cookies: string[];
  status: number;
}

async function httpRequest(options: HttpRequestOptions): Promise<HttpResponse> {
  const { method, url, headers = {}, body, responseType = "json" } = options;

  const ua = headers["user-agent"] || new UserAgent().toString();

  const defaultHeaders: Record<string, string> = {
    "User-Agent": ua,
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate",
    Connection: "keep-alive",
    ...headers,
  };

  let requestBody: any;
  if (body !== undefined) {
    if (typeof body === "object" && !(body instanceof Uint8Array)) {
      requestBody = JSON.stringify(body);
      if (!defaultHeaders["content-type"]) {
        defaultHeaders["content-type"] = "application/json";
      }
    } else {
      requestBody = body;
    }
  }

  const res = await request(url, {
    method,
    headers: defaultHeaders,
    body: requestBody,
  });

  const responseHeaders: Record<string, string | string[]> = {};
  for (const [key, value] of Object.entries(res.headers)) {
    if (value !== undefined) {
      responseHeaders[key.toLowerCase()] = value;
    }
  }

  const rawSetCookie = responseHeaders["set-cookie"];
  const cookies = parseCookies(rawSetCookie as string | string[] | undefined);

  const buffer = await res.body.arrayBuffer();
  const rawBuffer = Buffer.from(buffer);
  const encoding = responseHeaders["content-encoding"];
  const bodyBuffer = decompressBody(rawBuffer, typeof encoding === 'string' ? encoding : undefined);

  let responseBodyText = bodyBuffer.toString("utf-8");
  let responseBody: any;
  if (responseType === "json") {
    try {
      responseBody = JSON.parse(responseBodyText);
    } catch {
      responseBody = responseBodyText;
    }
  } else {
    responseBody = responseBodyText;
  }

  return {
    body: responseBody,
    headers: responseHeaders,
    cookies,
    status: res.statusCode,
  };
}

async function getIdentity(): Promise<HttpResponse> {
  return await httpRequest({
    url: "https://stackblitz.com/api/identify",
    method: "GET",
  });
}

async function getPreRegister(identityCookies: string[]): Promise<HttpResponse> {
  return await httpRequest({
    url: "https://stackblitz.com/register",
    method: "GET",
    headers: { cookie: formatCookiesForHeader(identityCookies) },
  });
}

export function extractCsrfToken(cookies: string[]): string | null {
  const csrfCookie = cookies.find((c) => c.startsWith("CSRF-TOKEN="));
  return csrfCookie ? csrfCookie.split(";")[0].split("=")[1] : null;
}

async function registerUser({
  credentials,
  csrfToken,
  cookies,
  logger,
}: {
  credentials: Credentials;
  csrfToken: string;
  cookies: string[];
  logger?: Logger;
}): Promise<HttpResponse> {
  try {
    logger?.step?.("🤖 Solving captcha...");
    const captcha = await solver.cloudflareTurnstile({
      pageurl: "stackblitz.com/register",
      sitekey: SITE_KEY,
    });
    logger?.step?.("✅ Captcha solved");

    const userAgent = new UserAgent().toString();

    const response = await httpRequest({
      url: "https://stackblitz.com/api/users/registrations",
      method: "POST",
      headers: {
        "User-Agent": userAgent,
        "x-csrf-token": csrfToken,
        cookie: formatCookiesForHeader(cookies),
      },
      body: {
        fingerprint: credentials.fingerprint,
        captcha_verification_token: captcha.data,
        user: {
          email: credentials.email,
          username: credentials.username,
          password: credentials.password,
          password_confirmation: credentials.password,
        },
      },
    });

    if (response.body && response.body.errors) {
      const errorMessages = Object.values(response.body.errors).flat();
      throw new Error(`Registration failed: ${errorMessages.join(", ")}`);
    }

    if (response.status >= 400) {
      throw new Error(`Registration failed with status ${response.status}`);
    }

    return response;
  } catch (error: any) {
    throw new Error(`Registration error: ${error.message}`);
  }
}

async function waitForConfirmationUrl(email: string, maxAttempts = 30): Promise<string> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const mailListResult = await getMessagesForAddress(email);

      if (mailListResult.success && mailListResult.messages) {
        const confirmMail = mailListResult.messages.find(
          (x: any) => x.subject === "Confirmation instructions"
        );

        if (confirmMail) {
          const mailContentResult = await getMessageById(confirmMail.id, email);

          if (mailContentResult.success && mailContentResult.message) {
            const content = mailContentResult.message.content || '';
            const match = content.match(
              /\[(https:\/\/stackblitz\.com\/users\/confirmation\?confirmation_token=[^\]]+)\]/
            );

            if (match) {
              return match[1];
            }
          }
        }
      }

      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    } catch (error: any) {
      console.error(`Attempt ${attempt} failed:`, error.message);
      if (attempt === maxAttempts) {
        throw new Error(
          `Failed to get confirmation email after ${maxAttempts} attempts`
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  throw new Error("Confirmation email not received within timeout");
}

async function confirmAccount(url: string, csrfToken: string, cookies: string[]): Promise<HttpResponse> {
  return await httpRequest({
    url,
    method: "GET",
    headers: {
      "x-csrf-token": csrfToken,
      cookie: formatCookiesForHeader(cookies),
    },
  });
}

function deduplicateCookies(cookies: string[]): string[] {
  const latest: Record<string, string> = {};
  for (const cookie of cookies) {
    const key = cookie.split("=")[0].trim();
    latest[key] = cookie;
  }
  return Object.values(latest);
}

export async function registerAccount(
  log: Logger = console,
  autoConfirm = true
): Promise<RegistrationResult> {
  try {
    log.groupStart?.("👤 Registering StackBlitz Account");

    const credentials = generateCredentials();
    log.step?.("🔐 Generated credentials");

    log.step?.("🌐 Getting identity...");
    const identity = await getIdentity();

    log.step?.("📄 Getting registration page...");
    const preRegister = await getPreRegister(identity.cookies);
    const csrfToken = extractCsrfToken(preRegister.cookies);

    if (!csrfToken) {
      throw new Error("Failed to get CSRF token");
    }

    log.step?.("✍️ Registering user...");
    const register = await registerUser({
      credentials,
      csrfToken,
      cookies: [...identity.cookies, ...preRegister.cookies],
      logger: log,
    });

    if (autoConfirm) {
      log.step?.("📬 Waiting for confirmation email...");
      const confirmUrl = await waitForConfirmationUrl(credentials.email);

      log.step?.("✅ Confirming account...");
      const confirm = await confirmAccount(confirmUrl, csrfToken, [
        ...identity.cookies,
        ...preRegister.cookies,
        ...register.cookies,
      ]);

      const successCookie = confirm.cookies.find((c) =>
        c.startsWith("astro_flash_message=")
      );
      const successMsg = successCookie
        ? decodeURIComponent(successCookie.split("=")[1]).replaceAll("+", " ")
        : "Account confirmed successfully!";

      log.success?.(`🎉 Account created: ${successMsg}`);
      log.groupEnd?.();

      return {
        ...credentials,
        csrfToken,
        cookies: deduplicateCookies([
          ...identity.cookies,
          ...preRegister.cookies,
          ...register.cookies,
        ]),
        isConfirmed: true,
      };
    } else {
      log.step?.("📬 Getting confirmation link...");
      const confirmUrl = await waitForConfirmationUrl(credentials.email);

      log.success?.("📧 Confirmation link ready");
      log.groupEnd?.();

      return {
        ...credentials,
        confirmationUrl: confirmUrl,
        isConfirmed: false,
      };
    }
  } catch (error: any) {
    log.error?.(`❌ Registration failed: ${error.message}`);
    log.groupEnd?.();
    return {
      username: "",
      email: "",
      password: "",
      fingerprint: "",
      isConfirmed: false,
      error: error.message,
    };
  }
}
