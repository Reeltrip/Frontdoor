// 가입 화면 약관 보기와 마이 > 이용약관·개인정보처리방침이 같이 쓰는 약관 본문이에요.
// 이용약관·개인정보 본문은 마이 화면(AccountPolicyPage)에 있던 문구를 그대로 옮겼어요.
// 마케팅 정보 수신 동의 본문은 아직 없어서 자리표시 문구예요. 확정되면 여기만 고치면 돼요.

export type PolicyKind = 'terms' | 'privacy' | 'marketing';

export type PolicySection = {
  heading: string;
  /** 줄바꿈은 \n으로 적어요 (화면에서 pre-wrap으로 그려요) */
  body: string;
};

export type Policy = {
  title: string;
  sections: PolicySection[];
  /** true면 본문이 아직 확정되지 않은 자리표시예요 */
  isPlaceholder: boolean;
};

export const POLICY_PLACEHOLDER_TEXT = '약관 본문 준비 중';

export const POLICIES: Record<PolicyKind, Policy> = {
  terms: {
    title: '서비스 이용약관',
    isPlaceholder: false,
    sections: [
      {
        heading: '제1조 (목적)',
        body: '본 약관은 Wayvi가 제공하는 제반 서비스의 이용과 관련하여 회사와 회원과의 권리, 의무 및 책임사항, 기타 필요한 사항을\n규정함을 목적으로 합니다.',
      },
      {
        heading: '제2조 (정의)',
        body: '1. "서비스"라 함은 구현되는 단말기와 상관없이 "회원"이 이용할 수 있는 Wayvi 관련 제반 서비스를 의미합니다.\n 2. "회원"이라 함은 회사의 "서비스"에 접속하여 본 약관에 따라 "회사"와 이용계약을 체결하고 "회사"가 제공하는 "서비스"를 이용하는 고객을 말합니다.',
      },
    ],
  },
  privacy: {
    title: '개인정보처리방침',
    isPlaceholder: false,
    sections: [
      {
        heading: '1. 수집하는 개인정보 항목',
        body: '회사는 회원가입, 원활한 고객상담, 각종 서비스의 제공을 위해 최초 회원가입 당시 아래와 같은 개인정보를 수집하고 있습니다.\n - 필수항목: 이메일 주소, 비밀번호, 닉네임',
      },
      {
        heading: '2. 개인정보 수집 및 이용 목적',
        body: '회사는 수집한 개인정보를 다음의 목적을 위해 활용합니다.\n - 서비스 제공에 관한 계약 이행 및 콘텐츠 제공\n - 회원 관리 및 본인 확인',
      },
    ],
  },
  marketing: {
    title: '마케팅 정보 수신 동의',
    isPlaceholder: true,
    sections: [{ heading: '', body: POLICY_PLACEHOLDER_TEXT }],
  },
};
