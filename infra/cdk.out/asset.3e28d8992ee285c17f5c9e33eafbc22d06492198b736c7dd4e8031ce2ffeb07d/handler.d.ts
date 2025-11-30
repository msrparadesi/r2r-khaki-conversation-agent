/**
 * Lambda Handler Module
 *
 * Main entry point for the Lambda function.
 * Orchestrates S3 listing, filtering, and random selection.
 * Implements Requirements 1.1, 3.1, 3.2, 3.3.
 */
import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
/**
 * Main Lambda handler function.
 *
 * Orchestrates the random audio file selection:
 * 1. Lists objects from S3 bucket
 * 2. Filters for audio files
 * 3. Randomly selects one audio file
 * 4. Returns the file location
 *
 * @param _event - API Gateway proxy event (unused for GET request)
 * @returns Lambda response with audio file location or error
 *
 * Requirements: 1.1, 3.1, 3.2, 3.3
 */
export declare function handler(_event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult>;
//# sourceMappingURL=handler.d.ts.map