import { afterEach, beforeEach, expect, jest, test } from "@jest/globals";

import { api, setSessionHandlers } from "../lib/api";

function reply(status: number, body: unknown) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return {
    status,
    ok: status < 400,
    text: async () => text,
    json: async () => JSON.parse(text),
  } as Response;
}

const fetchMock = jest.fn<typeof fetch>();
const handlers = {
  getRefresh: async () => "refresh-token",
  onRefreshed: jest.fn(async (_access: string) => {}),
  onExpired: jest.fn(async () => {}),
};

beforeEach(() => {
  jest.clearAllMocks();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  setSessionHandlers(handlers);
});

afterEach(() => setSessionHandlers(null));

test("refreshes an expired token and retries", async () => {
  fetchMock
    .mockResolvedValueOnce(reply(401, { detail: "expired" }))
    .mockResolvedValueOnce(reply(200, { access: "new-token" }))
    .mockResolvedValueOnce(reply(200, { id: 1 }));

  await expect(api("/profile/", { token: "old-token" })).resolves.toEqual({ id: 1 });
  expect(handlers.onRefreshed).toHaveBeenCalledWith("new-token");
  expect(fetchMock.mock.calls[2][1]?.headers).toMatchObject({
    Authorization: "Bearer new-token",
  });
});

test("a new login does not reuse the previous user's token", async () => {
  fetchMock
    .mockResolvedValueOnce(reply(401, {}))
    .mockResolvedValueOnce(reply(200, { access: "new-token" }))
    .mockResolvedValueOnce(reply(200, {}))
    .mockResolvedValueOnce(reply(200, {}));

  await api("/profile/", { token: "old-token" });
  await api("/profile/", { token: "other-user" });
  expect(fetchMock.mock.calls[3][1]?.headers).toMatchObject({
    Authorization: "Bearer other-user",
  });
});

test("parallel requests share one refresh", async () => {
  fetchMock.mockImplementation(async (url, init) => {
    if (String(url).endsWith("/auth/refresh/")) return reply(200, { access: "new-token" });
    const auth = (init?.headers as Record<string, string>).Authorization;
    return auth === "Bearer new-token" ? reply(200, []) : reply(401, {});
  });

  await Promise.all([
    api("/meals/", { token: "old-token" }),
    api("/goals/", { token: "old-token" }),
  ]);
  expect(handlers.onRefreshed).toHaveBeenCalledTimes(1);
});

test("signs out when refresh fails", async () => {
  fetchMock.mockImplementation(async () => reply(401, { detail: "Token is not valid" }));
  await expect(api("/profile/", { token: "old-token" })).rejects.toThrow("منقضی");
  expect(handlers.onExpired).toHaveBeenCalledTimes(1);
});

test("a failed login does not trigger refresh", async () => {
  fetchMock.mockResolvedValueOnce(reply(401, { detail: "No active account found" }));
  await expect(api("/auth/login/", { method: "POST", body: {} })).rejects.toThrow("اشتباه");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("hides raw HTML from server errors", async () => {
  fetchMock.mockResolvedValueOnce(reply(500, "<html>Traceback</html>"));
  await expect(api("/profile/")).rejects.toThrow("خطای سرور");
});
