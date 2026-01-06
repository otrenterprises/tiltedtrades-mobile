/**
 * Authentication Service for TiltedTrades Mobile
 * Uses AWS Amplify v6 with Cognito
 */

import {
  signIn as amplifySignIn,
  signUp as amplifySignUp,
  confirmSignUp as amplifyConfirmSignUp,
  signOut as amplifySignOut,
  resetPassword as amplifyResetPassword,
  confirmResetPassword as amplifyConfirmResetPassword,
  getCurrentUser,
  fetchAuthSession,
  resendSignUpCode,
} from "aws-amplify/auth";
import type {
  User,
  SignInParams,
  SignUpParams,
  ConfirmSignUpParams,
  ResetPasswordParams,
  ConfirmResetPasswordParams,
} from "@/types/auth/auth.types";
import { AuthError, AuthErrorCode } from "@/types/auth/auth.types";

const mapAmplifyError = (error: unknown): AuthError => {
  const err = error as { name?: string; message?: string };
  const code = err.name || AuthErrorCode.UNKNOWN_ERROR;
  const message = err.message || "An unknown error occurred";
  return new AuthError(message, code);
};

export const authService = {
  async signIn({ email, password }: SignInParams): Promise<User> {
    try {
      // Check if already authenticated
      try {
        const currentUser = await getCurrentUser();
        if (currentUser) {
          await amplifySignOut();
        }
      } catch {
        // Not authenticated, proceed with sign in
      }

      const result = await amplifySignIn({ username: email, password });

      if (result.isSignedIn) {
        return this.getCurrentUser();
      }

      throw new AuthError("Sign in incomplete", AuthErrorCode.UNKNOWN_ERROR);
    } catch (error) {
      throw mapAmplifyError(error);
    }
  },

  async signUp({ email, password, username }: SignUpParams): Promise<void> {
    try {
      await amplifySignUp({
        username: email,
        password,
        options: {
          userAttributes: {
            email,
            ...(username && { preferred_username: username }),
          },
        },
      });
    } catch (error) {
      throw mapAmplifyError(error);
    }
  },

  async confirmSignUp({ email, code }: ConfirmSignUpParams): Promise<User> {
    try {
      await amplifyConfirmSignUp({ username: email, confirmationCode: code });
      return this.getCurrentUser();
    } catch (error) {
      throw mapAmplifyError(error);
    }
  },

  async signOut(): Promise<void> {
    try {
      await amplifySignOut();
    } catch (error) {
      throw mapAmplifyError(error);
    }
  },

  async resetPassword({ email }: ResetPasswordParams): Promise<void> {
    try {
      await amplifyResetPassword({ username: email });
    } catch (error) {
      throw mapAmplifyError(error);
    }
  },

  async confirmResetPassword({
    email,
    code,
    newPassword,
  }: ConfirmResetPasswordParams): Promise<void> {
    try {
      await amplifyConfirmResetPassword({
        username: email,
        confirmationCode: code,
        newPassword,
      });
    } catch (error) {
      throw mapAmplifyError(error);
    }
  },

  async resendConfirmationCode(email: string): Promise<void> {
    try {
      await resendSignUpCode({ username: email });
    } catch (error) {
      throw mapAmplifyError(error);
    }
  },

  async getCurrentUser(): Promise<User> {
    try {
      const user = await getCurrentUser();

      return {
        userId: user.userId,
        email: user.signInDetails?.loginId || "",
        emailVerified: true,
        username: user.username,
      };
    } catch (error) {
      throw mapAmplifyError(error);
    }
  },

  async isAuthenticated(): Promise<boolean> {
    try {
      await getCurrentUser();
      return true;
    } catch {
      return false;
    }
  },

  async getAccessToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession();
      return session.tokens?.accessToken?.toString() || null;
    } catch {
      return null;
    }
  },

  async getIdToken(): Promise<string | null> {
    try {
      const session = await fetchAuthSession();
      return session.tokens?.idToken?.toString() || null;
    } catch {
      return null;
    }
  },
};

export default authService;
