# Random Audio API

API Gateway endpoint that invokes a Lambda function to randomly select an audio file from an S3 bucket based on animal type.

## Features

- Returns a random audio file from S3 based on animal parameter
- Supports three animal types: `dog`, `cat`, `hamster`
- Filters for valid audio file formats (mp3, wav, ogg, flac, m4a)
- CORS-enabled for web applications

## API Usage

### Endpoint

```
GET /audio/random?animal={animal_type}
```

### Parameters

- `animal` (required): The type of animal. Valid values: `dog`, `cat`, `hamster`

### Example Requests

```bash
# Get a random dog audio file
curl "https://your-api-url.amazonaws.com/prod/audio/random?animal=dog"

# Get a random cat audio file
curl "https://your-api-url.amazonaws.com/prod/audio/random?animal=cat"

# Get a random hamster audio file
curl "https://your-api-url.amazonaws.com/prod/audio/random?animal=hamster"
```

### Success Response

```json
{
  "bucket": "my-audio-bucket",
  "key": "dog/bark-01.mp3",
  "filename": "bark-01.mp3"
}
```

### Error Responses

**Missing animal parameter:**
```json
{
  "error": "Missing required parameter: animal. Valid values: dog, cat, hamster"
}
```

**Invalid animal:**
```json
{
  "error": "Invalid animal: bird. Valid values: dog, cat, hamster"
}
```

**No audio files found:**
```json
{
  "error": "No audio files found for animal: dog"
}
```

## S3 Bucket Structure

The API expects audio files to be organized in the S3 bucket by animal type:

```
my-audio-bucket/
├── dog/
│   ├── bark-01.mp3
│   ├── bark-02.wav
│   └── howl.mp3
├── cat/
│   ├── meow-01.mp3
│   ├── meow-02.mp3
│   └── purr.wav
└── hamster/
    ├── squeak-01.mp3
    └── squeak-02.wav
```

## Deployment

### Prerequisites

- AWS CLI configured
- Node.js 20.x or later
- AWS CDK CLI installed

### Deploy with CDK

```bash
# Install dependencies
npm install
cd infra && npm install && cd ..

# Build the Lambda function
npm run build

# Deploy the stack
cd infra
cdk deploy --context audioBucketName=your-bucket-name
```

### Environment Variables

- `S3_BUCKET_NAME`: The name of the S3 bucket containing audio files
- `S3_PREFIX`: Optional prefix/folder path (default: empty)

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## License

MIT
