import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface RandomAudioApiStackProps extends cdk.StackProps {
  /**
   * Name of the S3 bucket containing audio files.
   * If not provided, uses the S3_BUCKET_NAME context variable or creates a new bucket.
   */
  audioBucketName?: string;

  /**
   * Optional prefix/folder path to filter S3 objects.
   */
  s3Prefix?: string;
}

export class RandomAudioApiStack extends cdk.Stack {
  public readonly api: apigateway.RestApi;
  public readonly lambdaFunction: lambda.Function;

  constructor(scope: Construct, id: string, props?: RandomAudioApiStackProps) {
    super(scope, id, props);

    // Get bucket name from props, context, or create a new bucket
    const bucketName = props?.audioBucketName ?? this.node.tryGetContext('audioBucketName');
    const s3Prefix = props?.s3Prefix ?? this.node.tryGetContext('s3Prefix') ?? '';

    // Reference existing bucket or create placeholder for bucket name
    let audioBucket: s3.IBucket | undefined;
    let audioBucketArn: string;

    if (bucketName) {
      audioBucket = s3.Bucket.fromBucketName(this, 'AudioBucket', bucketName);
      audioBucketArn = audioBucket.bucketArn;
    } else {
      // Create a new bucket if no bucket name is provided
      const newBucket = new s3.Bucket(this, 'AudioBucket', {
        removalPolicy: cdk.RemovalPolicy.RETAIN,
        blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      });
      audioBucket = newBucket;
      audioBucketArn = newBucket.bucketArn;
    }

    // Create IAM role for Lambda with least privilege access (Requirement 4.1)
    const lambdaRole = new iam.Role(this, 'RandomAudioLambdaRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      description: 'Execution role for Random Audio Lambda function',
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    // Grant S3 permissions with least privilege (Requirement 4.1)
    lambdaRole.addToPolicy(new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['s3:ListBucket'],
      resources: [audioBucketArn],
    }));

    lambdaRole.addToPolicy(new iam.PolicyStatement({
      effect: iam.Effect.ALLOW,
      actions: ['s3:GetObject'],
      resources: [`${audioBucketArn}/*`],
    }));


    // Create Lambda function (Requirements 4.3)
    this.lambdaFunction = new lambda.Function(this, 'RandomAudioFunction', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '..', 'dist')),
      role: lambdaRole,
      memorySize: 256,
      timeout: cdk.Duration.seconds(10),
      description: 'Randomly selects an audio file from S3 bucket',
      environment: {
        S3_BUCKET_NAME: audioBucket?.bucketName ?? '',
        S3_PREFIX: s3Prefix,
      },
    });

    // Create API Gateway REST API (Requirements 1.1, 4.2)
    this.api = new apigateway.RestApi(this, 'RandomAudioApi', {
      restApiName: 'Random Audio API',
      description: 'API for randomly selecting audio files from S3',
      deployOptions: {
        stageName: 'prod',
      },
      // Enable CORS (Requirement 1.5)
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: ['GET', 'OPTIONS'],
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    // Create /audio resource
    const audioResource = this.api.root.addResource('audio');

    // Create /audio/random endpoint with Lambda proxy integration (Requirement 4.2)
    const randomResource = audioResource.addResource('random');
    randomResource.addMethod('GET', new apigateway.LambdaIntegration(this.lambdaFunction, {
      proxy: true,
    }));


    // Stack outputs
    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: this.api.url,
      description: 'API Gateway endpoint URL',
    });

    new cdk.CfnOutput(this, 'RandomAudioEndpoint', {
      value: `${this.api.url}audio/random`,
      description: 'Random audio endpoint URL',
    });

    new cdk.CfnOutput(this, 'LambdaFunctionArn', {
      value: this.lambdaFunction.functionArn,
      description: 'Lambda function ARN',
    });

    if (audioBucket) {
      new cdk.CfnOutput(this, 'AudioBucketName', {
        value: audioBucket.bucketName,
        description: 'S3 bucket name for audio files',
      });
    }
  }
}
