import { z } from "zod";

export const sendMessageSchema = z.object({
  recipientIds: z
    .array(z.string().trim().min(1, "Recipient ID cannot be empty"))
    .min(1, "Please select at least one recipient"),
  subject: z
    .string()
    .trim()
    .min(1, "Subject cannot be empty")
    .max(200, "Subject is too long — keep it under 200 characters"),
  content: z
    .string()
    .trim()
    .min(1, "Message content cannot be empty")
    .max(20000, "Message content is too long"),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
