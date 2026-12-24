import AccountLayout from '@/features/account/ui/AccountLayout';
import { POLICIES } from '@/shared/content/terms';
import styles from './AccountPolicyPage.module.css';

export default function AccountPolicyPage({ kind }: { kind: 'terms' | 'privacy' }) {
  const policy = POLICIES[kind];
  return <AccountLayout title={policy.title} hasTabBar>
    <article className={`${styles.content} ${kind === 'privacy' ? styles.privacy : ''}`}>
      {policy.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}
    </article>
  </AccountLayout>;
}
