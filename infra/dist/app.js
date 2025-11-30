#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { RandomAudioApiStack } from './random-audio-api-stack.js';
const app = new cdk.App();
new RandomAudioApiStack(app, 'RandomAudioApiStack', {
    description: 'Random Audio API - API Gateway + Lambda for random audio file selection from S3',
    env: {
        account: process.env.CDK_DEFAULT_ACCOUNT,
        region: process.env.CDK_DEFAULT_REGION,
    },
});
//# sourceMappingURL=app.js.map