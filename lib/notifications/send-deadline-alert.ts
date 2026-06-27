import { Resend } from "resend";
import { countdownLabel, formatDate, passTypeLabel, type PassRow } from "@/lib/types";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export function buildDeadlineEmailHtml(
  pass: PassRow,
  daysUntil: number,
  daysBefore: number
): string {
  const label = passTypeLabel(pass.pass_type);
  const who =
    pass.relationship && pass.relationship !== "self"
      ? `${pass.pass_holder_name}'s ${label}`
      : `your ${label}`;
  const urgent = daysUntil <= 30;
  const accent = urgent ? "#DC2626" : "#D97706";

  return `
  <div style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; max-width: 520px; margin: 0 auto; color: #0F172A;">
    <div style="border: 1px solid #E2E8F0; border-radius: 14px; overflow: hidden;">
      <div style="background: ${accent}; color: #fff; padding: 18px 24px;">
        <div style="font-size: 13px; opacity: 0.9; letter-spacing: 0.04em; text-transform: uppercase;">VisaWatch reminder</div>
        <div style="font-size: 20px; font-weight: 600; margin-top: 4px;">${who} expires in ${daysUntil} ${daysUntil === 1 ? "day" : "days"}</div>
      </div>
      <div style="padding: 24px;">
        <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6;">
          This is your ${daysBefore}-day heads up. The ${label} for
          <strong>${pass.pass_holder_name}</strong> expires on
          <strong>${formatDate(pass.expiry_date)}</strong>.
        </p>
        <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.6; color: #475569;">
          If a renewal applies, it is worth starting it now so there is buffer
          for processing. Check what documents you need before you begin.
        </p>
        <a href="${APP_URL}/dashboard"
           style="display: inline-block; background: #1D4ED8; color: #fff; text-decoration: none; padding: 11px 18px; border-radius: 9px; font-size: 14px; font-weight: 600;">
          Open VisaWatch
        </a>
        <p style="margin: 22px 0 0; font-size: 12px; line-height: 1.6; color: #94a3b8;">
          VisaWatch is a personal reminder tool. It is not a licensed immigration
          advisory service. Always verify current requirements on mom.gov.sg or
          ica.gov.sg.
        </p>
      </div>
    </div>
  </div>`;
}

// Sends one deadline email. Returns true on success. Throws if Resend is not
// configured, so the cron can record that and move on.
export async function sendDeadlineEmail(params: {
  to: string;
  pass: PassRow;
  daysUntil: number;
  daysBefore: number;
}): Promise<void> {
  if (!resend) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  const { to, pass, daysUntil, daysBefore } = params;
  await resend.emails.send({
    from: "VisaWatch <alerts@visawatch.sg>",
    to,
    subject: `${daysUntil <= 30 ? "Heads up: " : ""}Your ${passTypeLabel(
      pass.pass_type
    )} ${countdownLabel(pass.expiry_date).toLowerCase()}`,
    html: buildDeadlineEmailHtml(pass, daysUntil, daysBefore),
  });
}
