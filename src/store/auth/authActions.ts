import { createAsyncThunk } from '@reduxjs/toolkit';
import { AuthService } from './authService';
import type {
  LoginPayload,
  LoginResponse,
  MfaRequiredResponse,
  MfaVerificationPayload,
  ResetPasswordPayload,
  ResetPasswordResponse,
  AvailabilityPayload,
  ProfileResponse,
  ApiErrorResponse,
  SetActiveAccountPayload,
  SsoAuthPayload,
  SsoAuthResponse,
} from './authTypes';
import { handleApiError } from './authUtils';
import I18n from '@/i18n';

const createAuthThunk = <TResponse, TPayload>(
  type: string,
  handler: (payload: TPayload) => Promise<TResponse>,
  errorMessage?: string,
) => {
  return createAsyncThunk<TResponse, TPayload, { rejectValue: ApiErrorResponse }>(
    type,
    async (payload, { rejectWithValue }) => {
      console.log(`🔄 [AUTH ACTION] ${type} started`, {
        payload: type.includes('login') ? { email: (payload as any)?.email } : payload,
        timestamp: new Date().toISOString(),
      });

      try {
        const result = await handler(payload);
        console.log(`✅ [AUTH ACTION] ${type} succeeded`, {
          timestamp: new Date().toISOString(),
        });
        return result;
      } catch (error) {
        console.error(`❌ [AUTH ACTION] ${type} failed`, {
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString(),
        });
        return rejectWithValue(handleApiError(error, errorMessage));
      }
    },
  );
};
export const authActions = {
  login: createAuthThunk<LoginResponse | MfaRequiredResponse, LoginPayload>(
    'auth/login',
    AuthService.login,
    I18n.t('ERRORS.AUTH'),
  ),

  verifyMfa: createAuthThunk<LoginResponse, MfaVerificationPayload>(
    'auth/verifyMfa',
    AuthService.verifyMfa,
    I18n.t('ERRORS.AUTH'),
  ),

  getProfile: createAuthThunk<ProfileResponse, void>('auth/getProfile', () =>
    AuthService.getProfile(),
  ),

  resetPassword: createAuthThunk<ResetPasswordResponse, ResetPasswordPayload>(
    'auth/resetPassword',
    AuthService.resetPassword,
  ),

  updateAvailability: createAuthThunk<ProfileResponse, AvailabilityPayload>(
    'auth/updateAvailability',
    AuthService.updateAvailability,
  ),

  setActiveAccount: createAuthThunk<ProfileResponse, SetActiveAccountPayload>(
    'auth/setActiveAccount',
    AuthService.setActiveAccount,
  ),

  loginWithSso: createAuthThunk<SsoAuthResponse, SsoAuthPayload>(
    'auth/loginWithSso',
    AuthService.loginWithSso,
    I18n.t('ERRORS.AUTH'),
  ),
};
