# Design Document: Random Audio API

## Overview

This design describes an API Gateway REST endpoint that invokes a Lambda function to randomly select an audio file from an S3 bucket. The Lambda function lists objects in a configured S3 bucket, filters for audio files by extension, randomly selects one, and returns the file location to the caller.

The solution uses AWS Lambda proxy integration with API Gateway for simplified request/response handling, and follows AWS best practices for security and scalability.

## Architecture

```mermaid
sequenceDiagram
    participant Client as Frontend Client
    participant APIGW as API Gateway
    participant Lambda as Lambda Function
    participant S3 as S3 Bucket

    Client->>APIGW: GET /audio/random
    APIGW->>Lambda: Invoke (proxy integration)
    Lambda->>S3: ListObjectsV2(bucket, prefix)
    S3-->>Lambda: Object list
    Lambda->>Lambda: Filter audio files
    Lambda->>Lambda: Random selection
    Lambda-->>APIGW: JSON response (bucket, key)
    APIGW-->>Client: HTTP 200 + JSON body
```

### Component Diagram

```mermaid
graph TB
    subgraph "AWS Cloud"
        subgraph "API Gateway"
            APIGW[REST API<br>/audio/random]
        end
        
        subgraph "Lambda"
            LF[Random Audio<br>Lambda Function]
        end
        
        subgraph "S3"
            S3B[(Audio Files<br>Bucket)]
        end
        
        subgraph "IAM"
            Role[Lambda Execution Role]
        end
    end
    
    Client[Frontend Client] --> APIGW
    APIGW --> LF
    LF --> S3B
    Role -.-> LF
    Role -.-> S3B
```

## Components and Interfaces

### 1. API Gateway REST API

- **Endpoint**: `GET /audio/random`
- **Integration Type**: Lambda Proxy Integration
- **CORS**: Enabled for cross-origin requests
- **Response Format**: JSON

### 2. Lambda Function

**Runtime**: Node.js 20.x or Python 3.12

**Handler Interface**:
```typescript
interface LambdaEvent {
  httpMethod: string;
  path: string;
  headers: Record<string, string>;
  queryStringParameters?: Record<string, string>;
}

interface LambdaResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

type Handler = (event: LambdaEvent) => Promise<LambdaResponse>;
```

**Environment Variables**:
- `S3_BUCKET_NAME`: Name of the S3 bucket containing audio files
- `S3_PREFIX`: (Optional) Prefix/folder path to filter objects

### 3. Audio File Filter

**Supported Extensions**: `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a`

**Filter Interface**:
```typescript
function filterAudioFiles(objects: S3Object[]): S3Object[];
function isAudioFile(key: string): boolean;
```

### 4. Random Selection

**Interface**:
```typescript
function selectRandomAudioFile(audioFiles: S3Object[]): S3Object;
```

## Data Models

### Success Response

```typescript
interface AudioFileResponse {
  bucket: string;
  key: string;
  filename: string;
}
```

**Example**:
```json
{
  "bucket": "my-audio-bucket",
  "key": "music/song.mp3",
  "filename": "song.mp3"
}
```

### Error Response

```typescript
interface ErrorResponse {
  error: string;
}
```

**Example**:
```json
{
  "error": "No audio files found in the bucket"
}
```

### S3 Object (Internal)

```typescript
interface S3Object {
  Key: string;
  Size: number;
  LastModified: Date;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, the following correctness properties have been identified:

### Property 1: Random selection returns a member of the input list

*For any* non-empty list of audio files, the randomly selected file SHALL be a member of that list.

**Validates: Requirements 1.3**

### Property 2: Audio filter only returns valid audio extensions

*For any* list of S3 objects, the filter function SHALL return only objects whose keys end with a valid audio extension (.mp3, .wav, .ogg, .flac, .m4a).

**Validates: Requirements 2.1**

### Property 3: Audio filter is case-insensitive

*For any* file key with an audio extension in any case variation (e.g., .MP3, .Mp3, .mp3), the filter function SHALL include that file in the results.

**Validates: Requirements 2.2**

### Property 4: Response serialization round-trip

*For any* valid AudioFileResponse object, serializing to JSON and then deserializing SHALL produce an equivalent object.

**Validates: Requirements 2.3, 2.4**

### Property 5: Success response contains required fields

*For any* successful response, the JSON body SHALL contain `bucket`, `key`, and `filename` fields with non-empty string values.

**Validates: Requirements 1.4**

### Property 6: Error response contains error field

*For any* error response (status code >= 400), the JSON body SHALL contain an `error` field with a non-empty string value.

**Validates: Requirements 3.4**

### Property 7: CORS headers present in all responses

*For any* response from the Lambda function, the headers SHALL include `Access-Control-Allow-Origin`.

**Validates: Requirements 1.5**

## Error Handling

| Scenario | Status Code | Error Message |
|----------|-------------|---------------|
| No audio files in bucket | 404 | "No audio files found in the bucket" |
| S3 access error | 500 | "Failed to access storage service" |
| Unexpected error | 500 | "Internal server error" |

### Error Handling Flow

```mermaid
flowchart TD
    A[Lambda Invoked] --> B{List S3 Objects}
    B -->|Success| C{Filter Audio Files}
    B -->|AccessDenied| D[500: Storage access error]
    B -->|NoSuchBucket| D
    C --> E{Audio files found?}
    E -->|Yes| F[Random Selection]
    E -->|No| G[404: No audio files found]
    F --> H{Selection successful?}
    H -->|Yes| I[200: Return file location]
    H -->|No| J[500: Internal server error]
```

## Testing Strategy

### Unit Testing

Unit tests will verify specific examples and edge cases:

1. **Filter function tests**:
   - Filter correctly identifies audio files
   - Filter excludes non-audio files
   - Filter handles empty list
   - Filter handles mixed file types

2. **Response builder tests**:
   - Success response has correct structure
   - Error response has correct structure
   - CORS headers are included

3. **Edge case tests**:
   - Empty bucket returns 404
   - Single file in bucket works correctly

### Property-Based Testing

Property-based tests will use **fast-check** (for Node.js/TypeScript) to verify universal properties:

1. **Property 1**: Random selection membership
   - Generate arbitrary non-empty lists of audio file objects
   - Verify selected file is always in the input list

2. **Property 2**: Audio filter correctness
   - Generate arbitrary lists of S3 objects with various extensions
   - Verify all returned objects have valid audio extensions

3. **Property 3**: Case-insensitive filtering
   - Generate audio extensions with random case variations
   - Verify filter accepts all case variations

4. **Property 4**: JSON round-trip
   - Generate arbitrary AudioFileResponse objects
   - Verify serialize then deserialize produces equivalent object

5. **Property 5-7**: Response structure properties
   - Generate arbitrary valid inputs
   - Verify response structure invariants hold

**Test Configuration**:
- Minimum 100 iterations per property test
- Each property test tagged with: `**Feature: random-audio-api, Property {N}: {description}**`

### Integration Testing

Integration tests will verify end-to-end behavior:

1. Deploy to test environment
2. Invoke API endpoint
3. Verify response format and status codes
4. Verify S3 interaction works correctly

## Infrastructure (AWS CDK)

The infrastructure will be defined using AWS CDK with the following resources:

1. **Lambda Function**:
   - Runtime: Node.js 20.x
   - Memory: 256 MB
   - Timeout: 10 seconds
   - Environment variables for S3 configuration

2. **API Gateway REST API**:
   - Single GET endpoint at `/audio/random`
   - Lambda proxy integration
   - CORS enabled

3. **IAM Role**:
   - `s3:ListBucket` permission on the audio bucket
   - `s3:GetObject` permission on bucket objects (for future presigned URL support)

4. **S3 Bucket** (optional):
   - Can use existing bucket or create new one
   - Configured via environment variable
