import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchMock = vi.fn<typeof fetch>();

async function postEmailJs(fields: Record<string, unknown>) {
  const { POST } = await import("@/app/api/forms/emailjs/route");
  return POST(
    new Request("https://sensa.example/api/forms/emailjs", {
      method: "POST",
      body: JSON.stringify({
        templateKey: "contact",
        formName: " Contacto ",
        fields,
      }),
    }),
  );
}

describe("EmailJS form route", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("EMAILJS_SERVICE_ID", "test-service");
    vi.stubEnv("EMAILJS_PUBLIC_KEY", "test-key");
    vi.stubEnv("EMAILJS_TEMPLATE_CONTACT", "test-template");
    vi.stubEnv("EMAILJS_PRIVATE_KEY", undefined);
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("preserves dynamic string fields and defaults for omitted optional fields", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({}));

    const response = await postEmailJs({ name: " Ana ", message: " Hola " });

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, request] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.emailjs.com/api/v1.0/email/send");
    expect(JSON.parse(String(request?.body))).toMatchObject({
      template_id: "test-template",
      template_params: {
        name: "Ana",
        message: "Hola",
        form_name: "Contacto",
        page_path: "unknown",
        all_fields: "name: Ana\nmessage: Hola",
      },
    });
  });

  it("rejects a non-string field without calling EmailJS", async () => {
    const response = await postEmailJs({ message: ["Hola"] });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "Invalid form payload" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
