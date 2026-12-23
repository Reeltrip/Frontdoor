import { Link } from "react-router";
import type { ReactNode } from "react";
import Button from "@/shared/components/Button";
import ConfirmModal from "@/shared/components/ConfirmModal";
import {
  LoadingArc,
  LoadingBlob,
  LoadingSpinner,
} from "@/shared/components/Loading";
import {
  MapMarker,
  MapView,
  getLegKey,
  getRouteLegColorToken,
} from "@/shared/components/Map";
import PlaceCard from "@/features/place/ui/PlaceCard";
import PlaceCardCompact from "@/features/place/ui/PlaceCardCompact";
import CategoryChip from "@/features/place/ui/CategoryChip";
import type { Place } from "@/features/place/model/place.types";
import {
  CalendarDemo,
  CategoryFilterBarDemo,
  CategoryFilterDemo,
  CategoryDialDemo,
  CategoryWheelDemo,
  PlaceCarouselDemo,
  PlaceEditCardDemo,
  PlanTutorialDemo,
  ToastDemo,
  ChipDemo,
  ColorScale,
  DarkBox,
  LabeledInputDemo,
  LoadingSpeedDemo,
  ModalDemo,
  SegmentedButtonsDemo,
  TabBarDemo,
  TextFieldDemo,
} from "./DemoWidgets";
import sampleFood from "@/shared/assets/images/sample-food.png";
import sampleHotel from "@/shared/assets/images/sample-hotel.jpg";
import sampleDonut from "@/shared/assets/images/sample-donut.jpg";
import mapMarkerReferenceSmall from "./assets/map-marker-reference-small.png";
import mapMarkerReferenceLarge from "./assets/map-marker-reference-large.png";
import RecentCollectionCard from "@/features/source/ui/RecentCollectionCard";
import PlaceCardStrip from "@/features/place/ui/PlaceCardStrip";
import PlanMoreMenu from "@/features/plan/ui/PlanMoreMenu";
import PlanDeleteDialog from "@/features/plan/ui/PlanDeleteDialog";
import PolicySheet from "@/features/auth/ui/PolicySheet";

export type ComponentDemo = {
  /** 컴포넌트 이름 */
  name: string;
  /** 파일 위치. 예: shared/components/Button */
  path: string;
  description?: string;
  /** 상태별로 하나씩. 예: 기본, 비활성, 로딩 */
  variants: { label: string; render: () => ReactNode }[];
};

// 가짜 데이터: 피그마 카드에 들어간 예시 그대로
const FOOD_PLACE: Place = {
  id: "demo-food",
  category: "food",
  name: "하카타 잇소 (博多一双)",
  imageUrl: sampleFood,
  summary: ["하카타역 동쪽 도보 약 6~7분", "11:00~24:00"],
  tag: "¥960~980",
  reviewCount: 6500,
};

const HOTEL_PLACE: Place = {
  id: "demo-hotel",
  category: "accommodation",
  name: "JR 큐슈 호텔 블라썸 하카타 센트럴",
  imageUrl: sampleHotel,
  summary: ["하카타역 도보 약 2분"],
  tag: "공식 홈페이지 확인",
};

const DONUT_PLACE: Place = {
  id: "demo-donut",
  category: "food",
  name: "I'm donut? 후쿠오카 텐진점",
  imageUrl: sampleDonut,
  summary: [],
  address: "후쿠오카시 주오구 와타나베도리 5-24-30, 1층",
  tag: "¥220~240",
  reviewCount: 1806,
};

const LIME_SCALE = [
  "10",
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
];
const GRAY_SCALE = [
  "0",
  "50",
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
  "700",
  "800",
  "900",
];
const TYPE_SCALE = [
  "display",
  "h1",
  "h2",
  "h3",
  "body1",
  "body2",
  "button",
  "caption",
];

const noop = () => {};

export const componentDemos: ComponentDemo[] = [
  {
    name: "DesignTokens",
    path: "app/styles/index.css",
    description: "피그마 디자인시스템의 색·글자 크기",
    variants: [
      {
        label: "라임",
        render: () => <ColorScale name="lime" steps={LIME_SCALE} />,
      },
      {
        label: "회색",
        render: () => <ColorScale name="gray" steps={GRAY_SCALE} />,
      },
      {
        label: "글자",
        render: () => (
          <div style={{ width: "100%" }}>
            {TYPE_SCALE.map((type) => (
              <p key={type} className={`text-${type}`} style={{ margin: 0 }}>
                {type} 후쿠오카 여행
              </p>
            ))}
          </div>
        ),
      },
    ],
  },

  {
    name: "PlanTutorial",
    path: "features/plan/ui/PlanTutorial",
    description:
      "여행계획 튜토리얼 (피그마 S4-5c-2, S4-5c). 막을 누르면 닫혀요. 배경은 가짜예요",
    variants: [
      {
        label: "이 장소로 확정 (confirm)",
        render: () => <PlanTutorialDemo kind="confirm" />,
      },
      {
        label: "플랜 B 추가 (planB)",
        render: () => (
          <PlanTutorialDemo
            kind="planB"
            card={
              <PlaceCardStrip
                places={[FOOD_PLACE]}
                selectedId={FOOD_PLACE.id}
                onSelect={() => {}}
                isPlanCard
                isWide
                getNodeActions={() => ({
                  planBLabel: "플랜 B추가",
                  onPlanB: () => {},
                  onRemove: () => {},
                })}
              />
            }
          />
        ),
      },
    ],
  },

  {
    name: "PlanMoreMenu",
    path: "features/plan/ui/PlanMoreMenu",
    description:
      "여행목록 내 계획 ⋮ 메뉴. 보관함·카드 보기 ⋮ 메뉴와 같은 모양이에요. 공유받은 계획에는 그리지 않아요",
    variants: [
      {
        label: "닫힘",
        render: () => (
          <PlanMoreMenu
            planTitle="교토 당일치기"
            isOpen={false}
            onOpenChange={noop}
            onDelete={noop}
          />
        ),
      },
      {
        label: "메뉴 열림",
        render: () => (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "flex-start",
              width: 240,
              height: 100,
            }}
          >
            <PlanMoreMenu
              planTitle="교토 당일치기"
              isOpen
              onOpenChange={noop}
              onDelete={noop}
            />
          </div>
        ),
      },
      {
        label: "사진 위 (다가오는 여행 카드)",
        render: () => (
          <DarkBox>
            <PlanMoreMenu
              tone="photo"
              planTitle="오사카 여행"
              isOpen={false}
              onOpenChange={noop}
              onDelete={noop}
            />
          </DarkBox>
        ),
      },
    ],
  },

  {
    name: "PolicySheet",
    path: "features/auth/ui/PolicySheet",
    description:
      "가입 화면 약관 '보기'를 누르면 뜨는 전문 바텀시트. 본문은 shared/content/terms.ts 한 곳에서 가져와요",
    variants: [
      { label: "이용약관", render: () => <PolicySheet isInline kind="terms" onClose={noop} /> },
      { label: "개인정보 수집 및 이용", render: () => <PolicySheet isInline kind="privacy" onClose={noop} /> },
      { label: "마케팅 (본문 준비 중)", render: () => <PolicySheet isInline kind="marketing" onClose={noop} /> },
    ],
  },

  {
    name: "PlanDeleteDialog",
    path: "features/plan/ui/PlanDeleteDialog",
    description: "여행목록에서 선택한 여행계획을 삭제하기 전에 보여주는 확인 창",
    variants: [
      {
        label: "삭제 확인",
        render: () => (
          <PlanDeleteDialog
            isInline
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      {
        label: "삭제 중",
        render: () => (
          <PlanDeleteDialog
            isInline
            isPending
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      {
        label: "삭제 실패",
        render: () => (
          <PlanDeleteDialog
            isInline
            errorMessage="삭제하지 못했어요. 네트워크 연결을 확인해 주세요."
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
    ],
  },

  {
    name: "TabBar",
    path: "shared/components/TabBar",
    description: "하단에 떠 있는 메뉴. 눌러서 선택 이동 확인",
    variants: [
      { label: "목록 선택", render: () => <TabBarDemo initialTab="menu" /> },
      { label: "계획 선택", render: () => <TabBarDemo initialTab="plan" /> },
      { label: "마이 선택", render: () => <TabBarDemo initialTab="profile" /> },
      {
        label: "어두운 배경 (계획 선택)",
        render: () => <TabBarDemo initialTab="plan" theme="dark" />,
      },
    ],
  },
  {
    name: "Button",
    path: "shared/components/Button",
    variants: [
      { label: "기본", render: () => <Button>다음</Button> },
      { label: "비활성", render: () => <Button disabled>다음</Button> },
      {
        label: "모달용 (md)",
        render: () => (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 13,
              width: 310,
            }}
          >
            <Button variant="outline" size="md">
              직접 쓰기
            </Button>
            <Button size="md">불러오기</Button>
          </div>
        ),
      },
      {
        label: "어두운 화면 (glass) · 비활성",
        render: () => (
          <DarkBox>
            <Button variant="glass">생성하기</Button>
            <Button variant="glass" disabled>
              생성하기
            </Button>
          </DarkBox>
        ),
      },
    ],
  },
  {
    name: "SegmentedButtons",
    path: "shared/components/SegmentedButtons",
    description: "둘 중 하나 고르기. 눌러서 바꾸기 확인",
    variants: [{ label: "기본", render: () => <SegmentedButtonsDemo /> }],
  },
  {
    name: "LabeledInput",
    path: "shared/components/LabeledInput",
    description: "어두운 화면용 제목 + 입력칸. 눌러서 입력 중 모양 확인",
    variants: [
      { label: "비어 있음 · 입력함", render: () => <LabeledInputDemo /> },
    ],
  },
  {
    name: "Calendar",
    path: "shared/components/Calendar",
    description: "여행 기간 선택. 시작일 → 종료일 순서로 눌러 보기",
    variants: [
      { label: "시작일 선택", render: () => <CalendarDemo /> },
      {
        label: "기간 선택 · 19–21",
        render: () => <CalendarDemo endDay={21} />,
      },
      {
        label: "여러 주 선택 · 19–29",
        render: () => <CalendarDemo endDay={29} />,
      },
    ],
  },
  {
    name: "TextField",
    path: "shared/components/TextField",
    variants: [
      { label: "비어 있음", render: () => <TextFieldDemo initialValue="" /> },
      {
        label: "입력함",
        render: () => <TextFieldDemo initialValue="후쿠오카" />,
      },
    ],
  },
  {
    name: "ConfirmModal",
    path: "shared/components/ConfirmModal",
    variants: [
      {
        label: "마이페이지 로그아웃",
        render: () => (
          <ConfirmModal
            isOpen
            isInline
            icon="logout"
            presentation="account"
            title="정말로 로그아웃 하시겠어요?"
            cancelLabel="그만두기"
            confirmLabel="로그아웃"
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      {
        label: "프로필 변경사항 저장",
        render: () => (
          <ConfirmModal
            isOpen
            isInline
            icon="alert"
            presentation="account"
            title="변경사항이 감지되었어요."
            description="변경하신 내용을 저장할까요?"
            cancelLabel="그만두기"
            confirmLabel="저장하기"
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      {
        label: "프로필 저장 중",
        render: () => (
          <ConfirmModal
            isOpen
            isInline
            isPending
            icon="alert"
            presentation="account"
            title="변경사항이 감지되었어요."
            description="변경하신 내용을 저장할까요?"
            cancelLabel="그만두기"
            confirmLabel="저장 중"
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      {
        label: "링크 불러오기",
        render: () => (
          <ConfirmModal
            isOpen
            isInline
            icon="link"
            title="링크가 있다면 자동으로 카드 채우기"
            description="내용을 직접 쓰지 않고도 내용을 쓸 수 있어요."
            cancelLabel="직접 쓰기"
            confirmLabel="불러오기"
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      {
        label: "변경사항 저장",
        render: () => (
          <ConfirmModal
            isOpen
            isInline
            icon="alert"
            title="변경사항이 감지되었어요."
            description="변경하신 내용을 저장할까요?"
            cancelLabel="그만두기"
            confirmLabel="저장하기"
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      {
        label: "여행 계획 완성 (어두운 모달)",
        render: () => (
          <ConfirmModal
            isOpen
            isInline
            theme="dark"
            icon="ticket"
            title="여행 계획이 만들어졌어요."
            description="어떻게 만들까요?"
            cancelLabel="AI 초안 만들기"
            confirmLabel="직접 만들기"
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      {
        label: "숙소 위치 묻기",
        render: () => (
          <ConfirmModal
            isOpen
            isInline
            icon="alert"
            title="숙소 위치가 어디인가요?"
            description="선택한 주소가 메일의 출발지, 도착지가 돼요."
            cancelLabel="건너뛰기"
            confirmLabel="추가하기"
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      { label: "화면 위에 띄우기", render: () => <ModalDemo /> },
    ],
  },
  {
    name: "PlaceCard",
    path: "features/place/ui/PlaceCard",
    description: "사진 위 큰 요약 카드",
    variants: [
      { label: "기본", render: () => <PlaceCard place={FOOD_PLACE} /> },
      {
        label: "이름이 길 때 (말줄임)",
        render: () => <PlaceCard place={HOTEL_PLACE} />,
      },
    ],
  },
  {
    name: "PlaceCardCompact",
    path: "features/place/ui/PlaceCardCompact",
    description: "흰 바탕 작은 요약 카드",
    variants: [
      { label: "기본", render: () => <PlaceCardCompact place={DONUT_PLACE} /> },
      {
        label: "보관함 (삭제 알약)",
        render: () => (
          <PlaceCardCompact place={DONUT_PLACE} onDelete={() => {}} />
        ),
      },
    ],
  },
  {
    name: "CategoryChip",
    path: "features/place/ui/CategoryChip",
    variants: [
      {
        label: "선택 안 함",
        render: () => <CategoryChip category="food" isSelected={false} />,
      },
      {
        label: "선택함",
        render: () => <CategoryChip category="food" isSelected />,
      },
      { label: "눌러서 바꾸기", render: () => <ChipDemo /> },
      {
        label: "전체 필터 (눌러서 바꾸기)",
        render: () => <CategoryFilterDemo />,
      },
      {
        label: "가로 스크롤 필터 바 (보관함 헤더, 오른쪽 끝 페이드)",
        render: () => <CategoryFilterBarDemo />,
      },
      {
        label: "아이콘 없는 카테고리 (교통)",
        render: () => (
          <CategoryChip category="transportation" isSelected={false} />
        ),
      },
    ],
  },

  {
    name: "PlaceCarousel",
    path: "features/place/ui/PlaceCarousel",
    description:
      "요약카드를 좌우로 끌어서 넘겨 보는 목록. 양옆 카드는 기울어져 보임",
    variants: [
      { label: "기본 (카드 3장)", render: () => <PlaceCarouselDemo /> },
      { label: "카드 2장", render: () => <PlaceCarouselDemo count={2} /> },
      { label: "카드 1장", render: () => <PlaceCarouselDemo count={1} /> },
    ],
  },

  {
    name: "PlaceEditCard",
    path: "features/place/ui/PlaceEditCard",
    description: "요약카드를 편집하는 모양. 이름·위치·가격 칸을 눌러 바로 고침",
    variants: [
      { label: "기본 (눌러서 입력)", render: () => <PlaceEditCardDemo /> },
      {
        label: "이름 고치는 중 (빈 칸)",
        render: () => <PlaceEditCardDemo edit={{ name: "" }} />,
      },
      {
        label: "위치 고치는 중 (빈 칸)",
        render: () => <PlaceEditCardDemo edit={{ location: "" }} />,
      },
      {
        label: "가격 고치는 중 (빈 칸)",
        render: () => <PlaceEditCardDemo edit={{ tag: "" }} />,
      },
      {
        label: "글자 수 끝까지 (이름 40자, 더 못 써요)",
        render: () => (
          <PlaceEditCardDemo
            edit={{
              name: "하카타 잇소 본점 돈코츠 라멘 진한 국물 맛집 (博多一双 本店) 하카타역",
            }}
          />
        ),
      },
      {
        label: "저장 안 하고 나갈 때",
        render: () => (
          <ConfirmModal
            isOpen
            isInline
            icon="alert"
            title="변경사항이 감지되었어요."
            description="변경하신 내용을 저장할까요?"
            cancelLabel="그만두기"
            confirmLabel="저장하기"
            onCancel={noop}
            onConfirm={noop}
          />
        ),
      },
      { label: "저장 성공", render: () => <ToastDemo /> },
      {
        label: "저장 실패",
        render: () => (
          <ToastDemo message="저장하지 못했어요. 네트워크 연결을 확인해 주세요." />
        ),
      },
    ],
  },

  {
    name: "Toast",
    path: "shared/components/Toast",
    description:
      "화면 아래에 잠깐 떴다 사라지는 안내 (사라지는 시간은 쓰는 쪽에서 정함)",
    variants: [{ label: "저장 안내", render: () => <ToastDemo /> }],
  },

  {
    name: "CategoryWheel",
    path: "features/place/ui/CategoryWheel",
    description:
      "결과 화면의 카테고리 메뉴. 장소 사진이 없거나 실패하면 시안의 사진을 표시",
    variants: [
      {
        label: "사진 없음 (Figma 기본 사진)",
        render: () => <CategoryWheelDemo />,
      },
      {
        label: "장소 사진 있음",
        render: () => <CategoryWheelDemo photoState="loaded" />,
      },
      {
        label: "사진 불러오기 실패",
        render: () => <CategoryWheelDemo photoState="error" />,
      },
    ],
  },
  {
    name: "CategoryDial",
    path: "features/place/ui/CategoryDial",
    description: "좌우로 끌어서 돌리는 카테고리 다이얼. 눈금이 같이 돌아감",
    variants: [
      { label: "기본", render: () => <CategoryDialDemo /> },
      {
        label: "요약 카드 자세히 보기",
        render: () => <CategoryDialDemo variant="summary" />,
      },
    ],
  },
  {
    name: "RecentCollectionCard",
    path: "features/source/ui/RecentCollectionCard",
    description: "홈의 최근 수집 내역 한 줄",
    variants: [
      {
        label: "기본",
        render: () => (
          <RecentCollectionCard
            collection={{
              id: "demo",
              date: "2026.10.29",
              title: "오사카 여행 플랜",
            }}
          />
        ),
      },
    ],
  },
  {
    name: "MapMarker",
    path: "shared/components/Map/MapMarker",
    description: "지도 위 장소 노드",
    variants: [
      {
        label: "Figma 선택 마커 원본",
        render: () => (
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 4,
              paddingInline: 12,
            }}
          >
            <img
              src={mapMarkerReferenceSmall}
              width={98}
              height={108}
              alt="Figma 선택 마커 작은 크기"
            />
            <img
              src={mapMarkerReferenceLarge}
              width={134}
              height={150}
              alt="Figma 선택 마커 큰 크기"
            />
          </div>
        ),
      },
      {
        label:
          "지도 위 Google 사진 우선 (왼쪽: Google 장소 ID 있음 → Google 사진, 오른쪽: 없음 → 카드 사진)",
        render: () => (
          <div style={{ height: 320 }}>
            <MapView
              center={{ lat: 37.422, lng: -122.0841 }}
              zoom={16}
              selectedNodeId="google"
              nodes={[
                // Google 문서에 나오는 예시 장소(Googleplex)예요. 지도 키가 있는 미리보기 배포에서만 사진이 보여요
                {
                  id: "google",
                  name: "Google 사진",
                  imageUrl: sampleDonut,
                  googlePlaceId: "ChIJj61dQgK6j4AR4GeTYWZsKWw",
                  position: { lat: 37.422, lng: -122.0841 },
                },
                {
                  id: "card",
                  name: "카드 사진",
                  imageUrl: sampleDonut,
                  position: { lat: 37.422, lng: -122.0805 },
                },
              ]}
            />
          </div>
        ),
      },
      {
        label:
          "동선이 길을 따라가요 (첫 구간: 길 모양 있음 → 꺾인 선, 둘째 구간: 없음 → 직선)",
        render: () => (
          <div style={{ height: 320 }}>
            <MapView
              center={{ lat: 34.6695, lng: 135.5025 }}
              zoom={15}
              isPlanning
              nodes={[
                {
                  id: "a",
                  name: "출발",
                  imageUrl: sampleDonut,
                  position: { lat: 34.6727, lng: 135.4996 },
                },
                {
                  id: "b",
                  name: "중간",
                  imageUrl: sampleDonut,
                  position: { lat: 34.6688, lng: 135.5031 },
                },
                {
                  id: "c",
                  name: "도착",
                  imageUrl: sampleDonut,
                  position: { lat: 34.6655, lng: 135.5062 },
                },
              ]}
              route={[{ nodeId: "a" }, { nodeId: "b" }, { nodeId: "c" }]}
              // 손으로 만든 예시 길이에요. 실제 화면은 서버가 준 Google 길 모양을 써요
              legPaths={{
                [getLegKey("a", "b")]: [
                  { lat: 34.6727, lng: 135.5012 },
                  { lat: 34.6705, lng: 135.5012 },
                  { lat: 34.6705, lng: 135.5031 },
                ],
              }}
            />
          </div>
        ),
      },
      {
        label:
          "동선을 구간마다 다른 색으로 (계획 보기, 일정 목록 이동 줄과 같은 순서)",
        render: () => (
          <div style={{ height: 320 }}>
            <MapView
              center={{ lat: 34.6695, lng: 135.5025 }}
              zoom={15}
              isPlanning
              nodes={[
                {
                  id: "a",
                  name: "숙소",
                  imageUrl: sampleDonut,
                  position: { lat: 34.6727, lng: 135.4996 },
                },
                {
                  id: "b",
                  name: "첫 장소",
                  imageUrl: sampleDonut,
                  position: { lat: 34.6688, lng: 135.5031 },
                },
                {
                  id: "c",
                  name: "둘째 장소",
                  imageUrl: sampleDonut,
                  position: { lat: 34.6655, lng: 135.5062 },
                },
              ]}
              route={[
                { nodeId: "a" },
                { nodeId: "b" },
                { nodeId: "c" },
                { nodeId: "a" },
              ]}
              legColors={{
                [getLegKey("a", "b")]: getRouteLegColorToken(0),
                [getLegKey("b", "c")]: getRouteLegColorToken(1),
                [getLegKey("c", "a")]: getRouteLegColorToken(2),
              }}
            />
          </div>
        ),
      },
      {
        label: "보관함 기본 · 선택(큰 핀) · 다른 일자",
        render: () => (
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 32,
              padding: 12,
            }}
          >
            <MapMarker imageUrl={sampleDonut} name="I'm donut?" />
            <MapMarker
              imageUrl={sampleDonut}
              name="선택한 장소"
              size="lg"
              isSelected
            />
            <MapMarker imageUrl={sampleDonut} name="I'm donut?" isMuted />
          </div>
        ),
      },
      {
        label: "검색한 장소의 사진 없음",
        render: () => (
          <div style={{ padding: "12px 16px 32px" }}>
            <MapMarker
              imageUrl=""
              name="사진이 없는 검색 장소"
              isPlanning
              isSelected
            />
          </div>
        ),
      },
      {
        label:
          "여행계획 확정(라임 점) · 플랜 B로 빠진 장소(검은 점) · 선택 미리보기 · 다른 카테고리",
        render: () => (
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 28,
              padding: "12px 16px 40px",
              flexWrap: "wrap",
            }}
          >
            <MapMarker
              imageUrl={sampleDonut}
              name="확정한 장소"
              isPlanning
              isRouteStop
            />
            <MapMarker
              imageUrl={sampleDonut}
              name="플랜 B로 빠진 장소"
              isPlanning
              isInactiveRoute
            />
            <MapMarker
              imageUrl={sampleDonut}
              name="확정 전 미리보기"
              isPlanning
              isSelected
              isHighlighted
              isRouteStop
            />
            <MapMarker
              imageUrl={sampleDonut}
              name="다른 카테고리 장소"
              isPlanning
              isDot
            />
          </div>
        ),
      },
    ],
  },
  {
    name: "Loading",
    path: "shared/components/Loading",
    description: "speed prop으로 회전 속도 배율 조절 (기본 1)",
    variants: [
      { label: "속도 조절", render: () => <LoadingSpeedDemo /> },
      { label: "작은 스피너", render: () => <LoadingSpinner /> },
      { label: "회색 호", render: () => <LoadingArc /> },
      { label: "분석 중 (큰 로딩)", render: () => <LoadingBlob /> },
    ],
  },
  {
    name: "AnalysisFailed",
    path: "features/source/ui/AnalysisFailed",
    description: "분석 실패 · 기본 안내와 서버 실패 이유",
    variants: [
      {
        label: "기본 실패",
        render: () => (
          <Link to="/dev/components?preview=analysis-failed">
            실패 화면 전체 보기
          </Link>
        ),
      },
      {
        label: "서버 실패 이유",
        render: () => (
          <Link to="/dev/components?preview=analysis-failed&message=private">
            서버 실패 이유가 있는 화면 보기
          </Link>
        ),
      },
    ],
  },
];
