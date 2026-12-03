import mongoose from "mongoose";

import MessageModel from "./message.model.js";
import type { SendMessageInput } from "./message.validator.js";
import UserModel from "../user/user.model.js";
import AppError from "../../shared/errors/AppError.js";
import { generateId } from "../../shared/utils/id-generator.js";
import { sendBroadcastEmail } from "../../shared/utils/mail.js";

export interface SendMessageResult {
  messageId: string;
  subject: string;
  totalRecipients: number;
  queued: boolean;
}

interface BroadcastRecipient {
  fullName: string;
  email: string;
}

class MessageService {
  /**
   * Queues a broadcast email for the selected recipients, logs the message,
   * and dispatches emails asynchronously in the background.
   */
  public async sendBroadcastMessage(
    data: SendMessageInput,
  ): Promise<SendMessageResult> {
    const uniqueIds = Array.from(new Set(data.recipientIds));
    const objectIds = uniqueIds.filter((id) =>
      mongoose.Types.ObjectId.isValid(id),
    );

    const recipients = await UserModel.find({
      $or: [
        { userId: { $in: uniqueIds } },
        ...(objectIds.length > 0 ? [{ _id: { $in: objectIds } }] : []),
      ],
    }).select("userId fullName email");

    // Deduplicate recipients by lowercase email
    const recipientByEmail = new Map<string, BroadcastRecipient>();
    for (const user of recipients) {
      const email = user.email?.trim().toLowerCase();
      if (email && !recipientByEmail.has(email)) {
        recipientByEmail.set(email, {
          fullName: user.fullName || "Member",
          email,
        });
      }
    }

    const validRecipients = Array.from(recipientByEmail.values());
    if (validRecipients.length === 0) {
      throw new AppError("No valid recipient email addresses found", 404);
    }

    const subject = data.subject.trim();
    const content = data.content.trim();

    const messageId = await generateId("message");
    await MessageModel.create({
      messageId,
      subject,
      message: content,
    });

    // Fire-and-forget background dispatch so the API responds immediately
    void this.dispatchBroadcastEmails(
      messageId,
      validRecipients,
      subject,
      content,
    ).catch((err) => {
      console.error(
        `[MailService] Unexpected error in background broadcast ${messageId}:`,
        err,
      );
    });

    return {
      messageId,
      subject,
      totalRecipients: validRecipients.length,
      queued: true,
    };
  }

  private async dispatchBroadcastEmails(
    messageId: string,
    recipients: BroadcastRecipient[],
    subject: string,
    content: string,
  ): Promise<void> {
    let sentCount = 0;
    let failedCount = 0;

    // Send emails in small concurrent batches to avoid overwhelming SMTP connections
    const BATCH_SIZE = 5;
    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const batch = recipients.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
        batch.map((recipient) =>
          sendBroadcastEmail({
            to: recipient.email,
            fullName: recipient.fullName,
            subject,
            htmlContent: content,
          }),
        ),
      );

      for (let idx = 0; idx < results.length; idx++) {
        const result = results[idx];
        if (result?.status === "fulfilled" && result.value) {
          sentCount += 1;
        } else {
          failedCount += 1;
          const failedEmail = batch[idx]?.email ?? "unknown";
          const reason =
            result?.status === "rejected" ? result.reason : "Send returned false";
          console.error(
            `[MailService] Broadcast ${messageId} failed for ${failedEmail}:`,
            reason,
          );
        }
      }
    }

    console.log(
      `[MailService] Broadcast ${messageId} finished: ${sentCount} sent, ${failedCount} failed (total ${recipients.length}).`,
    );
  }
}

export default new MessageService();
