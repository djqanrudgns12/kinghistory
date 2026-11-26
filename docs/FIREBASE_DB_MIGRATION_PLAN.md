# 🔥 DB 운영 전략 & Firebase 심화 연동 설계서

> **프로젝트**: 역사 방탈출: 황실 수장고의 비밀 (`The Obsidian Vault`)  
> **문서 목적**: 1차 로컬 DB 운영 기준을 정리하고, 2차 심화 과정에서 **Firebase(Firestore + Auth)**를 비용·성능·보안 측면에서 가장 효율적으로 연동하기 위한 아키텍처 및 데이터 모델 설계 기록

---

## 1. 단계별 DB 운영 로드맵

| 단계 | 호스팅 | DB / 저장소 | 핵심 목표 |
| :--- | :--- | :--- | :--- |
| **1차 (현재)** | GitHub Pages (정적 배포) | **Dexie.js (브라우저 IndexedDB)** + 정적 TS 시드 | 서버 유지비 `0원`, 즉시 배포 및 1인 플레이·이어하기·도감 완결 |
| **2차 (심화)** | GitHub Pages 유지 | **Local(Dexie) + Cloud(Firebase Firestore & Auth)** 하이브리드 | 기기 간 이어하기, 난이도별 클리어 리더보드, 교사용 학급 학습 통계 |

### 왜 1차 로컬 → 2차 Firebase 하이브리드가 최적인가?
1. **클린 아키텍처 DIP 구조**: 현재 도메인 계층의 `IProgressRepository` 인터페이스를 통해 저장소가 추상화되어 있어, 게임 로직(`useGameStore`, 유스케이스) 수정 없이 인프라 어댑터만 확장할 수 있습니다.
2. **GitHub Pages와 완벽한 궁합**: Firebase는 별도의 백엔드 서버를 운영하지 않아도 프론트엔드 SDK와 Firestore Security Rules만으로 정적 사이트에서 바로 연동됩니다.
3. **오프라인 우선 & 비용 절감**: 잦은 상태 변경은 로컬 IndexedDB에 즉시 반영하고, 주요 체크포인트만 Firestore에 동기화하면 체감 지연 `0ms`와 무료 티어(Spark) 장기 운영을 동시에 달성할 수 있습니다.

---

## 2. 1차 현재 로컬 DB 구조 (기준선)

현재 구현 파일:
- `src/01-domain/repositories/IProgressRepository.ts`
- `src/03-infrastructure/database/DexieDatabase.ts`
- `src/03-infrastructure/database/LocalProgressRepository.ts`

```text
ObsidianVaultDB (IndexedDB via Dexie v1)
 └── progress (Object Store)
      ├── PK: sessionId (UUID)
      ├── Index: learnerName
      ├── Index: updatedAt
      └── Payload: PlayerCharacter (outfit, difficulty, currentStageNumber,
                   unlockedStageMax, resetCount, inventory[], quizLogs[],
                   collectedObjectIds[])
```

- **정적 마스터 데이터** (`seed-eras.ts`, `seed-stages.ts`, `seed-objects.ts`, `seeds/stage-01~10.ts`)는 프론트엔드 번들에 포함되어 네트워크 호출 없이 즉시 로드됩니다.
- **2차 전환 시에도 정적 마스터 데이터(시대·스테이지·유물·기본 퀴즈)는 Firestore로 옮기지 않고 로컬 번들을 유지하는 것을 강력 권장**합니다. (접속당 수백 건의 불필요한 Firestore Read 비용 방지)

---

## 3. 2차 Firebase 연동 아키텍처 설계

### 3.1 Repository 어댑터 확장 구조

```text
[02-application] useGameStore.ts
        │ (의존)
        ▼
[01-domain] IProgressRepository (인터페이스 유지 + 필요 시 sync/leaderboard 포트 추가)
        ▲
        ├── LocalProgressRepository      (1차: Dexie.js 단독)
        ├── FirebaseProgressRepository   (원격 Firestore 전담)
        └── HybridProgressRepository     (2차 권장: Local 즉시 저장 + 조건부 Firestore 동기화)
```

### 3.2 환경 변수 기반 스위칭 (`.env` / GitHub Actions Secrets)

```env
# 'local' (1차 기본값) | 'hybrid' (2차 Firebase 연동)
VITE_DATA_PROVIDER=local

# Firebase Web App Config (클라이언트 공개 가능 키 — 실제 보안은 Firestore Security Rules로 통제)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

> **보안 참고**: Firebase 웹 구성 값(`apiKey` 등)은 프로젝트 식별자이므로 프론트엔드 번들에 포함되어도 정상이나, **반드시 Firestore Security Rules와 Firebase Console의 App Check / 허용 도메인(Authorized Domains: `djqanrudgns12.github.io`)**을 함께 설정해야 합니다.

---

## 4. 효율적인 Firestore 데이터 테이블(컬렉션) 설계

Firestore는 관계형 SQL이 아닌 **문서형 NoSQL**이며 **읽기/쓰기 문서 수 기준으로 과금(쿼터 차감)**됩니다.  
따라서 PRD의 6개 RDBMS 테이블을 그대로 옮기지 않고, **① 정적 시드 분리, ② 1MB 문서 한도 방지(로그 분리), ③ 조회 화면 맞춤 비정규화(Denormalization)** 원칙으로 4개 핵심 컬렉션(+선택 1개)을 설계합니다.

### 4.1 전체 컬렉션 트리 구조

```text
firestore (root)
├── users/{uid}                                 # 사용자 프로필 & 기본 설정
│    ├── sessions/{sessionId}                   # 플레이 세션 진행도 (현재 PlayerCharacter 대응)
│    └── quizAttempts/{attemptId}               # 퀴즈 풀이 상세 로그 (무한 배열 누적 방지)
│
├── leaderboardEntries/{entryId}                # 난이도별 클리어 랭킹 (전역 조회 최적화)
│
└── classrooms/{classId}                        # [확장] 학교/학급 수업 운영용
     └── students/{uid}                         # 교사용 대시보드 요약 카드 (N+1 쿼리 제거)
```

---

### 4.2 컬렉션별 상세 스키마 명세

#### ① `users/{uid}` — 사용자 프로필
로그인 계정(익명 또는 Google)당 1개 문서.

| 필드명 | 타입 | 필수 | 설명 |
| :--- | :--- | :---: | :--- |
| `uid` | `string` | O | Firebase Auth UID (문서 ID와 동일) |
| `displayName` | `string` | O | 기본 탐험가 닉네임 (`learnerName` 초기값) |
| `role` | `'STUDENT' \| 'TEACHER'` | O | 권한 구분 (기본값 `'STUDENT'`, 교사는 콘솔/Functions에서만 부여) |
| `authProvider` | `'anonymous' \| 'google'` | O | 계정 연동 상태 |
| `defaultOutfit` | `map` | X | `{ headId, topId, bottomId, accessoryId }` |
| `latestSessionId` | `string \| null` | X | 이어하기 버튼 클릭 시 **단 1회 Read**로 최근 세션 바로 로드 |
| `classId` | `string \| null` | X | 참여 중인 학급 코드(선택) |
| `createdAt` | `timestamp` | O | 최초 생성 시각 (`serverTimestamp()`) |
| `lastLoginAt` | `timestamp` | O | 최근 접속 시각 |

#### ② `users/{uid}/sessions/{sessionId}` — 게임 진행 세션
현재 로컬 `DexieDatabase`의 `progress` 레코드와 1:1 매핑하되, 크기가 커지는 `quizLogs[]`는 하위 컬렉션으로 분리하고 **요약 카운터만 유지**합니다.

| 필드명 | 타입 | 필수 | 현재 코드(`PlayerCharacter`) 매핑 및 설명 |
| :--- | :--- | :---: | :--- |
| `sessionId` | `string` | O | `PlayerCharacter.sessionId` (UUID) |
| `schemaVersion` | `number` | O | 스키마 마이그레이션 대비 버전 (초기값 `1`) |
| `learnerName` | `string` | O | `PlayerCharacter.learnerName` |
| `characterGender` | `'MALE' \| 'FEMALE'` | O | `PlayerCharacter.characterGender` |
| `outfit` | `map` | O | `{ headId, topId, bottomId, accessoryId }` |
| `difficulty` | `string` | O | `'EASY' \| 'NORMAL' \| 'HARD' \| 'HELL' \| 'APOCALYPSE'` |
| `currentStageNumber` | `number` | O | `1 ~ 10` |
| `unlockedStageMax` | `number` | O | `1 ~ 10` |
| `resetCount` | `number` | O | 제단 오답/사망 리셋 누적 횟수 |
| `inventory` | `array<map>` | O | 현재 스테이지 보유 아이템 (최대 ~20개 내외로 소규모 유지) |
| `collectedObjectIds` | `array<string>` | O | 도감 해금 유물/위인 ID (최대 150개 — `arrayUnion`으로 안전 갱신) |
| `stats` | `map` | O | `{ quizAttempts: number, quizCorrect: number, totalQuizTimeSec: number, playTimeSec: number }` |
| `status` | `'IN_PROGRESS' \| 'CLEARED'` | O | 엔딩 도달 여부 |
| `createdAt` | `timestamp` | O | 세션 시작 시각 |
| `updatedAt` | `timestamp` | O | 최종 동기화 시각 |

> **설계 포인트**: `quizLogs[]`를 세션 문서 안에 배열로 쌓으면 재도전·리셋이 많은 플레이어의 문서가 커져 매 저장 시 대역폭이 낭비됩니다. 상세 로그는 `quizAttempts`로 빼고, 세션 문서에는 `stats` 요약 숫자만 둡니다.

#### ③ `users/{uid}/quizAttempts/{attemptId}` — 퀴즈 풀이 상세 로그
퀴즈 제출 1건당 1개 문서(Append-only). 시대별·스테이지별 취약점 분석용.

| 필드명 | 타입 | 필수 | 설명 |
| :--- | :--- | :---: | :--- |
| `sessionId` | `string` | O | 소속 세션 ID |
| `stageId` | `string` | O | `'STAGE_01'` ~ `'STAGE_10'` |
| `eraId` | `string` | O | `'ERA_01_STONE'` 등 (시대별 정답률 집계 키) |
| `objectId` | `string` | O | 연결된 유물/위인 ID |
| `quizId` | `string` | O | 퀴즈 ID |
| `isCorrect` | `boolean` | O | 정오답 여부 |
| `timeTakenSeconds` | `number` | O | `0 ~ 80` (80초 제한 대비 소요 시간) |
| `difficulty` | `string` | O | 풀이 당시 난이도 |
| `answeredAt` | `timestamp` | O | 풀이 시각 (`serverTimestamp()`) |

#### ④ `leaderboardEntries/{entryId}` — 난이도별 명예의 전당(리더보드)
Stage 10 엔딩 클리어 시 기록. 문서 ID를 `${difficulty}_${uid}`로 두면 **계정당 난이도별 최고 기록 1건만 유지(중복 도배 방지)**할 수 있습니다.

| 필드명 | 타입 | 필수 | 설명 |
| :--- | :--- | :---: | :--- |
| `uid` | `string` | O | 기록 소유자 UID |
| `learnerName` | `string` | O | 랭킹 표시용 닉네임 |
| `difficulty` | `string` | O | `'EASY' \| 'NORMAL' \| 'HARD' \| 'HELL' \| 'APOCALYPSE'` |
| `outfit` | `map` | O | 랭킹 카드 미니 아바타 표시용 복장 스냅샷 |
| `characterGender` | `string` | O | `'MALE' \| 'FEMALE'` |
| `clearTimeSeconds` | `number` | O | 총 클리어 소요 시간 (오름차순 정렬 기준) |
| `resetCount` | `number` | O | 총 리셋 횟수 (동점 시 보조 기준) |
| `quizAccuracy` | `number` | O | 정답률 `0 ~ 100` |
| `collectedCount` | `number` | O | 도감 수집 개수 |
| `clearedAt` | `timestamp` | O | 클리어 시각 |

#### ⑤ `classrooms/{classId}` & `classrooms/{classId}/students/{uid}` — [확장] 교사용 학급 대시보드
교사가 학생 30명의 진행도를 볼 때 학생별 서브컬렉션을 일일이 조회하지 않고, `students` 컬렉션 1회 조회(30 Read)로 전체 학급표를 렌더링할 수 있게 비정규화한 요약 테이블입니다.

- `classrooms/{classId}`: `{ className, teacherUid, joinCode, createdAt, isActive }`
- `classrooms/{classId}/students/{uid}`: `{ learnerName, difficulty, currentStageNumber, unlockedStageMax, resetCount, quizCorrect, quizAttempts, eraAccuracyMap, updatedAt }`

---

### 4.3 필수 복합 인덱스 (`firestore.indexes.json`)

```json
{
  "indexes": [
    {
      "collectionGroup": "leaderboardEntries",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "difficulty", "order": "ASCENDING" },
        { "fieldPath": "clearTimeSeconds", "order": "ASCENDING" },
        { "fieldPath": "resetCount", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "quizAttempts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "eraId", "order": "ASCENDING" },
        { "fieldPath": "answeredAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "sessions",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "updatedAt", "order": "DESCENDING" }
      ]
    }
  ]
}
```

---

## 5. 인증(Auth) 및 Firestore 보안 규칙 초안

### 5.1 진입 장벽 없는 인증 UX 전략
1. **1단계 (무로그인 즉시 플레이)**: 최초 접속 시 `signInAnonymously()`로 자동 익명 UID 발급 → 별도 회원가입 없이 즉시 클라우드 저장 및 로컬 데이터 병합.
2. **2단계 (기기 이동 시 계정 연동)**: 로비 상단의 **"Google 계정으로 진행도 백업"** 버튼 클릭 시 `linkWithPopup(auth.currentUser, googleProvider)` 호출 → 기존 익명 UID의 세션·도감·랭킹 기록이 그대로 Google 계정에 승계됨.

### 5.2 `firestore.rules` 초안

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }
    function isOwner(uid) {
      return isSignedIn() && request.auth.uid == uid;
    }

    // 1. 사용자 프로필 & 개인 세션/퀴즈 로그
    match /users/{uid} {
      allow read: if isOwner(uid);
      allow create: if isOwner(uid) && request.resource.data.role == 'STUDENT';
      allow update: if isOwner(uid)
                    && request.resource.data.role == resource.data.role; // 권한 자가 승격 차단

      match /sessions/{sessionId} {
        allow read, write: if isOwner(uid);
      }

      match /quizAttempts/{attemptId} {
        allow read, create: if isOwner(uid);
        allow update, delete: if false; // 풀이 로그 위변조 방지
      }
    }

    // 2. 난이도별 리더보드 (누구나 조회, 본인 문서만 유효성 검증 후 기록)
    match /leaderboardEntries/{entryId} {
      allow read: if true;
      allow create, update: if isSignedIn()
        && request.resource.data.uid == request.auth.uid
        && entryId == (request.resource.data.difficulty + '_' + request.auth.uid)
        && request.resource.data.difficulty in ['EASY', 'NORMAL', 'HARD', 'HELL', 'APOCALYPSE']
        && request.resource.data.clearTimeSeconds is number
        && request.resource.data.clearTimeSeconds >= 30
        && request.resource.data.quizAccuracy >= 0
        && request.resource.data.quizAccuracy <= 100;
      allow delete: if isSignedIn() && resource.data.uid == request.auth.uid;
    }

    // 3. 학급 대시보드 (교사만 전체 조회, 학생은 본인 요약 문서만 갱신)
    match /classrooms/{classId} {
      allow read: if isSignedIn();
      allow write: if isSignedIn()
                   && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'TEACHER';

      match /students/{uid} {
        allow read: if isOwner(uid)
                    || get(/databases/$(database)/documents/classrooms/$(classId)).data.teacherUid == request.auth.uid;
        allow write: if isOwner(uid);
      }
    }
  }
}
```

---

## 6. 무료 요금제(Spark Plan) 쿼터 최적화 가이드

Firebase Spark 무료 플랜 기준: **일 50,000 Read / 20,000 Write / 20,000 Delete / 1GB Storage**.

| 이벤트 | 로컬 IndexedDB 저장 | Firestore 동기화 여부 | 이유 |
| :--- | :---: | :---: | :--- |
| 캐릭터 이동 / 시야 회전 / 스태미나 변화 | 메모리(Zustand) | **동기화 안 함** | 매 프레임 저장 시 쿼터 즉시 고갈 |
| 퀴즈 제출 | 즉시 저장 | **즉시 `quizAttempts` 추가 + 세션 디바운스** | 학습 분석 핵심 데이터 |
| 유물 획득 / 아이템 제작 / 의상 변경 | 즉시 저장 | **디바운스(3~5초) 병합 쓰기** | 연속 상호작용을 1 Write로 압축 |
| 스테이지 클리어 / 리셋 / 엔딩 도달 | 즉시 저장 | **즉시 동기화 (`WriteBatch`)** | 진행도 손실 방지 & 리더보드 갱신 |
| 로컬 → 클라우드 최초 이관 | 기존 Dexie 세션 조회 | **로그인 직후 1회 업로드** | 1차 로컬 플레이어 데이터 보존 |

> 위 전략을 적용하면 **학생 1명이 Stage 1~10을 완주해도 약 30~50 Write, 5~10 Read**만 소모하므로, 무료 플랜만으로도 하루 수백 명의 동시 학습자를 안정적으로 수용할 수 있습니다.

---

## 7. 2차 심화 과정 구현 체크리스트

- [ ] Firebase Console에서 프로젝트 생성 (`kinghistory` 등) 및 웹 앱 등록
- [ ] Authentication 활성화 (익명 로그인 + Google 로그인) 및 승인된 도메인에 `djqanrudgns12.github.io` 추가
- [ ] Firestore Database 생성 (리전: `asia-northeast3` 서울 권장) 및 `firestore.rules` / `firestore.indexes.json` 배포
- [ ] 패키지 설치: `npm install firebase`
- [ ] `src/03-infrastructure/firebase/firebaseApp.ts` 작성 (환경 변수 미설정 시 자동 로컬 폴백)
- [ ] `src/03-infrastructure/firebase/FirebaseProgressRepository.ts` & `HybridProgressRepository.ts` 구현
- [ ] Zod(`package.json`에 이미 설치됨)로 Firestore 읽기/쓰기 스키마 런타임 검증 추가
- [ ] 로컬 IndexedDB 기존 세이브 → Firebase 최초 업로드 마이그레이션 모달 추가
- [ ] 로비에 계정 연동 버튼 및 난이도별 리더보드 뷰 추가
- [ ] GitHub Repository `Settings → Secrets and variables → Actions`에 `VITE_FIREBASE_*` 값 등록 및 `.github/workflows/deploy.yml` 빌드 `env:` 연결
