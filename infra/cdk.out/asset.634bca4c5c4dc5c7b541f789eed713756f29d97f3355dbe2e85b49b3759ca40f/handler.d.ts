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
 * 1. Validates animal parameter from query string
 * 2. Lists objects from S3 bucket with animal-specific prefix
 * 3. Filters for audio files
 * 4. Randomly selects one audio file
 * 5. Returns the file location
 *
 * @param event - API Gateway proxy event with query parameters
 * @returns Lambda response with audio file location or error
 *
 * Requirements: 1.1, 3.1, 3.2, 3.3
 */
export declare function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult>;
//# sourceMappingURL=handler.d.ts.map