/**
 * S3 Service Module
 *
 * Provides functions to interact with S3 for listing audio files.
 * Implements Requirement 1.2.
 */
import type { S3Object } from './audioFilter.js';
/**
 * Lists all objects in an S3 bucket with optional prefix filtering.
 * Handles pagination automatically for large buckets.
 *
 * @param bucket - The S3 bucket name
 * @param prefix - Optional prefix to filter objects (folder path)
 * @returns Array of S3 objects found in the bucket
 * @throws Error if S3 access fails
 *
 * Requirements: 1.2
 */
export declare function listAudioFiles(bucket: string, prefix?: string): Promise<S3Object[]>;
//# sourceMappingURL=s3Service.d.ts.map