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
 * Builds a success response containing the audio file location.
 *
 * @param bucket - The S3 bucket name
 * @param key - The S3 object key
 * @returns A Lambda response with status 200 and the audio file details
 *
 * Requirements: 1.4, 1.5
 */
export declare function buildSuccessResponse(bucket: string, key: string): LambdaResponse;
/**
 * Builds an error response with the specified status code and message.
 *
 * @param statusCode - The HTTP status code (e.g., 404, 500)
 * @param message - The error message
 * @returns A Lambda response with the error details
 *
 * Requirements: 1.5, 3.4
 */
export declare function buildErrorResponse(statusCode: number, message: string): LambdaResponse;
/**
 * Serializes an AudioFileResponse object to a JSON string.
 *
 * @param response - The AudioFileResponse object to serialize
 * @returns A JSON string representation of the response
 *
 * Requirements: 2.3
 */
export declare function serializeResponse(response: AudioFileResponse): string;
/**
 * Deserializes a JSON string to an AudioFileResponse object.
 *
 * @param json - The JSON string to deserialize
 * @returns The parsed AudioFileResponse object
 * @throws Error if the JSON is invalid or missing required fields
 *
 * Requirements: 2.4
 */
export declare function deserializeResponse(json: string): AudioFileResponse;
//# sourceMappingURL=responseBuilder.d.ts.map