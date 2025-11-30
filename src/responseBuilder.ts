/**
 * Response Builder Module
 * 
 * Provides functions to build Lambda responses with proper structure and CORS headers.
 * Implements Requirements 1.4, 1.5, and 3.4.
 */

/**
 * Lambda response interface matching API Gateway proxy integration format.
 */
export interface LambdaResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

/**
 * Success response body structure.
 */
export interface AudioFileResponse {
  bucket: string;
  key: string;
  filename: string;
}

/**
 * Error response body structure.
 */
export interface ErrorResponse {
  error: string;
}

/**
 * Standard CORS headers included in all responses.
 */
const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};


/**
 * Extracts the filename from an S3 object key.
 * 
 * @param key - The S3 object key (file path)
 * @returns The filename portion of the key
 */
function extractFilename(key: string): string {
  const parts = key.split('/');
  return parts[parts.length - 1];
}

/**
 * Builds a success response containing the audio file location.
 * 
 * @param bucket - The S3 bucket name
 * @param key - The S3 object key
 * @returns A Lambda response with status 200 and the audio file details
 * 
 * Requirements: 1.4, 1.5
 */
export function buildSuccessResponse(bucket: string, key: string): LambdaResponse {
  const responseBody: AudioFileResponse = {
    bucket,
    key,
    filename: extractFilename(key),
  };

  return {
    statusCode: 200,
    headers: { ...CORS_HEADERS },
    body: JSON.stringify(responseBody),
  };
}

/**
 * Builds an error response with the specified status code and message.
 * 
 * @param statusCode - The HTTP status code (e.g., 404, 500)
 * @param message - The error message
 * @returns A Lambda response with the error details
 * 
 * Requirements: 1.5, 3.4
 */
export function buildErrorResponse(statusCode: number, message: string): LambdaResponse {
  const responseBody: ErrorResponse = {
    error: message,
  };

  return {
    statusCode,
    headers: { ...CORS_HEADERS },
    body: JSON.stringify(responseBody),
  };
}

/**
 * Serializes an AudioFileResponse object to a JSON string.
 * 
 * @param response - The AudioFileResponse object to serialize
 * @returns A JSON string representation of the response
 * 
 * Requirements: 2.3
 */
export function serializeResponse(response: AudioFileResponse): string {
  return JSON.stringify(response);
}

/**
 * Deserializes a JSON string to an AudioFileResponse object.
 * 
 * @param json - The JSON string to deserialize
 * @returns The parsed AudioFileResponse object
 * @throws Error if the JSON is invalid or missing required fields
 * 
 * Requirements: 2.4
 */
export function deserializeResponse(json: string): AudioFileResponse {
  const parsed = JSON.parse(json);
  
  // Validate required fields
  if (typeof parsed.bucket !== 'string' || parsed.bucket === '') {
    throw new Error('Invalid response: bucket must be a non-empty string');
  }
  if (typeof parsed.key !== 'string' || parsed.key === '') {
    throw new Error('Invalid response: key must be a non-empty string');
  }
  if (typeof parsed.filename !== 'string' || parsed.filename === '') {
    throw new Error('Invalid response: filename must be a non-empty string');
  }
  
  return {
    bucket: parsed.bucket,
    key: parsed.key,
    filename: parsed.filename,
  };
}
