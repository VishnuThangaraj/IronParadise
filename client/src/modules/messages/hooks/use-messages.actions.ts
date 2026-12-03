import { useMutation } from "@tanstack/react-query";
import { sendMessage } from "../api/message.api";
import type { SendMessagePayload } from "../types/message.types";
import { useToast } from "@/shared/components/ui/toast";

export const useSendMessage = () => {
  const { addToast } = useToast();

  return useMutation({
    mutationFn: (payload: SendMessagePayload) => sendMessage(payload),
    onSuccess: (data) => {
      addToast({
        type: "success",
        message: data.message || "Broadcast email sent successfully!",
      });
    },
    onError: (err: unknown) => {
      const errorObj = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      addToast({
        type: "error",
        message:
          errorObj?.response?.data?.message ||
          errorObj?.message ||
          "Failed to send broadcast email. Please try again.",
      });
    },
  });
};
