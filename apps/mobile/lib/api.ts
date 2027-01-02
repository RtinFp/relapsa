const API_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://127.0.0.1:8000/api/v1";

export type TokenPair = { access: string; refresh: string };

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
};

const FIELD_LABELS: Record<string, string> = {
  email: "ایمیل",
  password: "رمز عبور",
  gender: "جنسیت",
  age: "سن",
  height_cm: "قد",
  weight_kg: "وزن",
  ideal_weight_kg: "وزن ایده‌آل",
  type: "نوع هدف",
  target_value: "مقدار هدف",
  deadline: "تاریخ هدف",
  meal_type: "وعده",
  food_items: "مواد غذایی",
  activity_type: "نوع فعالیت",
  duration_min: "مدت زمان",
  calories_burned: "کالری مصرفی",
  name: "نام غذا",
  calories: "کالری",
  portion: "سهم",
  note: "توضیح",
};

type SessionHandlers = {
  getRefresh: () => Promise<string | null>;
  onRefreshed: (access: string) => Promise<void>;
  onExpired: () => Promise<void>;
};

let session: SessionHandlers | null = null;
let renewed: { from: string; to: string } | null = null;
let pendingRefresh: Promise<string | null> | null = null;

export function setSessionHandlers(handlers: SessionHandlers | null) {
  session = handlers;
  renewed = null;
}

function translateCommonMessage(msg: string): string {
  const lower = msg.toLowerCase();
  if (
    lower.includes("no active account") ||
    lower.includes("unable to log in") ||
    lower.includes("invalid credentials")
  ) {
    return "ایمیل یا رمز عبور اشتباه است.";
  }
  if (lower.includes("already exists")) {
    return "این ایمیل قبلاً ثبت شده است.";
  }
  if (lower.includes("enter a valid email")) {
    return "لطفاً یک ایمیل معتبر وارد کنید.";
  }
  if (lower.includes("at least 8 characters")) {
    return "رمز عبور باید حداقل ۸ کاراکتر باشد.";
  }
  if (lower.includes("token") && lower.includes("not valid")) {
    return "نشست شما منقضی شده؛ لطفاً دوباره وارد شوید.";
  }
  const min = /greater than or equal to ([\d.]+)/.exec(lower);
  if (min) return `مقدار باید حداقل ${min[1].replace(/\.$/, "")} باشد.`;
  const max = /less than or equal to ([\d.]+)/.exec(lower);
  if (max) return `مقدار باید حداکثر ${max[1].replace(/\.$/, "")} باشد.`;
  if (lower.includes("must be greater than 0")) {
    return "مقدار باید بیشتر از صفر باشد.";
  }
  return msg;
}

function formatApiError(data: unknown, fallback: string): string {
  if (!data) return fallback;
  if (typeof data === "string") return translateCommonMessage(data);
  if (Array.isArray(data)) {
    return data
      .map((item) => formatApiError(item, ""))
      .filter(Boolean)
      .join(" ");
  }
  if (typeof data === "object") {
    const record = data as Record<string, unknown>;
    if (typeof record.detail === "string") {
      return translateCommonMessage(record.detail);
    }
    const parts: string[] = [];
    for (const [key, val] of Object.entries(record)) {
      const msg = formatApiError(val, "");
      if (!msg) continue;
      if (key === "non_field_errors") {
        parts.push(msg);
      } else {
        const label = FIELD_LABELS[key] ?? key.replace(/_/g, " ");
        parts.push(`${label}: ${msg}`);
      }
    }
    if (parts.length > 0) return parts.join("\n");
  }
  return fallback;
}

async function send(
  path: string,
  { method = "GET", body, token }: RequestOptions,
): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("اتصال به سرور ریلپسا برقرار نشد. از روشن بودن API مطمئن شوید.");
  }
}

async function refreshAccess(
  handlers: SessionHandlers,
  stale: string,
): Promise<string | null> {
  const refresh = await handlers.getRefresh();
  if (refresh) {
    const res = await send("/auth/refresh/", {
      method: "POST",
      body: { refresh },
    });
    if (res.ok) {
      const { access } = (await res.json()) as { access: string };
      renewed = { from: stale, to: access };
      await handlers.onRefreshed(access);
      return access;
    }
    if (res.status >= 500) {
      throw new Error("خطای سرور رخ داد. کمی بعد دوباره تلاش کنید.");
    }
  }
  renewed = null;
  await handlers.onExpired();
  return null;
}

export async function api<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const given = options.token;
  // Only reuse a renewed token for the session it came from.
  const token = given && renewed?.from === given ? renewed.to : given;
  let res = await send(path, { ...options, token });

  if (res.status === 401 && given && session) {
    // Parallel requests share a single refresh call.
    pendingRefresh ??= refreshAccess(session, given).finally(() => {
      pendingRefresh = null;
    });
    const fresh = await pendingRefresh;
    if (fresh) res = await send(path, { ...options, token: fresh });
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status >= 500) {
      throw new Error("خطای سرور رخ داد. کمی بعد دوباره تلاش کنید.");
    }
    throw new Error(formatApiError(data, "درخواست ناموفق بود."));
  }

  return data as T;
}

export function getApiBaseUrl() {
  return API_URL;
}
