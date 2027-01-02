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
};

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

export async function api<T>(
  path: string,
  { method = "GET", body, token }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("اتصال به سرور ریلپسا برقرار نشد. از روشن بودن API مطمئن شوید.");
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    throw new Error(formatApiError(data, "درخواست ناموفق بود."));
  }

  return data as T;
}

export function getApiBaseUrl() {
  return API_URL;
}
