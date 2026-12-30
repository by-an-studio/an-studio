import { Resend } from "resend";
import { NextResponse } from "next/server";
import { getClientIp } from "../_utils/clientIp";
import { verifyTurnstileToken } from "../_utils/turnstile";

const resend = new Resend(process.env.RESEND_API_KEY);

// Formato básico de email (algo@dominio.ext). Resend rechaza el envío si el
// reply_to no es un email válido.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const data = await request.json();

    // Honeypot: si un bot rellena este campo oculto, respondemos "ok" sin enviar nada.
    if (data.company) {
      return NextResponse.json({ ok: true });
    }

    const ip = getClientIp(request);

    const validCaptcha = await verifyTurnstileToken(data.turnstileToken, ip);
    if (!validCaptcha) {
      return NextResponse.json({ error: "Failed captcha verification" }, { status: 400 });
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      country,
      companyName,
      projectBrief,
      projectType,
      projectTypeLabel,
      jobPosition,
      website,
      website2,
      budget,
      budgetReady,
      budgetReadyLabel,
      commit,
      commitLabel,
    } = data;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !phone ||
      !country ||
      !companyName ||
      !projectBrief ||
      !projectType ||
      !jobPosition ||
      !budget ||
      !budgetReady ||
      commit !== "yes"
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // Resend no lanza una excepción si falla: devuelve { error }. Hay que
    // comprobarlo para no responder "ok" cuando el email no ha salido.
    const { error: sendError } = await resend.emails.send({
      from: "An Studio Applications <no-reply@byanstudio.com>",
      to: "an@byanstudio.com",
      replyTo: email.trim(),
      subject: `New Client Application — ${companyName}`,
      text: `First name: ${firstName}
Last name: ${lastName}
Email: ${email}
Phone: ${phone}
Country: ${country}
Company name: ${companyName}
Project brief: ${projectBrief}
Project type: ${projectTypeLabel || projectType}
Job position: ${jobPosition}
Website: ${website || "-"}
Brand stage: ${website2 || "-"}
Budget: ${budget}
Investment range confirmation: ${budgetReadyLabel || budgetReady}
Commit: ${commitLabel || commit}`,
    });
    if (sendError) {
      console.error("Resend error:", sendError);
      return NextResponse.json({ error: "Failed to send" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }
}
