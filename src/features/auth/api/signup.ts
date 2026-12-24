import { apiRequest } from '@/shared/api/client';

export type SignupPayload = {
  email: string;
  password: string;
  nickname: string;
  isTermsAgreed: boolean;
  isPrivacyAgreed: boolean;
  isMarketingAgreed: boolean;
};

export type SignupResponse = {
  accessToken: string;
  refreshToken: string;
};

/** POST /auth/email-codes 응답. 인증번호 만료 시각(5분)과 다시 받을 수 있는 시각(60초) */
export type EmailCodeSendResponse = {
  expiresAt: string;
  resendAvailableAt: string;
};

export function requestEmailCode(email: string): Promise<EmailCodeSendResponse> {
  return apiRequest<EmailCodeSendResponse>('/auth/email-codes', {
    method: 'POST', body: { email }, isAuthRequired: false,
  });
}

export function verifyEmailCode(email: string, code: string): Promise<void> {
  return apiRequest<void>('/auth/email-codes/verify', {
    method: 'POST', body: { email, code }, isAuthRequired: false,
  });
}

export function signup(payload: SignupPayload): Promise<SignupResponse> {
  return apiRequest<SignupResponse>('/auth/signup', {
    method: 'POST', body: payload, isAuthRequired: false,
  });
}
