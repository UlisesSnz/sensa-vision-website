import { Resend } from "resend";
import { z } from "zod";

const payloadSchema = z.object({ email: z.email() });

let resend: Resend | undefined;

function getResend() {
  resend ??= new Resend(process.env.RESEND_API_KEY);
  return resend;
}

function subscriptionError() {
  return Response.json(
    { error: "Error subscribing to updates" },
    { status: 400 },
  );
}

export const POST = async (request: Request) => {
  const parsed = payloadSchema.safeParse(await request.json().catch(() => null));
  const segmentId =
    process.env.RESEND_SEGMENT_ID?.trim() || process.env.RESEND_AUDIENCE_ID?.trim();

  if (!parsed.success || !segmentId) {
    return subscriptionError();
  }

  try {
    const { data, error } = await getResend().contacts.create({
      email: parsed.data.email,
      segments: [{ id: segmentId }],
    });

    return error || !data ? subscriptionError() : Response.json({ success: true });
  } catch {
    return subscriptionError();
  }
};
