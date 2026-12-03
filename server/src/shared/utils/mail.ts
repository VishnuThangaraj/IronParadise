import net from "node:net";
import tls from "node:tls";

export interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string | undefined;
}

export interface EnquiryReceivedMailOptions {
  to: string;
  fullName: string;
  enquiryId: string;
  subject: string;
  message: string;
}

export interface EnquiryReplyMailOptions {
  to: string;
  fullName: string;
  enquiryId: string;
  replySubject: string;
  replyMessage: string;
  originalSubject?: string | undefined;
  originalMessage?: string | undefined;
}

export interface BroadcastMailOptions {
  to: string;
  fullName?: string | undefined;
  subject: string;
  htmlContent: string;
}

function extractEmailAddress(address: string): string {
  const match = address.match(/<([^>]+)>/);
  return (match?.[1] ?? address).trim();
}

function wrapBase64(input: string): string {
  const b64 = Buffer.from(input, "utf8").toString("base64");
  return b64.match(/.{1,76}/g)?.join("\r\n") ?? b64;
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|tr|br)\s*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Sends a raw SMTP email using Node.js built-in net/tls (with STARTTLS support).
 */
async function sendRawSmtpEmail({
  host,
  port,
  secure,
  user,
  pass,
  from,
  to,
  subject,
  text,
  html,
}: {
  host: string;
  port: number;
  secure: boolean;
  user?: string | undefined;
  pass?: string | undefined;
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string | undefined;
}): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const envelopeFrom = extractEmailAddress(from);
    const envelopeTo = extractEmailAddress(to);
    const useImplicitTls = secure || port === 465;

    let socket: net.Socket | tls.TLSSocket;
    let isTls = useImplicitTls;
    let state = 0;
    let buffer = "";
    let ehloCapabilities = "";
    let settled = false;

    const finishResolve = () => {
      if (settled) return;
      settled = true;
      resolve(true);
    };

    const finishReject = (err: Error) => {
      if (settled) return;
      settled = true;
      if (socket && !socket.destroyed) {
        socket.destroy();
      }
      reject(err);
    };

    const send = (cmd: string) => {
      socket.write(cmd + "\r\n");
    };

    const attachSocketHandlers = (activeSocket: net.Socket | tls.TLSSocket) => {
      activeSocket.setTimeout(15000, () => {
        finishReject(new Error("SMTP connection timed out"));
      });

      activeSocket.on("error", (err) => {
        finishReject(err instanceof Error ? err : new Error(String(err)));
      });

      activeSocket.on("data", (chunk) => {
        buffer += chunk.toString("utf8");
        const lines = buffer.split("\r\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line) continue;
          const code = parseInt(line.substring(0, 3), 10);
          if (state === 1) {
            ehloCapabilities += line + "\n";
          }
          if (line.charAt(3) === "-") continue; // multiline response continuation

          if (state === 0 && code === 220) {
            state = 1;
            ehloCapabilities = "";
            send("EHLO localhost");
          } else if (state === 1 && code === 250) {
            if (!isTls && /STARTTLS/i.test(ehloCapabilities)) {
              state = 10;
              send("STARTTLS");
            } else if (user && pass) {
              state = 2;
              send("AUTH LOGIN");
            } else {
              state = 5;
              send(`MAIL FROM:<${envelopeFrom}>`);
            }
          } else if (state === 10 && code === 220) {
            activeSocket.removeAllListeners("data");
            activeSocket.removeAllListeners("error");
            activeSocket.removeAllListeners("timeout");
            buffer = "";

            const tlsSocket = tls.connect(
              {
                socket: activeSocket,
                servername: host,
                minVersion: "TLSv1.2",
              },
              () => {
                isTls = true;
                state = 1;
                ehloCapabilities = "";
                send("EHLO localhost");
              },
            );
            socket = tlsSocket;
            attachSocketHandlers(tlsSocket);
            return;
          } else if (state === 2 && code === 334) {
            state = 3;
            send(Buffer.from(user ?? "", "utf8").toString("base64"));
          } else if (state === 3 && code === 334) {
            state = 4;
            send(Buffer.from(pass ?? "", "utf8").toString("base64"));
          } else if (state === 4 && (code === 235 || code === 250)) {
            state = 5;
            send(`MAIL FROM:<${envelopeFrom}>`);
          } else if (state === 5 && code === 250) {
            state = 6;
            send(`RCPT TO:<${envelopeTo}>`);
          } else if (state === 6 && code === 250) {
            state = 7;
            send("DATA");
          } else if (state === 7 && code === 354) {
            state = 8;
            const boundary = "----=_Part_" + Date.now() + "_" + Math.random().toString(36).slice(2);
            const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;
            const mimeMessage = [
              `From: ${from}`,
              `To: ${to}`,
              `Subject: ${encodedSubject}`,
              "MIME-Version: 1.0",
              `Content-Type: multipart/alternative; boundary="${boundary}"`,
              "",
              `--${boundary}`,
              "Content-Type: text/plain; charset=utf-8",
              "Content-Transfer-Encoding: base64",
              "",
              wrapBase64(text),
              "",
              ...(html
                ? [
                    `--${boundary}`,
                    "Content-Type: text/html; charset=utf-8",
                    "Content-Transfer-Encoding: base64",
                    "",
                    wrapBase64(html),
                    "",
                  ]
                : []),
              `--${boundary}--`,
              ".",
            ].join("\r\n");
            send(mimeMessage);
          } else if (state === 8 && code === 250) {
            state = 9;
            send("QUIT");
          } else if (state === 9 && code === 221) {
            socket.end();
            finishResolve();
          } else if (code >= 400) {
            finishReject(new Error(`SMTP error ${code}: ${line}`));
          }
        }
      });
    };

    if (useImplicitTls) {
      socket = tls.connect({ host, port, servername: host, minVersion: "TLSv1.2" });
    } else {
      socket = net.connect({ host, port });
    }

    attachSocketHandlers(socket);
  });
}

/**
 * Universal email sender.
 * Uses SMTP (if configured), Resend (if configured), or logs to console in development.
 */
export async function sendEmail({
  to,
  subject,
  text,
  html,
}: SendEmailOptions): Promise<boolean> {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT
    ? parseInt(process.env.SMTP_PORT, 10)
    : 587;
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  const smtpSecure = process.env.SMTP_SECURE === "true" || smtpPort === 465;
  const smtpFrom =
    process.env.SMTP_FROM ||
    process.env.EMAIL_FROM ||
    `"IronParadise" <${smtpUser || "noreply@ironparadise.com"}>`;

  const resendApiKey = process.env.RESEND_API_KEY;

  // 1. Resend API
  if (resendApiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: smtpFrom,
          to,
          subject,
          text,
          ...(html ? { html } : {}),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Resend API error: ${response.status} - ${errorText}`);
      }

      console.log(`Email sent to ${to}`);
      return true;
    } catch (error) {
      console.error("[MailService] Failed to send email via Resend:", error);
      if (!smtpHost) {
        throw error;
      }
    }
  }

  // 2. Direct SMTP
  if (smtpHost) {
    try {
      await sendRawSmtpEmail({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        user: smtpUser,
        pass: smtpPass,
        from: smtpFrom,
        to,
        subject,
        text,
        html,
      });

      console.log(`Email sent to ${to}`);
      return true;
    } catch (error) {
      console.error("[MailService] Failed to send email via SMTP:", error);
      throw error;
    }
  }

  // 3. Fallback in development (only when neither Resend nor SMTP is configured)
  console.log(`[MailService Dev Fallback] Email to ${to} | Subject: ${subject}`);

  return true;
}

/**
 * Sends an enquiry receipt confirmation email to the user.
 */
export async function sendEnquiryReceivedEmail({
  to,
  fullName,
  enquiryId,
  subject,
  message,
}: EnquiryReceivedMailOptions): Promise<boolean> {
  const emailSubject = `Enquiry Received: ${subject} [${enquiryId}]`;
  const textContent =
    `Hello ${fullName},\n\n` +
    `Thank you for contacting IronParadise!\n\n` +
    `We have received your enquiry regarding "${subject}".\n` +
    `Your Enquiry Reference ID is: ${enquiryId}\n\n` +
    `Your Message:\n"${message}"\n\n` +
    `Our team is reviewing your message and will get back to you shortly.\n\n` +
    `Warm regards,\n` +
    `IronParadise Support Team`;

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
      <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">IronParadise</h1>
        <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">We have received your enquiry</p>
      </div>
      <div style="padding: 32px 24px; color: #334155; line-height: 1.6;">
        <p style="margin-top: 0; font-size: 16px;">Hello <strong>${fullName}</strong>,</p>
        <p style="font-size: 15px; color: #475569;">
          Thank you for reaching out to us. We have successfully logged your enquiry and our team will get in touch with you shortly.
        </p>
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 24px 0;">
          <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px;">Enquiry Reference</p>
          <p style="margin: 0 0 16px; font-size: 18px; font-weight: 700; color: #4f46e5;">${enquiryId}</p>
          <p style="margin: 0 0 6px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px;">Subject</p>
          <p style="margin: 0 0 16px; font-size: 15px; font-weight: 600; color: #1e293b;">${subject}</p>
          <p style="margin: 0 0 6px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.5px;">Your Message</p>
          <p style="margin: 0; font-size: 14px; color: #475569; white-space: pre-wrap; font-style: italic;">"${message}"</p>
        </div>
        <p style="font-size: 14px; color: #64748b; margin-bottom: 0;">
          If you have any further questions, simply reply to this email or reach us through our contact portal.
        </p>
      </div>
      <div style="background-color: #f1f5f9; padding: 18px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        © ${new Date().getFullYear()} IronParadise Fitness. All rights reserved.
      </div>
    </div>
  `;

  return await sendEmail({
    to,
    subject: emailSubject,
    text: textContent,
    html: htmlContent,
  });
}

/**
 * Sends a reply email from the admin to the user.
 */
export async function sendEnquiryReplyEmail({
  to,
  fullName,
  enquiryId,
  replySubject,
  replyMessage,
  originalSubject,
  originalMessage,
}: EnquiryReplyMailOptions): Promise<boolean> {
  const emailSubject = `Re: ${replySubject} [${enquiryId}]`;
  const textContent =
    `Hello ${fullName},\n\n` +
    `${replyMessage}\n\n` +
    `--------------------------------------------------\n` +
    `Enquiry ID: ${enquiryId}\n` +
    (originalSubject ? `Original Subject: ${originalSubject}\n` : "") +
    (originalMessage ? `Original Message:\n"${originalMessage}"\n` : "") +
    `--------------------------------------------------\n\n` +
    `Best regards,\n` +
    `IronParadise Support Team`;

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
      <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">IronParadise</h1>
        <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">Response to your enquiry [${enquiryId}]</p>
      </div>
      <div style="padding: 32px 24px; color: #334155; line-height: 1.6;">
        <p style="margin-top: 0; font-size: 16px;">Hello <strong>${fullName}</strong>,</p>
        <div style="background-color: #eef2ff; border-left: 4px solid #6366f1; border-radius: 8px; padding: 20px; margin: 24px 0;">
          <h3 style="margin: 0 0 10px; font-size: 16px; font-weight: 700; color: #312e81;">${replySubject}</h3>
          <p style="margin: 0; font-size: 15px; color: #1e1b4b; white-space: pre-wrap;">${replyMessage}</p>
        </div>
        ${
          originalMessage
            ? `
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin: 20px 0;">
          <p style="margin: 0 0 6px; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b;">Original Enquiry</p>
          ${originalSubject ? `<p style="margin: 0 0 8px; font-size: 14px; font-weight: 600; color: #334155;">${originalSubject}</p>` : ""}
          <p style="margin: 0; font-size: 13px; color: #64748b; font-style: italic;">"${originalMessage}"</p>
        </div>
        `
            : ""
        }
        <p style="font-size: 14px; color: #64748b; margin-bottom: 0;">
          Thank you for choosing IronParadise! Feel free to reach out if you have any further questions.
        </p>
      </div>
      <div style="background-color: #f1f5f9; padding: 18px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        © ${new Date().getFullYear()} IronParadise Fitness. All rights reserved.
      </div>
    </div>
  `;

  return await sendEmail({
    to,
    subject: emailSubject,
    text: textContent,
    html: htmlContent,
  });
}

/**
 * Sends a broadcast announcement email wrapped in the IronParadise system template.
 */
export async function sendBroadcastEmail({
  to,
  fullName,
  subject,
  htmlContent,
}: BroadcastMailOptions): Promise<boolean> {
  const plainBody = stripHtml(htmlContent) || subject;
  const textContent = fullName
    ? `Hello ${fullName},\n\n${plainBody}\n\nBest regards,\nIronParadise Fitness`
    : `${plainBody}\n\nBest regards,\nIronParadise Fitness`;

  const wrappedHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
      <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 32px 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">IronParadise</h1>
        <p style="margin: 6px 0 0; font-size: 14px; opacity: 0.9;">Community Announcement</p>
      </div>
      <div style="padding: 32px 24px; color: #334155; line-height: 1.6;">
        ${fullName ? `<p style="margin-top: 0; font-size: 16px;">Hello <strong>${fullName}</strong>,</p>` : ""}
        <div style="font-size: 15px; color: #334155;">
          ${htmlContent}
        </div>
      </div>
      <div style="background-color: #f1f5f9; padding: 18px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        © ${new Date().getFullYear()} IronParadise Fitness. All rights reserved.
      </div>
    </div>
  `;

  return await sendEmail({
    to,
    subject,
    text: textContent,
    html: wrappedHtml,
  });
}
