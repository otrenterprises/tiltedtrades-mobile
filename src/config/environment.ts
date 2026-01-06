/**
 * Environment configuration for TiltedTrades Mobile
 */

interface EnvironmentConfig {
  api: {
    baseUrl: string;
    region: string;
  };
  cognito: {
    userPoolId: string;
    clientId: string;
    identityPoolId?: string;
  };
  s3: {
    bucketName: string;
    region: string;
  };
  isDevelopment: boolean;
  isProduction: boolean;
}

export const config: EnvironmentConfig = {
  api: {
    baseUrl: "https://meg38vpdz4.execute-api.us-east-1.amazonaws.com/v1",
    region: "us-east-1",
  },
  cognito: {
    userPoolId: "us-east-1_2iP2Neigs",
    clientId: "7j59r6as09dbekucllne6jkjsh",
  },
  s3: {
    bucketName: "tiltedtrades-files",
    region: "us-east-1",
  },
  isDevelopment: __DEV__,
  isProduction: !__DEV__,
};

export default config;
