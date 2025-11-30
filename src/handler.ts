/**
 * Lambda Handler Module
 * 
 * Main entry point for the Lambda function.
 * Orchestrates S3 listing, filtering, and random selection.
 * Implements Requirements 1.1, 3.1, 3.2, 3.3.
 */

import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { listAudioFiles } from './s3Service.js';
import { filterAudioFiles } from './audioFilter.js';
import { selectRandomAudioFile, NoAudioFilesError } from './randomSelection.js';
import { buildSuccessResponse, buildErrorResponse } from './responseBuilder.js';

/**
 * Valid animal types for audio file selection.
 */
const VALID_ANIMALS = ['dog', 'cat', 'hamster'] as const;
type Animal = typeof VALID_ANIMALS[number];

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
export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  const bucket = process.env.S3_BUCKET_NAME;
  const basePrefix = process.env.S3_PREFIX || '';

  if (!bucket) {
    return buildErrorResponse(500, 'S3 bucket name not configured');
  }

  // Extract and validate animal parameter
  const animal = event.queryStringParameters?.animal?.toLowerCase();
  
  if (!animal) {
    return buildErrorResponse(400, 'Missing required parameter: animal. Valid values: dog, cat, hamster');
  }

  if (!isValidAnimal(animal)) {
    return buildErrorResponse(400, `Invalid animal: ${animal}. Valid values: dog, cat, hamster`);
  }

  try {
    // Construct prefix with animal folder
    const animalPrefix = basePrefix ? `${basePrefix}/${animal}` : animal;

    // List all objects from S3 bucket with animal-specific prefix
    const allObjects = await listAudioFiles(bucket, animalPrefix);

    // Filter to include only audio files
    const audioFiles = filterAudioFiles(allObjects);

    // Check if any audio files were found
    if (audioFiles.length === 0) {
      return buildErrorResponse(404, `No audio files found for animal: ${animal}`);
    }

    // Randomly select one audio file
    const selectedFile = selectRandomAudioFile(audioFiles);

    // Return success response with file location
    return buildSuccessResponse(bucket, selectedFile.Key);
  } catch (error) {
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
 * Type guard to check if a string is a valid animal type.
 * 
 * @param value - The value to check
 * @returns true if the value is a valid animal type
 */
function isValidAnimal(value: string): value is Animal {
  return VALID_ANIMALS.includes(value as Animal);
}

/**
 * Checks if an error is an S3 access-related error.
 * 
 * @param error - The error to check
 * @returns true if the error is S3 access related
 */
function isS3AccessError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'name' in error) {
    const errorName = (error as { name: string }).name;
    return (
      errorName === 'AccessDenied' ||
      errorName === 'NoSuchBucket' ||
      errorName === 'InvalidAccessKeyId' ||
      errorName === 'SignatureDoesNotMatch'
    );
  }
  return false;
}
