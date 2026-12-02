import api from "@/shared/service/api";

export interface UploadProfileImageResponse {
  success: boolean;
  message: string;
  data: {
    url: string;
    publicId: string;
    isCloudinary: boolean;
  };
}

export const uploadProfileImageApi = async (
  file: File,
): Promise<UploadProfileImageResponse> => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post<UploadProfileImageResponse>(
    "/api/upload/profile-image",
    formData,
  );

  return response.data;
};

export const deleteProfileImageApi = async (url: string): Promise<void> => {
  await api.delete("/api/upload/profile-image", {
    data: { url },
  });
};
