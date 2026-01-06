/**
 * AWS Amplify Configuration for TiltedTrades Mobile
 */

import { Amplify, type ResourcesConfig } from "aws-amplify";
import config from "./environment";

export function configureAmplify(): void {
  const awsConfig: ResourcesConfig = {
    Auth: {
      Cognito: {
        userPoolId: config.cognito.userPoolId,
        userPoolClientId: config.cognito.clientId,
      },
    },
  };

  Amplify.configure(awsConfig);
}

export default configureAmplify;
