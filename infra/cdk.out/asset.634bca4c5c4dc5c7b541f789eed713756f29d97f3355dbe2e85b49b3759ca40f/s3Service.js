/**
 * S3 Service Module
 *
 * Provides functions to interact with S3 for listing audio files.
 * Implements Requirement 1.2.
 */
import { S3Client, ListObjectsV2Command, } from '@aws-sdk/client-s3';
/**
 * S3 client instance - created once and reused across invocations.
 */
const s3Client = new S3Client({});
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
export async function listAudioFiles(bucket, prefix) {
    const objects = [];
    let continuationToken;
    do {
        const params = {
            Bucket: bucket,
            Prefix: prefix,
            ContinuationToken: continuationToken,
        };
        const command = new ListObjectsV2Command(params);
        const response = await s3Client.send(command);
        if (response.Contents) {
            for (const item of response.Contents) {
                if (item.Key) {
                    objects.push({
                        Key: item.Key,
                        Size: item.Size,
                        LastModified: item.LastModified,
                    });
                }
            }
        }
        continuationToken = response.IsTruncated
            ? response.NextContinuationToken
            : undefined;
    } while (continuationToken);
    return objects;
}
//# sourceMappingURL=s3Service.js.map