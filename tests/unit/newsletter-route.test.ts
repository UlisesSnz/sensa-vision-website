import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchMock = vi.fn<typeof fetch>();
const signup = JSON.stringify({ email: "reader@example.com" });

async function postNewsletter(body = signup) {
  const { POST } = await import("@/app/api/newsletter/route");
  return POST(
    new Request("https://sensa.example/api/newsletter", {
      method: "POST",
      body,
    }),
  );
}

function createdContact() {
  return Response.json({ object: "contact", id: "test-contact" }, { status: 201 });
}

function expectContactRequest(segmentId: string) {
  expect(fetchMock).toHaveBeenCalledOnce();
  const [url, request] = fetchMock.mock.calls[0];
  expect(String(url)).toBe("https://api.resend.com/contacts");
  expect(request?.method).toBe("POST");
  expect(JSON.parse(String(request?.body))).toEqual({
    email: "reader@example.com",
    segments: [{ id: segmentId }],
  });
}

describe("newsletter route", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("RESEND_API_KEY", "test-api-key");
    vi.stubEnv("RESEND_SEGMENT_ID", undefined);
    vi.stubEnv("RESEND_AUDIENCE_ID", "existing-segment");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("loads without Resend credentials until a signup is submitted", async () => {
    vi.stubEnv("RESEND_API_KEY", undefined);

    await expect(import("@/app/api/newsletter/route")).resolves.toHaveProperty("POST");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uses the configured segment and waits for Resend to create the contact", async () => {
    vi.stubEnv("RESEND_SEGMENT_ID", "newsletter-segment");
    let finishRequest: ((response: Response) => void) | undefined;
    fetchMock.mockImplementationOnce(
      () => new Promise((resolve) => { finishRequest = resolve; }),
    );

    const pending = postNewsletter();
    const settled = vi.fn();
    void pending.then(settled);
    await vi.waitFor(() => expectContactRequest("newsletter-segment"));
    expect(settled).not.toHaveBeenCalled();

    finishRequest?.(createdContact());
    const response = await pending;

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ success: true });
  });

  it("uses the existing audience ID as a segment for older deployments", async () => {
    fetchMock.mockResolvedValueOnce(createdContact());

    const response = await postNewsletter();

    expectContactRequest("existing-segment");
    expect(response.status).toBe(200);
  });

  it.each(["{", JSON.stringify({ email: "invalid" })])(
    "rejects invalid input (%s) without contacting Resend",
    async (body) => {
      const response = await postNewsletter(body);

      expect(response.status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("rejects a signup without a configured segment", async () => {
    vi.stubEnv("RESEND_AUDIENCE_ID", undefined);

    const response = await postNewsletter();

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns an error when Resend rejects the contact in an API response", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        { name: "restricted_api_key", message: "The API key cannot create contacts." },
        { status: 403 },
      ),
    );

    const response = await postNewsletter();

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "Error subscribing to updates" });
  });
});
