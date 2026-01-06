/**
 * @file Upload Service - Handles file uploads to S3 via a presigned URL mechanism.
 *
 * This service provides functionality to:
 * 1) Request a presigned S3 URL from the backend for a given file.
 * 2) Upload the file directly to S3 using the presigned URL.
 * 3) Validate file size and type before upload.
 *
 * Adapted for React Native, working with file URIs instead of web File objects.
 */

import axios from "axios";
import { apiClient, ApiError } from "./client";

/**
 * Represents the structure of a file in React Native for upload purposes.
 */
interface ReactNativeFile {
  uri: string;
  name: string;
  type?: string; // Mime type, e.g., 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}

/**
 * Response structure when requesting a presigned URL from the API.
 */
interface PresignedUrlResponse {
  uploadUrl: string;
  s3Key: string;
  uploadId: string;
}

/**
 * Options that can be passed when uploading a file, used for metadata in the presigned URL request.
 */
export interface UploadFileOptions {
  mappingId?: string;
  timezone?: string;
  utcOffset?: number;
  brokerTimezone?: string;
  onProgress?: (progress: number) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

/**
 * API Endpoints - :userId is replaced by the API client interceptor
 */
const ENDPOINTS = {
  upload: "/api/users/:userId/upload",
};

/**
 * Validates the given file based on size and extension.
 * @param file - The file object to validate.
 * @returns A Promise that resolves if the file is valid, or rejects with an ApiError.
 */
async function validateFile(file: ReactNativeFile): Promise<void> {
  const MAX_FILE_SIZE_MB = 20;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
  const ALLOWED_EXTENSIONS = [".xlsx", ".xls", ".csv"];

  // Check file extension
  const fileName = file.name || file.uri.split("/").pop() || "";
  const fileExtension = fileName.substring(fileName.lastIndexOf(".")).toLowerCase();

  if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
    throw new ApiError(
      `Invalid file type. Only ${ALLOWED_EXTENSIONS.join(", ")} files are allowed.`,
      400,
      "INVALID_FILE_TYPE"
    );
  }

  // To check file size, we need to fetch the file content as a blob first.
  // This might load the entire file into memory, which is acceptable for files up to 20MB.
  try {
    const response = await fetch(file.uri);
    if (!response.ok) {
      throw new ApiError(
        `Failed to read file from URI: ${response.statusText}`,
        response.status,
        "FILE_READ_ERROR"
      );
    }
    const blob = await response.blob();
    if (blob.size > MAX_FILE_SIZE_BYTES) {
      throw new ApiError(
        `File size exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB.`,
        400,
        "FILE_TOO_LARGE"
      );
    }
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error("Error validating file size:", error);
    throw new ApiError("Failed to access file for validation.", 500, "FILE_ACCESS_ERROR");
  }
}

/**
 * Determines the content type for a given file.
 * For now, it returns 'application/octet-stream' for all files to simplify.
 * @returns The determined content type string.
 */
function getContentType(): string {
  // In a more complex scenario, you might derive this from file.type or file.name
  // For now, we're simplifying to a generic binary stream type.
  return "application/octet-stream";
}

/**
 * Requests a presigned S3 URL from the backend API.
 * @param filename - The name of the file to be uploaded.
 * @param contentType - The MIME type of the file.
 * @param options - Additional options for the upload, such as mappingId or timezone.
 * @returns A Promise resolving to the PresignedUrlResponse containing the upload URL, S3 key, and upload ID.
 */
async function getPresignedUrl(
  filename: string,
  contentType: string,
  options?: UploadFileOptions,
): Promise<PresignedUrlResponse> {
  const payload = {
    filename,
    contentType,
    mappingId: options?.mappingId,
    timezone: options?.timezone,
    utcOffset: options?.utcOffset,
    brokerTimezone: options?.brokerTimezone,
  };

  return apiClient.post<PresignedUrlResponse>(ENDPOINTS.upload, payload);
}

/**
 * Uploads a file blob directly to S3 using a presigned URL.
 * @param uploadUrl - The presigned URL provided by the backend.
 * @param fileBlob - The file content as a Blob.
 * @param contentType - The MIME type of the file.
 * @param onUploadProgress - Callback function for tracking upload progress ({ loaded: number, total?: number }).
 * @returns A Promise that resolves when the upload is complete.
 */
async function uploadToS3(
  uploadUrl: string,
  fileBlob: Blob,
  contentType: string,
  onUploadProgress?: (progressEvent: { loaded: number; total?: number }) => void,
): Promise<void> {
  try {
    await axios.put(uploadUrl, fileBlob, {
      headers: {
        "Content-Type": contentType,
      },
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress) {
          onUploadProgress({
            loaded: progressEvent.loaded,
            total: progressEvent.total,
          });
        }
      },
    });
  } catch (error) {
    console.error("Error uploading to S3:", error);
    // Transform axios error into ApiError for consistency
    if (axios.isAxiosError(error)) {
      throw new ApiError(
        error.message || "Failed to upload file to S3.",
        error.response?.status,
        "S3_UPLOAD_ERROR",
        error.response?.data,
      );
    }
    throw new ApiError("An unknown error occurred during S3 upload.", 500, "UNKNOWN_UPLOAD_ERROR");
  }
}

/**
 * Orchestrates the entire file upload process: validation, presigned URL request, and S3 upload.
 * @param file - The file object (ReactNativeFile or DocumentPickerAsset) to upload.
 * @param options - Additional options for the upload including progress callbacks.
 * @returns A Promise resolving to an object containing the S3 key and upload ID.
 */
export async function uploadFile(
  file: ReactNativeFile,
  options?: UploadFileOptions,
): Promise<{ s3Key: string; uploadId: string }> {
  try {
    // 1. Validate file
    await validateFile(file);

    // 2. Get content type
    const contentType = getContentType(file);

    // 3. Request presigned URL
    const { uploadUrl, s3Key, uploadId } = await getPresignedUrl(file.name, contentType, options);

    // 4. Read file URI into a blob
    let fileBlob: Blob;
    try {
      const response = await fetch(file.uri);
      if (!response.ok) {
        throw new ApiError(
          `Failed to read file from URI: ${response.statusText}`,
          response.status,
          "FILE_READ_ERROR",
        );
      }
      fileBlob = await response.blob();
    } catch (error) {
      console.error("Error converting file URI to Blob:", error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError("Failed to prepare file for upload.", 500, "FILE_PREP_ERROR");
    }

    // 5. Upload to S3 with progress callback
    await uploadToS3(uploadUrl, fileBlob, contentType, (progressEvent) => {
      if (options?.onProgress && progressEvent.total) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        options.onProgress(progress);
      }
    });

    // 6. Call complete callback
    options?.onComplete?.();

    return { s3Key, uploadId };
  } catch (error) {
    // Call error callback
    if (options?.onError) {
      options.onError(error instanceof Error ? error : new Error("Upload failed"));
    }
    throw error;
  }
}

/**
 * Upload a chart image for a trade journal entry
 * @param tradeId - The trade ID to attach the chart to
 * @param imageUri - The local URI of the image
 * @param mimeType - The MIME type of the image
 * @param caption - Optional caption for the chart
 * @param options - Upload options including progress callback
 */
export async function uploadChart(
  tradeId: string,
  imageUri: string,
  mimeType: string,
  caption?: string,
  options?: { onProgress?: (progress: number) => void },
): Promise<string> {
  // Get file extension from mime type
  const extMap: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
  };
  const fileExtension = extMap[mimeType] || "png";

  // Get presigned URL for chart
  const { uploadUrl, s3Key } = await apiClient.post<PresignedUrlResponse>(
    `/api/users/:userId/trades/${tradeId}/journal/charts`,
    {
      chartType: "uploaded",
      fileExtension,
      caption,
    },
  );

  // Read image into blob
  const response = await fetch(imageUri);
  if (!response.ok) {
    throw new ApiError(
      `Failed to read image from URI: ${response.statusText}`,
      response.status,
      "FILE_READ_ERROR",
    );
  }
  const imageBlob = await response.blob();

  // Upload to S3
  await uploadToS3(uploadUrl, imageBlob, mimeType, (progressEvent) => {
    if (options?.onProgress && progressEvent.total) {
      const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      options.onProgress(progress);
    }
  });

  return s3Key;
}

/**
 * Export the upload service methods.
 */
export const uploadService = {
  uploadFile,
  uploadChart,
};

export default uploadService;
