/**
 * Lambda Handler Module
 *
 * Main entry point for the Lambda function.
 * Orchestrates S3 listing, filtering, and random selection.
 * Implements Requirements 1.1, 3.1, 3.2, 3.3.
 */
import { listAudioFiles } from './s3Service.js';
import { filterAudioFiles } from './audioFilter.js';
import { selectRandomAudioFile, NoAudioFilesError } from './randomSelection.js';
import { buildSuccessResponse, buildErrorResponse } from './responseBuilder.js';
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
export async function handler(_event) {
    const bucket = process.env.S3_BUCKET_NAME;
    const prefix = process.env.S3_PREFIX;
    if (!bucket) {
        return buildErrorResponse(500, 'S3 bucket name not configured');
    }
    try {
        // List all objects from S3 bucket
        const allObjects = await listAudioFiles(bucket, prefix);
        // Filter to include only audio files
        const audioFiles = filterAudioFiles(allObjects);
        // Check if any audio files were found
        if (audioFiles.length === 0) {
            return buildErrorResponse(404, 'No audio files found in the bucket');
        }
        // Randomly select one audio file
        const selectedFile = selectRandomAudioFile(audioFiles);
        // Return success response with file location
        return buildSuccessResponse(bucket, selectedFile.Key);
    }
    catch (error) {
        // Handle specific error types
        if (error instanceof NoAudioFilesError) {
            return buildErrorResponse(404, error.message);
        }
        // Handle S3 access errors
        if (isS3AccessError(error)) {
            return buildErrorResponse(500, 'Failed to access storage service');
        }
        // Handle unexpected errors
        return buildErrorResponse(500, 'Internal server error');
    }
}
/**
 * Checks if an error is an S3 access-related error.
 *
 * @param error - The error to check
 * @returns true if the error is S3 access related
 */
function isS3AccessError(error) {
    if (error && typeof error === 'object' && 'name' in error) {
        const errorName = error.name;
        return (errorName === 'AccessDenied' ||
            errorName === 'NoSuchBucket' ||
            errorName === 'InvalidAccessKeyId' ||
            errorName === 'SignatureDoesNotMatch');
    }
    return false;
}
//# sourceMappingURL=handler.js.map