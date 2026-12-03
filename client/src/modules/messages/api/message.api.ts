import api from "@/shared/service/api";
import type {
  UserDetailsResponse,
  SendMessagePayload,
  SendMessageResponse,
} from "../types/message.types";

// get all user details
export const getUserDetails = async (): Promise<UserDetailsResponse> => {
  const response = await api.get<UserDetailsResponse>("/api/message");
  return response.data;
};

// send broadcast mail to selected recipients
export const sendMessage = async (
  payload: SendMessagePayload,
): Promise<SendMessageResponse> => {
  const response = await api.post<SendMessageResponse>("/api/message", payload);
  return response.data;
};
