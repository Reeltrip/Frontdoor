import { useEffect, useId } from 'react';
import handleIcon from '@/shared/assets/icons/sheet-handle.svg';
import Button from '@/shared/components/Button';
import { POLICIES, type PolicyKind } from '@/shared/content/terms';
import styles from './PolicySheet.module.css';

type PolicySheetProps = {
  kind: PolicyKind;
  onClose: () => void;
  /** 화면 위에 띄우지 않고 그 자리에 그릴 때 (컴포넌트 테스트 페이지용) */
  isInline?: boolean;
};

// 가입 화면에서 약관 전문을 보는 바텀시트. 보기만 하고 동의 체크는 건드리지 않아요
export default function PolicySheet({ kind, onClose, isInline = false }: PolicySheetProps) {
  const titleId = useId();
  const policy = POLICIES[kind];

  useEffect(() => {
    if (isInline) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInline, onClose]);

  const sheet = (
    <section
      className={styles.sheet}
      role="dialog"
      aria-modal={!isInline}
      aria-labelledby={titleId}
      onClick={(event) => event.stopPropagation()}
    >
      <img src={handleIcon} alt="" className={styles.handle} />
      <h2 id={titleId} className={styles.title}>{policy.title}</h2>
      <article className={styles.body} tabIndex={0}>
        {policy.sections.map((section) => (
          <section key={section.heading || section.body}>
            {section.heading && <h3>{section.heading}</h3>}
            <p>{section.body}</p>
          </section>
        ))}
      </article>
      <Button size="md" className={styles.closeButton} onClick={onClose} autoFocus={!isInline}>닫기</Button>
    </section>
  );

  if (isInline) return sheet;

  return <div className={styles.backdrop} onClick={onClose}>{sheet}</div>;
}
