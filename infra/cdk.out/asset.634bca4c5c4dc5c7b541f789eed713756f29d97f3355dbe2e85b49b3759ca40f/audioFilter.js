/**
 * Audio File Filter Module
 *
 * Provides functions to filter S3 objects to include only audio files.
 * Implements Requirements 2.1 and 2.2.
 */
/**
 * Supported audio file extensions (lowercase).
 */
const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.ogg', '.flac', '.m4a'];
/**
 * Checks if a file key represents an audio file based on its extension.
 * Performs case-insensitive extension matching.
 *
 * @param key - The S3 object key (file path)
 * @returns true if the file has a valid audio extension, false otherwise
 *
 * Requirements: 2.1, 2.2
 */
export function isAudioFile(key) {
    const lowerKey = key.toLowerCase();
    return AUDIO_EXTENSIONS.some(ext => lowerKey.endsWith(ext));
}
/**
 * Filters a list of S3 objects to include only audio files.
 *
 * @param objects - Array of S3 objects to filter
 * @returns Array containing only objects with valid audio extensions
 *
 * Requirements: 2.1, 2.2
 */
export function filterAudioFiles(objects) {
    return objects.filter(obj => obj.Key && isAudioFile(obj.Key));
}
//# sourceMappingURL=audioFilter.js.map