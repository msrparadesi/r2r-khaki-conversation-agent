import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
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
export declare class RandomAudioApiStack extends cdk.Stack {
    readonly api: apigateway.RestApi;
    readonly lambdaFunction: lambda.Function;
    constructor(scope: Construct, id: string, props?: RandomAudioApiStackProps);
}
