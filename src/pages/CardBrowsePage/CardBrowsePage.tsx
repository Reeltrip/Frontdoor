import { useEffect, useRef, useState } from "react";
import { useBeforeUnload, useBlocker, useLocation, useNavigate } from "react-router";
import checkIcon from "@/shared/assets/icons/dial-check.svg";
import editIcon from "@/shared/assets/icons/dial-edit.svg";
import kebabIcon from "@/shared/assets/icons/kebab.svg";
import Header from "@/shared/components/Header";
import CategoryDial from "@/features/place/ui/CategoryDial";
import DialTutorial from "@/features/place/ui/DialTutorial";
import EditTutorial from "@/features/place/ui/EditTutorial";
import PlaceCard from "@/features/place/ui/PlaceCard";
import PlaceCarousel from "@/features/place/ui/PlaceCarousel";
import { mergePlaceDetails } from "@/features/place/lib/mergePlaceDetails";
import { usePlaceDetails } from "@/features/place/model/usePlaceDetails";
import {
  COPY_DONE_MESSAGE,
  COPY_FAILED_MESSAGE,
  copyPlace,
  openPlace,
  SOURCE_MISSING_MESSAGE,
} from "@/features/place/lib/placeActions";
import ConfirmModal from "@/shared/components/ConfirmModal";
import Toast from "@/shared/components/Toast";
import PlaceEditCard from "@/features/place/ui/PlaceEditCard";
import {
  applyDraft,
  isDraftChanged,
  toDraft,
  type PlaceDraft,
} from "@/features/place/model/placeEdit";
import type { Place } from "@/features/place/model/place.types";
import {
  RESULT_CATEGORIES,
  useResultPlaces,
} from "@/features/place/model/useResultPlaces";
import { useUpdatePlace } from "@/features/place/model/usePlaces";
import { getErrorMessage } from "@/shared/api/client";
import {
  advanceTutorialTour,
  clearTutorialReplay,
  getTutorialTourStep,
} from "@/features/account/lib/tutorialReplay";
import styles from "./CardBrowsePage.module.css";

const TUTORIAL_SEEN_KEY = "reeltrip:dial-tutorial-seen";
const EDIT_TUTORIAL_SEEN_KEY = "reeltrip:edit-tutorial-seen";
const TOAST_DURATION_MS = 2000;
const SAVED_MESSAGE = "편집하신 내용이 저장되었습니다.";

function hasSeen(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function markSeen(key: string) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {}
}

type CardBrowseState = { categoryIndex?: number };

/** 결과 화면에서 고른 카테고리. 주소로 바로 들어왔으면 null (카드가 가장 많은 카테고리로 시작) */
function getInitialCategoryIndex(state: unknown): number | null {
  const { categoryIndex } = (state ?? {}) as CardBrowseState;
  if (typeof categoryIndex === "number" && RESULT_CATEGORIES[categoryIndex])
    return categoryIndex;
  return null;
}

export default function CardBrowsePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { title, items, placesByCategory, initialIndex } = useResultPlaces();
  const updatePlace = useUpdatePlace();
  const [pickedCategoryIndex, setCategoryIndex] = useState(() =>
    getInitialCategoryIndex(location.state),
  );
  const categoryIndex = pickedCategoryIndex ?? initialIndex;
  const [placeIndex, setPlaceIndex] = useState(0);
  const [isTutorialOpen, setIsTutorialOpen] = useState(
    () => !hasSeen(TUTORIAL_SEEN_KEY),
  );
  const [isEditTutorialOpen, setIsEditTutorialOpen] = useState(false);
  const [draft, setDraft] = useState<PlaceDraft | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isOpeningLibrary = useRef(false);
  const isToastVisible = toastMessage !== null;

  const category = items[categoryIndex];
  const places = placesByCategory[category.category] ?? [];
  const activePlace: Place | undefined = places[placeIndex];
  const isEditing = draft !== null;
  // 지금 보이는 카드가 0.6초 머물면 Google 주소·영업시간·리뷰 수·가격을 불러 빈 칸만 채워요 (STO-05).
  // 보여주기만 해요. 편집 카드·저장 요청은 저장된 값(activePlace)을 그대로 써요
  const placeDetails = usePlaceDetails(activePlace, { isEnabled: !isEditing });
  const shownActive = activePlace
    ? mergePlaceDetails(activePlace, placeDetails)
    : undefined;
  const isChanged =
    activePlace !== undefined &&
    draft !== null &&
    isDraftChanged(activePlace, draft);
  // 상단 < 버튼뿐 아니라 폰 뒤로 가기 제스처·브라우저 뒤로 가기도 여기서 막아요
  const leaveBlocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isChanged &&
      !isOpeningLibrary.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  useBeforeUnload((event) => {
    if (isChanged) {
      event.preventDefault();
      event.returnValue = "";
    }
  });

  useEffect(() => {
    if (!isToastVisible) return;
    const timer = window.setTimeout(
      () => setToastMessage(null),
      TOAST_DURATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [isToastVisible]);

  // 메뉴 바깥을 누르거나 Esc를 누르면 닫아요 (보관함·여행계획 ⋮ 메뉴와 같은 방식)
  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const closeTutorial = () => {
    markSeen(TUTORIAL_SEEN_KEY);
    setIsTutorialOpen(false);
    if (!hasSeen(EDIT_TUTORIAL_SEEN_KEY)) setIsEditTutorialOpen(true);
  };

  const closeEditTutorial = () => {
    markSeen(EDIT_TUTORIAL_SEEN_KEY);
    setIsEditTutorialOpen(false);
  };

  // 편집 안내를 닫으면 다시 보기 중일 때 다음 안내(여행계획)로 이어서 가요 (#179, #238)
  const finishEditTutorial = () => {
    closeEditTutorial();
    if (getTutorialTourStep() === "cards") navigate(advanceTutorialTour());
  };
  const handleCategoryChange = (index: number) => {
    setCategoryIndex(index);
    setPlaceIndex(0);
    closeTutorial();
  };

  const savePlace = (
    place: Place,
    nextDraft: PlaceDraft,
    onSuccess = () => setToastMessage(SAVED_MESSAGE),
  ) => {
    const next = applyDraft(place, nextDraft);
    updatePlace.mutate(
      {
        id: place.id,
        category: place.category,
        // 바뀐 항목만 보내요. 안 고친 항목을 같이 보내면 서버의 다른 값을 덮어쓸 수 있어요
        changes: {
          ...(next.name !== place.name ? { name: next.name } : {}),
          ...(next.summary[0] !== place.summary[0]
            ? {
                summaryFirst: next.summary[0] ?? "",
                summaryFirstField: place.summaryFirstField,
              }
            : {}),
          ...(next.tag !== place.tag ? { tag: next.tag } : {}),
        },
      },
      {
        onSuccess,
        onError: (error) =>
          setToastMessage("저장하지 못했어요. " + getErrorMessage(error)),
      },
    );
  };

  const handleCopy = async (place: Place) => {
    setToastMessage((await copyPlace(place)) ? COPY_DONE_MESSAGE : COPY_FAILED_MESSAGE);
  };

  const handleEdit = () => {
    // 다시 보기 중에는 안내 위로 올라온 편집 버튼을 눌러도 다음 안내로 넘어가요 (#238)
    if (isEditTutorialOpen && getTutorialTourStep() === "cards") {
      finishEditTutorial();
      return;
    }
    closeEditTutorial();
    // 다시 보기 중이지만 안내를 이미 닫고 편집을 눌렀으면 이어 보기를 끝내고 편집을 이어가요
    if (getTutorialTourStep() === "cards") clearTutorialReplay();
    if (activePlace) setDraft(toDraft(activePlace));
    return;
  };

  const handleSave = () => {
    if (!activePlace || !draft) return;
    if (isChanged) savePlace(activePlace, draft);
    setDraft(null);
  };

  const openLibrary = () => {
    setDraft(null);
    // 저장 직후에는 편집 상태가 화면에 반영되기 전이라 이동 차단을 한 번 건너뛰어요
    isOpeningLibrary.current = true;
    void navigate("/library", { state: { toast: SAVED_MESSAGE } });
    isOpeningLibrary.current = false;
  };

  // 카드는 링크 분석이 끝날 때 이미 보관함에 저장돼요. 고친 내용이 있을 때만 서버에 보내요
  const handleSaveCards = () => {
    setIsMenuOpen(false);
    if (isChanged && activePlace && draft) {
      savePlace(activePlace, draft, openLibrary);
      return;
    }
    openLibrary();
  };

  const finishLeave = () => {
    setDraft(null);
    if (leaveBlocker.state === "blocked") leaveBlocker.proceed();
  };

  const handleLeaveSave = () => {
    if (activePlace && draft) savePlace(activePlace, draft);
    finishLeave();
  };

  return (
    <main className={styles.page}>
      <Header
        title={title}
        onBack={() => navigate(-1)}
        action={
          places.length > 0 && (
            <div ref={menuRef} className={styles.menuWrap}>
              <button
                type="button"
                className={styles.moreButton}
                aria-label="더보기"
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
              >
                <img src={kebabIcon} alt="" />
              </button>
              {isMenuOpen && (
                <div className={styles.menu} role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className={styles.menuItem}
                    onClick={handleSaveCards}
                    disabled={updatePlace.isPending}
                  >
                    카드 저장하기
                  </button>
                </div>
              )}
            </div>
          )
        }
      />

      <div className={styles.stage} inert={isEditing && updatePlace.isPending}>
        {places.length > 0 ? (
          <PlaceCarousel
            key={category.category}
            places={places}
            activeIndex={placeIndex}
            onChange={setPlaceIndex}
            isLocked={isEditing}
            onOpen={(place) => {
              if (!openPlace(place)) setToastMessage(SOURCE_MISSING_MESSAGE);
            }}
            onCopy={handleCopy}
            // 메모는 카드 편집에서 적어요
            onAddMemo={handleEdit}
            renderCard={(place, isActive) => {
              if (!isActive) return undefined;
              if (draft)
                return (
                  <PlaceEditCard
                    place={place}
                    draft={draft}
                    onDraftChange={setDraft}
                  />
                );
              if (shownActive?.isGoogleFilled && place.id === activePlace?.id)
                return (
                  <PlaceCard
                    place={shownActive.place}
                    isGoogleFilled
                    onOpen={(shown) => {
                      if (!openPlace(shown)) setToastMessage(SOURCE_MISSING_MESSAGE);
                    }}
                    onCopy={handleCopy}
                    onAddMemo={handleEdit}
                  />
                );
              return undefined;
            }}
          />
        ) : (
          <p className={styles.empty}>아직 이 카테고리에 카드가 없어요</p>
        )}
      </div>
      <div inert={isEditing}>
        <CategoryDial
          items={items}
          activeIndex={categoryIndex}
          onChange={handleCategoryChange}
          isRaised={isTutorialOpen}
          variant="summary"
        />
      </div>
      {isEditing ? (
        <button
          type="button"
          className={`${styles.roundButton} ${styles.saveButton}`}
          onClick={handleSave}
          aria-label="저장"
          disabled={updatePlace.isPending}
        >
          <img src={checkIcon} alt="" />
        </button>
      ) : (
        <button
          type="button"
          className={`${styles.roundButton} ${styles.editButton} ${isEditTutorialOpen ? styles.aboveTutorial : ""}`}
          onClick={handleEdit}
          disabled={places.length === 0}
          aria-label="편집"
        >
          <img src={editIcon} alt="" />
        </button>
      )}
      {isTutorialOpen && <DialTutorial onClose={closeTutorial} />}
      {isEditTutorialOpen && <EditTutorial onClose={finishEditTutorial} />}
      <ConfirmModal
        isOpen={leaveBlocker.state === "blocked"}
        icon="alert"
        title="변경사항이 감지되었어요."
        description="변경하신 내용을 저장할까요?"
        cancelLabel="그만두기"
        confirmLabel="저장하기"
        onCancel={finishLeave}
        onConfirm={handleLeaveSave}
      />

      {toastMessage && <Toast message={toastMessage} />}
    </main>
  );
}
