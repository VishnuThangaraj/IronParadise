export type UserRole = "admin" | "trainer" | "member";

export interface UserDetails {
  _id: string;

  userId: string;
  fullName: string;
  profileImage: string;

  email: string;

  role: UserRole;
}

export interface UserDetailsResponse {
  success: boolean;
  message: string;
  data: UserDetails[];
}

export interface SendMessagePayload {
  recipientIds: string[];
  subject: string;
  content: string;
}

export interface SendMessageResult {
  messageId: string;
  subject: string;
  totalRecipients: number;
  queued: boolean;
}

export interface SendMessageResponse {
  success: boolean;
  message: string;
  data: SendMessageResult;
}
