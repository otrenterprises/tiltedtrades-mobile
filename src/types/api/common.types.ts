/**
 * @fileoverview Common API Types for TiltedTrades Mobile
 * Shared types used across API services
 */

/**
 * Paginated response structure from the API
 */
export interface PaginatedResponse<T> {
  data: T[];
  nextToken?: string;
  hasMore?: boolean;
  total?: number;
}

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  success?: boolean;
  message?: string;
}

/**
 * API error response structure
 */
export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * Common query parameters for list endpoints
 */
export interface QueryParams {
  limit?: number;
  nextToken?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

/**
 * Date range parameters
 */
export interface DateRangeParams {
  startDate: string | Date;
  endDate: string | Date;
}

/**
 * Trade calculation/matching method
 */
export type CalculationMethod = "fifo" | "perPosition";

/**
 * Response from the presigned URL endpoint for S3 uploads
 */
export interface PresignedUrlResponse {
  /** The presigned URL to upload the file to */
  uploadUrl: string;
  /** Unique identifier for tracking upload status */
  uploadId: string;
  /** S3 object key for the uploaded file */
  s3Key: string;
  /** S3 bucket name */
  bucket: string;
  /** URL expiration time in seconds */
  expiresIn: number;
}

/**
 * Upload status response from the API
 */
export interface UploadStatusResponse {
  /** Unique upload identifier */
  uploadId: string;
  /** Current upload status */
  status: "uploading" | "processing" | "complete" | "error";
  /** Human-readable stage description */
  stage: string;
  /** Original source filename */
  sourceFile?: string;
  /** Broker mapping ID used for processing */
  mappingId?: string;
  /** Processing result details (on success) */
  result?: {
    /** Processing mode (e.g., 'normal', 'reprocess') */
    mode: string;
    /** Human-readable result message */
    message: string;
    /** Number of executions written to database */
    executionsWritten?: number;
    /** Number of trades matched */
    tradesMatched?: number;
    /** Actual broker name (may differ from mappingId for custom templates) */
    broker?: string;
  };
  /** Error message (on failure) */
  error?: string;
  /** Record creation timestamp */
  createdAt?: string;
  /** Last update timestamp */
  updatedAt?: string;
}
