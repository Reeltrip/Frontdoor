import { useState, type SyntheticEvent } from 'react';
import { useNavigate } from 'react-router';
import AuthStepLayout from '@/features/auth/ui/AuthStepLayout';
import AuthInput from '@/features/auth/ui/AuthInput';
import PolicySheet from '@/features/auth/ui/PolicySheet';
import { NICKNAME_MAX_LENGTH, useNicknameForm } from '@/features/auth/model/useNicknameForm';
import Button from '@/shared/components/Button';
import type { PolicyKind } from '@/shared/content/terms';
import styles from './NicknamePage.module.css';

export default function NicknamePage() {
  const navigate = useNavigate();
  const {
    nickname,
    setNickname,
    handleSubmit,
    errorMessage,
    isSubmitting,
    canSubmit,
    isTermsAgreed,
    setIsTermsAgreed,
    isPrivacyAgreed,
    setIsPrivacyAgreed,
    isMarketingAgreed,
    setIsMarketingAgreed,
  } = useNicknameForm(() => navigate('/welcome', { replace: true }));
  const [viewingPolicy, setViewingPolicy] = useState<PolicyKind | null>(null);

  const handleFormSubmit = (event: SyntheticEvent) => {
    event.preventDefault();
    void handleSubmit();
  };

  return (
    <form onSubmit={handleFormSubmit}>
      <AuthStepLayout
        title="안녕하세요, 웨이비입니다!"
        description="앞으로 불러드릴 이름을 알려주세요!"
        hasLoginLink={false}
        action={<Button type="submit" disabled={!canSubmit}>{isSubmitting ? '가입 중' : '시작하기'}</Button>}
      >
        <AuthInput
          variant="underline"
          value={nickname}
          onChange={setNickname}
          placeholder="닉네임 입력"
          maxLength={NICKNAME_MAX_LENGTH}
          autoComplete="nickname"
          autoFocus
          errorMessage={errorMessage}
        />
        <section className={styles.consents} aria-label="약관 동의">
          <div className={styles.consentRow}>
            <label><input type="checkbox" checked={isTermsAgreed} onChange={(event) => setIsTermsAgreed(event.target.checked)} /> 이용약관 동의 (필수)</label>
            <ViewButton label="이용약관" onClick={() => setViewingPolicy('terms')} />
          </div>
          <div className={styles.consentRow}>
            <label><input type="checkbox" checked={isPrivacyAgreed} onChange={(event) => setIsPrivacyAgreed(event.target.checked)} /> 개인정보 수집 및 이용 동의 (필수)</label>
            <ViewButton label="개인정보 수집 및 이용" onClick={() => setViewingPolicy('privacy')} />
          </div>
          <div className={styles.consentRow}>
            <label><input type="checkbox" checked={isMarketingAgreed} onChange={(event) => setIsMarketingAgreed(event.target.checked)} /> 마케팅 정보 수신 동의 (선택)</label>
            <ViewButton label="마케팅 정보 수신" onClick={() => setViewingPolicy('marketing')} />
          </div>
        </section>
      </AuthStepLayout>
      {viewingPolicy && <PolicySheet kind={viewingPolicy} onClose={() => setViewingPolicy(null)} />}
    </form>
  );
}

// label 밖에 둬서 눌러도 체크가 바뀌지 않고, type="button"이라 가입 폼도 제출하지 않아요
function ViewButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className={styles.viewButton} aria-label={`${label} 전문 보기`} onClick={onClick}>보기</button>;
}
