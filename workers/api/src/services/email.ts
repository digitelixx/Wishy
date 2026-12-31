import type { Env } from '../config/env';

export interface SendOtpEmailParams {
  to: string;
  username: string;
  otp: string;
}

export async function sendOtpEmail(
  env: Env,
  params: SendOtpEmailParams
): Promise<{ sent: boolean; provider: string }> {
  const from = env.EMAIL_FROM || 'Wishy Greetings <admin@digitelixx.com>';
  const subject = `${params.otp} is your Wishy Greetings password reset code`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
      <h2 style="color: #111827; margin-top: 0;">Password Reset Code</h2>
      <p style="color: #4b5563; font-size: 15px;">Hi ${params.username},</p>
      <p style="color: #4b5563; font-size: 15px;">Use the following 6-digit verification code to reset your Wishy Greetings password. This code expires in <strong>10 minutes</strong>.</p>
      <div style="background: #f3f4f6; border-radius: 8px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #111827;">${params.otp}</span>
      </div>
      <p style="color: #6b7280; font-size: 13px;">If you did not request this, you can safely ignore this email.</p>
    </div>
  `;

  if (env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Resend error (${res.status}): ${errText || res.statusText}`);
    }

    return { sent: true, provider: 'resend' };
  }

  console.log(`\n[DEV EMAIL] To: ${params.to} | OTP: ${params.otp}\n`);
  return { sent: true, provider: 'console' };
}
