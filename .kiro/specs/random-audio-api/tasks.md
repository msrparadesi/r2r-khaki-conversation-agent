# Implementation Plan

- [x] 1. Set up project structure and dependencies
  - Create project directory structure with `src/`, `test/`, and `infra/` folders
  - Initialize Node.js project with TypeScript configuration
  - Install dependencies: `@aws-sdk/client-s3`, `@types/aws-lambda`, `fast-check`, `vitest`
  - Configure TypeScript compiler options for Lambda compatibility
  - _Requirements: 4.4_

- [x] 2. Implement core Lambda function logic
  - [x] 2.1 Create audio file filter module
    - Implement `isAudioFile(key: string): boolean` function with case-insensitive extension matching
    - Implement `filterAudioFiles(objects: S3Object[]): S3Object[]` function
    - Support extensions: .mp3, .wav, .ogg, .flac, .m4a
    - _Requirements: 2.1, 2.2_

  - [ ]* 2.2 Write property test for audio filter (Property 2)
    - **Property 2: Audio filter only returns valid audio extensions**
    - **Validates: Requirements 2.1**

  - [ ]* 2.3 Write property test for case-insensitive filtering (Property 3)
    - **Property 3: Audio filter is case-insensitive**
    - **Validates: Requirements 2.2**

  - [x] 2.4 Create random selection module
    - Implement `selectRandomAudioFile(audioFiles: S3Object[]): S3Object` function
    - Handle edge case of empty array by throwing appropriate error
    - _Requirements: 1.3_

  - [ ]* 2.5 Write property test for random selection (Property 1)
    - **Property 1: Random selection returns a member of the input list**
    - **Validates: Requirements 1.3**

  - [x] 2.6 Create response builder module
    - Implement `buildSuccessResponse(bucket: string, key: string): LambdaResponse` function
    - Implement `buildErrorResponse(statusCode: number, message: string): LambdaResponse` function
    - Include CORS headers in all responses
    - _Requirements: 1.4, 1.5, 3.4_

  - [ ]* 2.7 Write property test for response structure (Properties 5, 6, 7)
    - **Property 5: Success response contains required fields**
    - **Property 6: Error response contains error field**
    - **Property 7: CORS headers present in all responses**
    - **Validates: Requirements 1.4, 1.5, 3.4**

- [x] 3. Implement S3 integration and Lambda handler
  - [x] 3.1 Create S3 service module
    - Implement `listAudioFiles(bucket: string, prefix?: string): Promise<S3Object[]>` function
    - Use AWS SDK v3 `ListObjectsV2Command`
    - Handle pagination for large buckets
    - _Requirements: 1.2_

  - [x] 3.2 Create main Lambda handler
    - Implement handler function that orchestrates S3 listing, filtering, and random selection
    - Read bucket name and prefix from environment variables
    - Return appropriate success or error responses
    - _Requirements: 1.1, 3.1, 3.2, 3.3_

  - [ ]* 3.3 Write unit tests for Lambda handler
    - Test successful random audio selection flow
    - Test 404 response when no audio files found
    - Test 500 response on S3 errors
    - _Requirements: 1.1, 3.1, 3.2, 3.3_

- [x] 4. Implement JSON serialization
  - [x] 4.1 Create response serialization utilities
    - Implement `serializeResponse(response: AudioFileResponse): string` function
    - Implement `deserializeResponse(json: string): AudioFileResponse` function
    - _Requirements: 2.3, 2.4_

  - [ ]* 4.2 Write property test for JSON round-trip (Property 4)
    - **Property 4: Response serialization round-trip**
    - **Validates: Requirements 2.3, 2.4**

- [x] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Create AWS CDK infrastructure
  - [x] 6.1 Initialize CDK project
    - Create CDK app with TypeScript
    - Define stack for random audio API
    - _Requirements: 4.4_

  - [x] 6.2 Define Lambda function resource
    - Configure Lambda with Node.js 20.x runtime
    - Set memory to 256 MB and timeout to 10 seconds
    - Configure environment variables for S3 bucket and prefix
    - _Requirements: 4.3_

  - [x] 6.3 Define IAM role and permissions
    - Create execution role with least privilege
    - Grant `s3:ListBucket` and `s3:GetObject` permissions
    - _Requirements: 4.1_

  - [x] 6.4 Define API Gateway REST API
    - Create REST API with `/audio/random` GET endpoint
    - Configure Lambda proxy integration
    - Enable CORS
    - _Requirements: 1.1, 1.5, 4.2_

- [x] 7. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
