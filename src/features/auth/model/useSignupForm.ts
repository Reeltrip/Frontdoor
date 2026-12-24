import { useEffect, useState } from 'react';
import { requestEmailCode, verifyEmailCode, type EmailCodeSendResponse } from '@/features/auth/api/signup';
import { formatRemaining, remainingMs } from '@/features/auth/lib/codeTimer';
import { saveSignupDraft } from './signupDraft';

export type SignupStep = 'email' | 'code' | 'password';

export const SIGNUP_STEPS: SignupStep[] = ['email', 'code', 'password'];
export const CODE_LENGTH = 6;
export const PASSWORD_MIN_LENGTH = 8;

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export function isValidPassword(password: string): boolean {
  return password.length >= PASSWORD_MIN_LENGTH && /[A-Za-z]/.test(password) && /\d/.test(password);
}

export function useSignupForm(onSuccess: () => void) {
  const [step, setStep] = useState<SignupStep>('email');
  const [email, setEmailValue] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [isCodeFailed, setIsCodeFailed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [codeTimes, setCodeTimes] = useState<EmailCodeSendResponse>();
  const [now, setNow] = useState(() => Date.now());

  // 인증번호 단계에서만 1초마다 남은 시간을 다시 그려요
  useEffect(() => {
    if (step !== 'code') return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const codeRemainingMs = remainingMs(codeTimes?.expiresAt, now);
  // 응답 시각이 없으면(예전 서버) 만료로 막지 않아요
  const isCodeExpired = Boolean(codeTimes) && codeRemainingMs === 0;
  const canResendCode = !isBusy && remainingMs(codeTimes?.resendAvailableAt, now) === 0;

  const canNext = !isBusy && {
    email: EMAIL_PATTERN.test(email.trim()),
    code: code.length === CODE_LENGTH && !isCodeExpired,
    password: isValidPassword(password),
  }[step];

  const setEmail = (value: string) => {
    setEmailValue(value);
    setCode('');
    setErrorMessage('');
    setIsCodeFailed(false);
  };

  const handleCodeChange = (value: string) => {
    setCode(value);
    setIsCodeFailed(false);
    setErrorMessage('');
  };

  const goBack = (onFirstStepBack: () => void) => {
    const index = SIGNUP_STEPS.indexOf(step);
    if (index === 0) onFirstStepBack();
    else setStep(SIGNUP_STEPS[index - 1]);
  };

  const handleSubmit = async () => {
    if (!canNext) return;
    setErrorMessage('');
    setIsBusy(true);
    try {
      if (step === 'email') {
        setCodeTimes(await requestEmailCode(email.trim()));
        setNow(Date.now());
        setStep('code');
      } else if (step === 'code') {
        try {
          await verifyEmailCode(email.trim(), code);
          setStep('password');
        } catch (error) {
          setErrorMessage(error instanceof Error ? error.message : '인증번호를 확인하지 못했어요.');
          setIsCodeFailed(true);
        }
      } else {
        saveSignupDraft({ email: email.trim(), password });
        onSuccess();
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : '요청을 완료하지 못했어요.');
    } finally {
      setIsBusy(false);
    }
  };

  const resendCode = async () => {
    if (!canResendCode) return;
    setErrorMessage('');
    setIsBusy(true);
    try {
      setCodeTimes(await requestEmailCode(email.trim()));
      setNow(Date.now());
      setCode('');
      setIsCodeFailed(false);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : '인증번호를 다시 보내지 못했어요.');
    } finally {
      setIsBusy(false);
    }
  };

  const retryCode = () => {
    setIsCodeFailed(false);
    setCode('');
    setErrorMessage('');
  };

  return {
    step,
    email,
    setEmail,
    code,
    handleCodeChange,
    password,
    setPassword,
    canNext,
    isCodeFailed,
    retryCode,
    codeRemainingText: codeTimes ? formatRemaining(codeRemainingMs) : undefined,
    isCodeExpired,
    canResendCode,
    resendCode,
    goBack,
    handleSubmit,
    isBusy,
    errorMessage,
  };
}
