/**
 * Random Selection Module
 * 
 * Provides functions to randomly select an audio file from a list.
 * Implements Requirement 1.3.
 */

import type { S3Object } from './audioFilter.js';

/**
 * Error thrown when attempting to select from an empty array.
 */
export class NoAudioFilesError extends Error {
  constructor(message = 'No audio files found in the bucket') {
    super(message);
    this.name = 'NoAudioFilesError';
  }
}

/**
 * Randomly selects one audio file from a list of audio files.
 * 
 * @param audioFiles - Array of S3 objects representing audio files
 * @returns A randomly selected S3 object
 * @throws NoAudioFilesError if the array is empty
 * 
 * Requirements: 1.3
 */
export function selectRandomAudioFile(audioFiles: S3Object[]): S3Object {
  if (audioFiles.length === 0) {
    throw new NoAudioFilesError();
  }
  
  const randomIndex = Math.floor(Math.random() * audioFiles.length);
  return audioFiles[randomIndex];
}
