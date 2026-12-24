import type { SyntheticEvent } from 'react';
import { useNavigate } from 'react-router';
import AuthStepLayout from '@/features/auth/ui/AuthStepLayout';
import AuthInput from '@/features/auth/ui/AuthInput';
import CodeInput from '@/features/auth/ui/CodeInput';
import Button from '@/shared/components/Button';
import ConfirmModal from '@/shared/components/ConfirmModal';
import { useSignupForm } from '@/features/auth/model/useSignupForm';
import styles from './SignupPage.module.css';

const STEP_TEXT = {
  email: { title: '회원가입을 위한\n이메일을 알려주세요' },
  code: {
    title: '인증번호를 입력하세요',
    // 서버 유효시간(5분)과 같아요
    description: '전송된 인증번호는 5분 안에 만료돼요.',
  },
  password: {
    title: '웨이비에서 사용할\n비밀번호를 입력해주세요',
    description: '영문과 숫자를 포함해 8자 이상 입력해주세요.',
  },
} as const;

export default function SignupPage() {
  const navigate = useNavigate();
  const {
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
    codeRemainingText,
    isCodeExpired,
    canResendCode,
    resendCode,
    goBack,
    handleSubmit,
    isBusy,
    errorMessage,
  } = useSignupForm(() => navigate('/signup/nickname'));

  const handleFormSubmit = (event: SyntheticEvent) => {
    event.preventDefault();
    void handleSubmit();
  };

  const text = STEP_TEXT[step];
  const description = errorMessage || ('description' in text ? text.description : undefined);

  return (
    <form onSubmit={handleFormSubmit}>
      <AuthStepLayout
        key={step}
        onBack={() => goBack(() => navigate(-1))}
        title={text.title}
        description={description}
        action={
          <Button type="submit" disabled={!canNext}>
            {isBusy ? '확인 중' : step === 'email' ? '인증번호 받기' : step === 'code' ? '인증하기' : '다음'}
          </Button>
        }
      >
        {step === 'email' && (
          <AuthInput
            variant="underline"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="이메일 주소"
            autoComplete="email"
            autoFocus
          />
        )}
        {step === 'code' && (
          <>
            <CodeInput value={code} onChange={handleCodeChange} hasError={isCodeFailed} />
            <div className={styles.codeTimer}>
              {codeRemainingText && (
                <p className={isCodeExpired ? styles.expired : styles.remaining} role="timer" aria-live="off">
                  {isCodeExpired ? '인증 시간이 지났어요. 인증번호를 다시 받아 주세요.' : `남은 시간 ${codeRemainingText}`}
                </p>
              )}
              <button type="button" className={styles.resendButton} onClick={() => void resendCode()} disabled={!canResendCode}>
                인증번호 다시 받기
              </button>
            </div>
          </>
        )}
        {step === 'password' && (
          <AuthInput
            variant="underline"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="비밀번호 입력"
            autoComplete="new-password"
            autoFocus
          />
        )}
      </AuthStepLayout>

      <ConfirmModal
        isOpen={isCodeFailed}
        icon="alert"
        title="본인 인증에 실패했어요"
        description={errorMessage || '인증번호를 확인하고 다시 시도해주세요.'}
        cancelLabel="그만두기"
        confirmLabel="다시 입력"
        onCancel={() => navigate('/')}
        onConfirm={retryCode}
        isDismissible={false}
      />
    </form>
  );
}
