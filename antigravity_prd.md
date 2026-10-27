# [ANTIGRAVITY MASTER PROMPT] 역사 방탈출: 황실 수장고의 비밀 (The Obsidian Vault)
> **문서 목적:** 본 문서는 Antigravity 개발 에이전트가 즉시 읽고 실행해야 하는 **최상위 마스터 프롬프트(Master Prompt)**이자 **완성형 제품 요구사항 정의서(PRD)** 및 **단계별 세부 개발 계획서(Implementation Plan)**입니다.

---

## PART 0. Antigravity 에이전트 시스템 지침 및 커스텀 룰 (System Directives)

당신은 최고 수준의 풀스택 게임/웹 아키텍트이자 하이엔드 디자인 시스템 엔지니어입니다. 본 프로젝트를 구현할 때 아래 **7대 핵심 원칙 및 워크플로우**를 절대적으로 준수하십시오.

1. **TCREI 및 CRUD 원칙의 코드화:**
   - 본 문서의 **TCREI (Task, Context, References, Evaluate, Iterate)** 명세와 **CRUD (Create, Read, Update, Delete)** 데이터 생명주기를 모든 도메인 모델과 UI 상태에 100% 반영하십시오.
2. **마크다운 문서 동기화:**
   - 아키텍처 변경이나 진행 상황 업데이트 시 본 마크다운(`ANTIGRAVITY_MASTER_PRD_AND_PLAN.md`)의 체크리스트를 실시간으로 갱신하십시오.
3. **자율 결정 금지 및 선다형 질의 (Multiple-Choice Elicitation Rule - 최우선 규칙):**
   - 구현 중 모호한 사항이나 아키텍처 선택지가 발생하면 **절대 임의로 판단하여 코딩하지 마십시오.**
   - **첫 번째 코드 파일을 생성하기 전**, 반드시 본 문서 **PART 9**에 정의된 **[사전 구현 확인용 선다형 질의서]**를 사용자에게 먼저 출력하고, 사용자의 선택(예: `1-A, 2-B...`)을 입력받은 뒤에 **PART 8의 세부 개발 계획 Phase 1**부터 실행하십시오.
4. **UI/UX 3대 가치(편의성·기능성·심미성) 및 텍스트 와이어프레임 준수:**
   - **PART 7**에 설계된 텍스트 와이어프레임의 레이아웃 구조와 프리미엄 커머스 3열 그리드(`3-item merchandising grid`) 규격을 픽셀 단위로 구현하십시오.
5. **클린 아키텍처 (Clean Architecture) 강제:**
   - `Presentation` -> `Application` -> `Domain` -> `Infrastructure` 4계층 분리 원칙을 지키며, 의존성 역전 원칙(DIP)을 통해 언제든 로컬 스토리지(`IndexedDB`)에서 원격 서버 DB(`Supabase` / `PostgreSQL`)로 무중단 전환할 수 있도록 설계하십시오.
6. **AI Slop 원천 배제 (Zero AI Slop Policy):**
   - 무분별한 네온 보라/파랑 그라데이션, 과도한 글래스모피즘 블러, 임의의 헥사코드(One-off colors), 불필요한 장식용 이모지를 전면 금지합니다. 오직 **PART 6**에 정의된 **"Obsidian Gold"** 시맨틱 디자인 토큰만 사용하십시오.
7. **GitHub 및 Reddit 검증 알고리즘 및 최신 기술 스택 적용:**
   - 레거시 코드(jQuery, 전역 상태 오염, `setInterval` 타이머)를 금지하고, 검증된 최신 라이브러리와 수학적 알고리즘(Seeded Fisher-Yates, Poisson-Disc Sampling, HFSM, `performance.now()` 델타 타이머)을 사용하십시오.

---

## PART 1. TCREI 프레임워크 기반 PRD 개요 (Executive Summary)

### 1.1 [T] Task (핵심 과업 정의)
- **프로젝트명:** 역사 방탈출: 황실 수장고의 비밀 (*History Escape: The Obsidian Vault*)
- **핵심 목표:** 한국사 8대 시대(10개 스테이지)를 배경으로, 숨겨진 위인/유물 15개 탐색, $80\text{s}$ 제한 시간 역사 퀴즈, $5\text{m}$ 거리 제약 열쇠 및 좁은 틈 조합 기믹(자석+끈+긴 막대기), 10슬롯 시대 복원 제단(오답 시 처음으로 리셋)을 결합한 하이엔드 교육용 2D 방탈출 프로그램 구축.
- **이중 배포 타겟 (Dual Release Target):**
  1. **GitHub Pages 웹 배포:** 루트 `index.html` 진입점 기반의 고성능 정적 웹 애플리케이션 (SPA).
  2. **무서버 단독 실행 `.exe` 배포:** 별도 백엔드나 런타임 설치 없이 Windows 환경에서 즉시 실행되는 포터블 `.exe` 패키징 (Tauri v2 또는 Electron Builder 연동).

### 1.2 [C] Context (제품 맥락 및 사용자 환경)
- **세계관 컨텍스트:** 플레이어는 황실 비밀 수장고(Obsidian Vault)의 수석 큐레이터(남/여 캐릭터 선택)가 되어, 뒤엉킨 시공간 속 10개의 역사 밀실을 탐사하고 시대별 핵심 유물과 위인의 기록을 제단에 복원해야 합니다.
- **교육적 컨텍스트 (Education-First Architecture):**
  - **학습자 뷰 (Learner View):** 캐릭터 이동, 단서 탐색, 도구 조합, $80\text{s}$ 퀴즈 풀이, 시대별 설명 열람, 유물 도감 수집, 즉각적이고 격려하는 학습 피드백 제공.
  - **교사 뷰 (Teacher View):** 학생별/학급별 진도율 확인, 스테이지별 정답률 및 문제 풀이 소요 시간 분석, 퀴즈 문항/힌트/유물 데이터를 추가·수정·삭제(CRUD)하고 JSON/URL로 배포하는 교실 데이터 관리 환경 제공.

### 1.3 [R] References (검증된 기술 레퍼런스 및 표준)
- **프론트엔드 코어:** `React 19` + `TypeScript 5.8` + `Vite 6` (단일 번들 최적화 및 GitHub Pages 호환성 확보)
- **2D 월드/물리 렌더링 엔진:** `Phaser 3 (v3.85+)` 또는 `PixiJS v8` (타일맵 충돌, 캐릭터 애니메이션, $5\text{m}$ 거리 계산, 오브젝트 상호작용)
- **상태 관리:** `Zustand v5` + `Immer` (게임 루프 유한 상태 머신 및 인벤토리/제단 슬롯 불변성 관리)
- **스타일 및 디자인 시스템:** `Tailwind CSS v4` + Strict CSS Custom Properties (`Obsidian Gold` 토큰 시스템)
- **클라이언트 DB & 추상화:** `Dexie.js (IndexedDB Wrapper)` + `Zod` (런타임 스키마 검증 및 서버 DB 마이그레이션 호환)
- **사운드 엔진:** `Howler.js` + `Web Audio API` (시대별 BGM 크로스페이드 및 타이머 긴박음 합성)
- **데스크톱 패키징:** `Tauri v2` (Rust 기반 경량 `.exe` 추출)

### 1.4 [E] Evaluate (품질 평가 및 성공 지표)
- **성능 지표:** 초기 로드 시 First Contentful Paint $1.2\text{s}$ 이하, 2D 캔버스 렌더링 $60\text{fps}$ 고정, Cumulative Layout Shift (CLS) $0.00$.
- **접근성 지표:** WCAG 2.2 AA 명도 대비($4.5:1$ 이상) 100% 충족, 키보드 단독 플레이 가능, 모든 터치 타겟 최소 $44\text{px} \times 44\text{px}$ 이상.
- **게임 로직 무결성:** 15개 오브젝트 스폰 위치 중복 $0\%$, 열쇠 및 재료 간 최소 거리 $5\text{m}$($320\text{px}$) $100\%$ 보장, $80\text{s}$ 타이머 오차 범위 $\pm 16\text{ms}$ 이내.

### 1.5 [I] Iterate (확장 및 반복 개선 구조)
- **Phase 1 (Local Serverless):** 정적 JSON 시드 데이터 + `IndexedDB` 기반 로컬 저장소 운영.
- **Phase 2 (Classroom Sync):** URL 압축 해시(`lz-string`) 및 JSON Export/Import를 통한 무서버 학급 문제 공유.
- **Phase 3 (Cloud DB Switch):** 환경 변수(`VITE_DATA_PROVIDER=supabase`) 변경만으로 `IndexedDBRepository`에서 `RemoteSqlRepository`로 코드 수정 없이 전환.

---

## PART 2. 클린 아키텍처 (Clean Architecture) 및 폴더 구조

오류 격리와 기능 확장이 용이하도록 4계층 클린 아키텍처로 설계합니다.

```text
history-escape-obsidian/
├── index.html                          # GitHub Pages 메인 엔트리 (Pretendard 폰트 및 메타 정의)
├── package.json                        # 최신 의존성 및 웹/EXE 빌드 스크립트
├── vite.config.ts                      # GitHub Pages 상대 경로(base: './') 및 번들 최적화 설정
├── src-tauri/                          # Tauri v2 독립 실행형 .exe 빌드 설정 디렉토리
│   ├── tauri.conf.json
│   └── src/main.rs
├── public/
│   ├── assets/
│   │   ├── sprites/                    # 남/여 캐릭터, 시대별 유물/위인, 가구/창살 타일셋
│   │   ├── audio/                      # 8대 시대별 BGM 및 효과음(SFX)
│   │   └── data/seed-database.json     # 초기 10스테이지x15문항 정규화 시드 데이터
├── src/
│   ├── 01-domain/                      # [Domain Layer] 순수 비즈니스 규칙 (외부 라이브러리 의존성 Zero)
│   │   ├── entities/
│   │   │   ├── Era.ts                  # 8대 시대 엔티티
│   │   │   ├── Stage.ts                # 10개 스테이지 엔티티
│   │   │   ├── HistoricalObject.ts     # 위인/유물 엔티티 (정답 10 / 함정 5 구분)
│   │   │   ├── Quiz.ts                 # 80초 퀴즈 엔티티
│   │   │   ├── CraftingRecipe.ts       # 자석+끈+막대기 조합 엔티티
│   │   │   ├── AltarSlot.ts            # 10칸 제단 슬롯 및 힌트 엔티티
│   │   │   └── PlayerCharacter.ts      # 남/여 캐릭터 및 인벤토리 엔티티
│   │   ├── value-objects/
│   │   │   ├── Coordinate2D.ts         # 미터(m) <-> 픽셀(px) 변환 및 유클리드 거리 계산
│   │   │   └── Timer80s.ts             # 80초 고정밀 타이머 값 객체
│   │   ├── repositories/               # [DB 전환 핵심] 추상 레포지토리 인터페이스
│   │   │   ├── IStageRepository.ts
│   │   │   ├── IQuizRepository.ts
│   │   │   ├── IProgressRepository.ts
│   │   │   └── ITeacherAnalyticsRepository.ts
│   │   └── errors/
│   │       └── DomainErrors.ts         # 커스텀 도메인 에러 (TimeParadoxResetError 등)
│   │
│   ├── 02-application/                 # [Application Layer] 유스케이스 및 상태 머신 (HFSM)
│   │   ├── use-cases/
│   │   │   ├── SpawnStageObjectsUseCase.ts   # 15개 랜덤 스폰 & 5m 거리 보장 알고리즘
│   │   │   ├── SolveQuizUseCase.ts           # 80초 퀴즈 검증 및 아이템 획득 처리
│   │   │   ├── CraftKeyToolUseCase.ts        # 자석+끈+막대기 조합 및 좁은 틈 열쇠 획득
│   │   │   ├── VerifyAltarSlotsUseCase.ts    # 10슬롯 정오답 검증 & 실패 시 Stage 1 리셋
│   │   │   └── ManageClassroomDataUseCase.ts # 교사용 CRUD 유스케이스
│   │   └── state-machines/
│   │       ├── GameFlowStore.ts        # 전체 게임 루프 상태 머신 (Zustand)
│   │       └── AudioController.ts      # 시대별 BGM/SFX 상태 제어
│   │
│   ├── 03-infrastructure/              # [Infrastructure Layer] DB 어댑터 및 외부 API 구현체
│   │   ├── database/
│   │   │   ├── DexieDatabase.ts        # IndexedDB 로컬 데이터베이스 테이블 정의
│   │   │   ├── LocalStageRepository.ts # 무서버 환경 구현체 (기본값)
│   │   │   └── RemoteSqlRepository.ts  # 추후 서버 DB(PostgreSQL/Supabase) 전환용 어댑터
│   │   └── storage/
│   │       └── SeedLoader.ts           # 초기 JSON 시드 무결성 검증(Zod) 및 적재
│   │
│   └── 04-presentation/                # [Presentation Layer] Obsidian Gold UI & 2D 캔버스
│       ├── styles/
│       │   └── obsidian-gold-tokens.css # 엄격한 시맨틱 디자인 토큰 정의
│       ├── canvas/
│       │   ├── EscapeRoomScene.ts      # 2D 방탈출 맵, 캐릭터 이동, 좁은 틈/제작대 렌더링
│       │   └── SpatialRadarHUD.ts      # 5m 거리 표시 및 상호작용 프롬프트
│       ├── components/
│       │   ├── primitives/             # Button, Card, Modal, Input, Toast, Skeleton, EmptyState
│       │   ├── lobby/                  # 히어로 배너, 남/여 캐릭터 선택, 3열 시대 컬렉션 그리드
│       │   ├── gameplay/               # 80초 퀴즈 모달, 제작대 조합 UI, 10슬롯 복원 제단 UI
│       │   └── teacher/                # 교사용 학급 진도 테이블, 퀴즈 CRUD 폼, 데이터 Export
│       └── App.tsx                     # 전역 에러 바운더리 및 라우팅
```

---

## PART 3. 서버 DB 전환 대비 정규화 스키마 & CRUD 매트릭스

현재는 서버 없이 브라우저 `IndexedDB`와 정적 JSON으로 동작하지만, 언제든 관계형 DB(PostgreSQL/MySQL)로 즉시 이관할 수 있도록 **제3정규형(3NF)** 기반 스키마로 설계합니다.

### 3.1 핵심 데이터 테이블 명세 (Relational Schema)

```sql
-- 1. 시대 테이블 (8대 시대)
CREATE TABLE eras (
    era_id VARCHAR(32) PRIMARY KEY,           -- 예: 'ERA_01_STONE', 'ERA_03_THREE_KINGDOMS'
    era_name_ko VARCHAR(64) NOT NULL,         -- 예: '석기시대', '삼국시대와 가야'
    era_name_en VARCHAR(64) NOT NULL,
    chronological_order INT NOT NULL UNIQUE,  -- 1 ~ 8
    description_summary TEXT NOT NULL,        -- 시대 핵심 설명 (브리핑용)
    bgm_track_key VARCHAR(64) NOT NULL,       -- 시대 전용 배경음악 키
    ambient_theme_token VARCHAR(64) NOT NULL  -- 시대별 배경 아트워크 테마 키
);

-- 2. 스테이지 테이블 (총 10개 스테이지)
CREATE TABLE stages (
    stage_id VARCHAR(32) PRIMARY KEY,         -- 'STAGE_01' ~ 'STAGE_10'
    stage_number INT NOT NULL UNIQUE,         -- 1 ~ 10
    era_id VARCHAR(32) NOT NULL REFERENCES eras(era_id),
    stage_title VARCHAR(128) NOT NULL,
    map_width_meters NUMERIC(5,2) DEFAULT 24.00, -- 기본 24m (1536px)
    map_height_meters NUMERIC(5,2) DEFAULT 18.00,-- 기본 18m (1152px)
    narrow_gap_type VARCHAR(64) NOT NULL,     -- 'IRON_BARS'(창살 너머), 'UNDER_CABINET'(가구 밑) 등
    key_min_distance_meters NUMERIC(4,2) DEFAULT 5.00, -- 최소 5.00m 거리 제약
    briefing_lore TEXT NOT NULL
);

-- 3. 역사 오브젝트 테이블 (스테이지당 15개 스폰: 정답 10개 + 타 시대 함정 5개)
CREATE TABLE historical_objects (
    object_id VARCHAR(64) PRIMARY KEY,
    stage_id VARCHAR(32) NOT NULL REFERENCES stages(stage_id),
    actual_era_id VARCHAR(32) NOT NULL REFERENCES eras(era_id),
    category VARCHAR(16) NOT NULL CHECK (category IN ('ARTIFACT', 'FIGURE')), -- 물건(유물) / 위인
    name_ko VARCHAR(64) NOT NULL,
    is_stage_answer BOOLEAN NOT NULL,         -- TRUE: 해당 시대 대표 정답(10개), FALSE: 함정 오답(5개)
    altar_slot_index INT NULL CHECK (altar_slot_index BETWEEN 1 AND 10), -- 정답일 경우 매칭되는 제단 칸 번호(1~10)
    altar_slot_hint TEXT NULL,                -- 제단 칸에 표시될 위인/물건 힌트
    hiding_spot_label VARCHAR(128) NOT NULL,  -- 숨겨진 장소 설명 (예: '고구려 벽화 병풍 뒤편')
    historical_desc TEXT NOT NULL,            -- 획득 후 도감에 표시될 상세 역사 해설
    sprite_asset_key VARCHAR(128) NOT NULL
);

-- 4. 역사 퀴즈 테이블 (스테이지당 15문제, 오브젝트와 1:1 매핑, 제한시간 80초)
CREATE TABLE quizzes (
    quiz_id VARCHAR(64) PRIMARY KEY,
    object_id VARCHAR(64) NOT NULL UNIQUE REFERENCES historical_objects(object_id),
    stage_id VARCHAR(32) NOT NULL REFERENCES stages(stage_id),
    time_limit_seconds INT NOT NULL DEFAULT 80, -- 고정 80초 제한
    question_text TEXT NOT NULL,
    options_json JSONB NOT NULL,              -- 4지선다 또는 단답형 보기 배열
    correct_answer VARCHAR(256) NOT NULL,
    explanation_text TEXT NOT NULL            -- 정오답 후 제공되는 교육용 해설
);

-- 5. 열쇠 조합 기믹 및 재료 테이블 (자석 + 끈 + 긴 막대기 -> 제작대 조합)
CREATE TABLE crafting_gimmicks (
    gimmick_id VARCHAR(64) PRIMARY KEY,
    stage_id VARCHAR(32) NOT NULL UNIQUE REFERENCES stages(stage_id),
    material_magnet_name VARCHAR(64) NOT NULL,   -- 예: '천연 자철석(지남철 조각)'
    material_magnet_cryptic_hint TEXT NOT NULL,  -- 고난도 힌트 1
    material_cord_name VARCHAR(64) NOT NULL,     -- 예: '질긴 삼베 명주실 끈'
    material_cord_cryptic_hint TEXT NOT NULL,    -- 고난도 힌트 2
    material_rod_name VARCHAR(64) NOT NULL,      -- 예: '부러진 장창의 긴 대나무 자루'
    material_rod_cryptic_hint TEXT NOT NULL,     -- 고난도 힌트 3
    crafted_tool_name VARCHAR(64) NOT NULL,      -- 예: '자석 인양 장대'
    narrow_gap_key_desc TEXT NOT NULL            -- 좁은 틈에 숨겨진 열쇠 묘사
);

-- 6. 학습자 진행도 및 교사용 분석 로그 테이블
CREATE TABLE learner_progress (
    session_id VARCHAR(64) PRIMARY KEY,
    learner_name VARCHAR(64) NOT NULL,
    character_gender VARCHAR(16) NOT NULL CHECK (character_gender IN ('MALE', 'FEMALE')),
    current_stage_number INT NOT NULL DEFAULT 1,
    unlocked_stage_max INT NOT NULL DEFAULT 1,
    reset_count INT NOT NULL DEFAULT 0,          -- 제단 오답으로 처음으로 리셋된 횟수
    inventory_json JSONB NOT NULL DEFAULT '[]',  -- 현재 스테이지 획득 유물/위인/조합재료 목록
    altar_state_json JSONB NOT NULL DEFAULT '{}',-- 10칸 제단 배치 현황
    quiz_logs_json JSONB NOT NULL DEFAULT '[]',  -- 문제별 소요시간(80초 대비) 및 정오답 이력
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 3.2 도메인별 상세 CRUD 매트릭스

| 도메인 모듈 | Create (생성) | Read (조회) | Update (수정) | Delete (삭제/초기화) |
| :--- | :--- | :--- | :--- | :--- |
| **1. 캐릭터 & 세션 (`PlayerSession`)** | 시작하기 클릭 후 성별(`MALE`/`FEMALE`) 및 닉네임 선택 시 신규 세션 레코드 생성 | 현재 캐릭터 위치$(x, y)$, 보유 인벤토리, 해금된 시대 도감 조회 | 캐릭터 이동 좌표, 열쇠 획득 상태, 현재 스테이지 번호 실시간 자동 저장(Autosave) | **[제단 검증 실패 페널티]** 오답 배치 시 현재 진행 세션을 Stage 1 초기 상태로 즉시 리셋 |
| **2. 은폐 유물/위인 15선 (`HistoricalObject`)** | 스테이지 진입 시 15개 오브젝트(정답 10 + 함정 5)를 시드 기반 랜덤 좌표에 인스턴스화 | 맵 탐색 중 상호작용 반경($1.2\text{m}$) 진입 시 은폐 오브젝트 실루엣 및 단서 조회, 교사 뷰에서 전체 목록 조회 | $80\text{s}$ 퀴즈 정답 시 오브젝트 상태를 `HIDDEN` $\rightarrow$ `COLLECTED`로 변경, 교사 뷰에서 명칭/해설 수정 | 스테이지 재시작 시 맵 내 스폰 인스턴스 메모리 해제, 교사 뷰에서 커스텀 오브젝트 삭제 |
| **3. $80\text{s}$ 역사 퀴즈 (`Quiz`)** | 교사 뷰에서 새로운 시대별 문제·보기·해설 생성 (인라인 폼 검증 포함) | 위인/유물 발견 즉시 매핑된 퀴즈 호출 및 $80\text{s}$ 타이머 가동 | 남은 시간($\Delta t$) 차감, 정답 제출 시 풀이 소요 시간 기록 및 해설 해금 | 타이머 $0.0\text{s}$ 도달 시 퀴즈 세션 종료 및 오브젝트 재은폐(쿨다운 부여) |
| **4. 10슬롯 복원 제단 (`AltarSlot`)** | 스테이지 로드 시 10개의 빈 제단 슬롯과 각 슬롯별 고유 역사 힌트 텍스트 생성 | 각 슬롯(1~10번)의 힌트 문구 및 현재 장착된 유물/위인 정보 조회 | 인벤토리에서 드래그/클릭하여 슬롯에 유물 장착 또는 슬롯 간 위치 교체 | 슬롯에서 인벤토리로 장착 해제(Unequip), 또는 제단 검증 실패 시 전체 슬롯 강제 초기화 |
| **5. 열쇠 & 제작대 (`CraftingGimmick`)** | 스테이지 진입 시 열쇠, 자석, 끈, 막대기, 제작대를 각각 최소 $5\text{m}$ 이상 이격하여 스폰, 조합 완료 시 `조합 도구` 아이템 생성 | 고난도 비문 힌트 조회, 제작대 레시피 슬롯 상태 조회, 좁은 틈(창살/가구 밑) 내부 열쇠 위치 확인 | 재료 3종 획득 상태 갱신, 제작대에서 `[자석+끈+긴 막대기]` 조합 실행 시 `열쇠 획득 가능` 상태로 전환 | 조합 완료 시 소모된 개별 재료 3종을 인벤토리에서 제거하고 완성된 인양 도구로 대체 |

---

## PART 4. 8대 시대 $\times$ 10개 스테이지 상세 콘텐츠 및 기믹 기획표

사용자가 요구한 **8개 시대 구분**을 모두 포함하면서, 역사적 볼륨이 큰 **삼국시대+가야**와 **조선시대**를 각 2개 스테이지로 세분화하여 **총 10개 스테이지**를 완벽하게 구성합니다.

### 4.1 10개 스테이지 마스터 테이블

| 스테이지 | 시대 구분 (8대 시대) | 공간 배경 & BGM 컨셉 | 정답 유물/위인 10선 (제단 봉안 대상) | 함정 오답 5선 (타 시대 교란용) | 좁은 틈 열쇠 위치 & 조합 재료 3종 (고난도 힌트 적용) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Stage 01** | **1. 석기시대** | **연천 전곡리 동굴과 암사동 움집**<br>*(BGM: 태고의 대지 - 뼈피리와 대자연 타악기 앰비언트)* | 1. 주먹도끼<br>2. 슴베찌르개<br>3. 빗살무늬 토기<br>4. 간석기(갈돌과 갈판)<br>5. 가락바퀴<br>6. 뼈바늘<br>7. 흑요석 석기<br>8. 조개더미(패총) 가면<br>9. 구석기 동굴 벽화가<br>10. 신석기 농경 부족장 | 비파형 동검, 상감청자, 팔만대장경, 거북선 도면, 호미(철제) | - **좁은 틈:** 거대 매머드 화석 갈비뼈 틈새 깊은 구덩이<br>- **재료:** 자철석 원석(자석) + 칡넝쿨 꼬임줄(끈) + 곧은 물푸레나무 가지(긴 막대기) |
| **Stage 02** | **2. 고조선** | **강화도 참성단 제단과 청동 제사장 밀실**<br>*(BGM: 천손의 개천 - 청동 방울과 고대 현악 울림)* | 1. 단군왕검<br>2. 비파형 동검<br>3. 거친무늬 거울<br>4. 미송리식 토기<br>5. 고인돌(탁자식) 축소모형<br>6. 팔조법(8조법) 목간<br>7. 청동 방울(팔주령)<br>8. 반달돌칼<br>9. 위만(준왕 대립 기록)<br>10. 홍익인간 제천 신녀 | 빗살무늬 토기, 세형 동검(초기철기), 금동대향로, 훈민정음 해례본, 자격루 | - **좁은 틈:** 무너진 북방식 고인돌 덮개돌 하단 좁은 석실 틈<br>- **재료:** 북방 자철석 조각 + 삼베 제례용 줄 + 청동 의식용 긴 창대 |
| **Stage 03** | **3. 삼국시대+가야 (I: 고구려·백제)** | **국내성 장군총 현실과 공주 무령왕릉 아치실**<br>*(BGM: 기마의 포효와 백제의 미소 - 거문고와 북)* | 1. 광개토대왕<br>2. 장수왕<br>3. 을지문덕<br>4. 근초고왕<br>5. 성왕<br>6. 계백<br>7. 백제 금동대향로<br>8. 무령왕릉 진묘수(석수)<br>9. 고구려 수렵도 벽화<br>10. 칠지도 | 김유신, 첨성대, 고려청자, 직지심체요절, 신미양요 어재연 수자기 | - **좁은 틈:** 무령왕릉 배수로 철창살 너머 깊은 수로 바닥<br>- **재료:** 요동성 자철석 + 백제 금실 비단끈 + 고구려 기병의 부러진 장창 자루 |
| **Stage 04** | **3. 삼국시대+가야 (II: 신라·가야)** | **경주 천마총 금관실과 김해 가야 철기 공방**<br>*(BGM: 황금의 나라와 가야금 12현의 공명)* | 1. 진흥왕(순수비)<br>2. 선덕여왕<br>3. 김유신<br>4. 원효대사<br>5. 김수로왕<br>6. 우륵(가야금)<br>7. 천마총 금관<br>8. 경주 첨성대 모형<br>9. 가야 판갑옷과 투구<br>10. 신라 토우장식 항아리 | 광개토대왕릉비, 주먹도끼, 왕건, 대동여지도, 대한제국 호조태환권 | - **좁은 틈:** 가야 단야로(제철 용광로) 뒤편 무거운 모루 밑바닥 틈새<br>- **재료:** 낙동강 자철 광석 + 가야금 명주 줄 + 신라 화랑의 대나무 수련봉 |
| **Stage 05** | **4. 후삼국시대** | **철원 태봉국 정전과 완산주 작전 지휘소**<br>*(BGM: 영웅들의 쟁패 - 긴박한 북소리와 대금 독주)* | 1. 견훤(후백제 왕)<br>2. 궁예(태봉 왕)<br>3. 왕건(고려 태조)<br>4. 신숭겸(공산전투 충신)<br>5. 최치원(시무 10조)<br>6. 도선국사(풍수지리설)<br>7. 후백제 완산주 성벽 전돌<br>8. 철원 궁예도성 석등<br>9. 나주 해전 전함 노<br>10. 공산 전투 갑주 | 이성계, 이순신, 단군왕검, 백제 금동대향로, 안중근 | - **좁은 틈:** 작전 지도 탁자 아래 잠긴 이중 철제 격자 창살 안쪽<br>- **재료:** 지남철 나침반 원석 + 군막 고정용 마끈 + 군령 깃발용 긴 장대 |
| **Stage 06** | **5. 고려시대 (I: 전기·중기)** | **강화도 장경판전과 강진 상감청자 가마터**<br>*(BGM: 비색의 선율 - 당악과 향악이 어우러진 아악)* | 1. 서희(강동 6주 외교)<br>2. 강감찬(귀주대첩)<br>3. 윤관(별무반)<br>4. 의천(해동천태종)<br>5. 지눌(수선사 결사)<br>6. 김부식(삼국사기)<br>7. 청자 상감운학문 매병<br>8. 팔만대장경(재조대장경) 경판<br>9. 해동통보(고려 화폐)<br>10. 은병(활구) | 정도전, 측우기, 빗살무늬 토기, 고종황제, 윤봉길 | - **좁은 틈:** 팔만대장경 판가(보관 선반) 최하단 통풍구 좁은 틈<br>- **재료:** 개경 송악산 자석 + 대장경 경판 묶음용 노끈 + 가마 불길 조절용 긴 쇠장대 |
| **Stage 07** | **5. 고려시대 (II: 후기·과학문화)** | **청주 흥덕사 금속활자 주조소와 화통도감**<br>*(BGM: 금속의 빛과 불꽃 - 편경과 장엄한 현악)* | 1. 일연(삼국유사)<br>2. 최무선(화통도감)<br>3. 문익점(목화씨 전래)<br>4. 공민왕(반원자주개혁)<br>5. 배중손(삼별초 항쟁)<br>6. 정몽주(단심가)<br>7. 직지심체요절(금속활자본)<br>8. 수월관음도(고려 불화)<br>9. 경천사지 10층 석탑 모형<br>10. 안향(성리학 도입) | 장영실, 훈민정음, 진흥왕, 비파형 동검, 김구 | - **좁은 틈:** 화통도감 화약 보관함 무거운 청동 궤짝 밑바닥 틈<br>- **재료:** 항해용 지남철 자석 + 문익점의 무명실 꼬임끈 + 금속활자 주조용 긴 주걱대 |
| **Stage 08** | **6. 조선시대 (I: 전기)** | **경복궁 집현전 어전 서고와 간의대 천문실**<br>*(BGM: 태평성대의 여명 - 종묘제례악 풍의 기품 있는 정악)* | 1. 세종대왕<br>2. 장영실<br>3. 이순신(한산도대첩)<br>4. 이황(성학십도)<br>5. 이이(십만양병설)<br>6. 신사임당(초충도)<br>7. 훈민정음 해례본<br>8. 자격루(물시계)<br>9. 측우기<br>10. 혼천의 | 정약용, 진주대첩 김시민 외 후삼국 견훤, 상감청자, 주먹도끼, 전봉준 | - **좁은 틈:** 자격루 구슬 작동 장치 내부의 좁은 황동 창살 안쪽<br>- **재료:** 천문 관측용 윤도(자석) + 고서 제본용 명주 노끈 + 간의대 별자리 지시용 긴 장대 |
| **Stage 09** | **6. 조선시대 (II: 후기) & 7. 대한제국** | **수원 화성 거중기 설계실과 덕수궁 석조전 집무실**<br>*(BGM: 개화와 실학의 교차 - 거문고와 근대 현악 실내악)* | 1. 영조(탕평비)<br>2. 정조(규장각·수원화성)<br>3. 정약용(목민심서·거중기)<br>4. 김정호(대동여지도)<br>5. 김홍도(씨름도)<br>6. 고종황제(대한제국 선포)<br>7. 이준(헤이그 특사)<br>8. 대한국 국제(황실 헌법)<br>9. 거중기 설계도면<br>10. 덕수궁 석조전 황실 어새 | 광개토대왕, 빗살무늬 토기, 팔만대장경, 궁예, 윤동주 | - **좁은 틈:** 덕수궁 석조전 라디에이터 철망과 무거운 오크 책장 사이 틈<br>- **재료:** 근대 물리학 실험용 말굽자석 + 거중기 도르래용 튼튼한 마끈 + 대동여지도 걸이용 긴 원목 봉 |
| **Stage 10** | **8. 일제강점기** | **상하이 대한민국 임시정부 비밀청사와 독립운동 암호실**<br>*(BGM: 꺼지지 않는 불꽃 - 비장한 피아노와 첼로 레퀴엠)* | 1. 안중근(하얼빈 의거)<br>2. 유관순(3·1 만세운동)<br>3. 김구(백범일지·임시정부)<br>4. 윤봉길(홍구공원 의거)<br>5. 김좌진(청산리 대첩)<br>6. 홍범도(봉오동 전투)<br>7. 안창호(신민회·흥사단)<br>8. 윤동주(하늘과 바람과 별과 시)<br>9. 주시경(우리말 큰사전 원고)<br>10. 태극기(김구 서명문 태극기) | 단군왕검, 진흥왕, 이성계, 자격루, 비파형 동검 | - **좁은 틈:** 일제 헌병대의 수색을 피해 비밀청사 마루 밑 철망 너머에 숨긴 이중 금고 틈<br>- **재료:** 무전기 다이나모 코어 자석 + 낙하산 보급용 나일론 끈 + 비밀 안테나용 긴 금속 파이프 |

> **설계 노트 (8대 시대 완결성):** 만약 사용자가 Stage 08을 조선시대 통합(전·후기), Stage 09를 대한제국 단독, Stage 10을 일제강점기 단독으로 분리하기를 원할 경우를 대비하여, `eras` 테이블과 `stages` 테이블은 외래키(`era_id`) 설정만 바꾸면 1초 만에 구성을 변경할 수 있도록 데이터 드리븐(Data-Driven) 구조로 설계되어 있습니다. (PART 9 선다형 질의에서 최종 확인)

### 4.2 제단 10칸 힌트 및 기믹 재료 고난도 힌트 예시 (Stage 08 조선 전기 기준)

- **10칸 복원 제단 슬롯 힌트 예시:**
  * `슬롯 #01 힌트:` *"어리석은 백성이 말하고자 하는 바가 있어도 마침내 제 뜻을 펴지 못하는 이가 많으니, 스물여덟 글자를 새로 만드노라."* $\rightarrow$ **정답: 훈민정음 해례본 (또는 세종대왕)**
  * `슬롯 #02 힌트:` *"관노 출신이나 그 재주가 비상하여 스스로 물이 흐르며 때를 알리는 시계를 만드니, 대호군에 임명하노라."* $\rightarrow$ **정답: 장영실**
  * `슬롯 #03 힌트:` *"학이 날개를 펼친 진형으로 한산도 앞바다에서 왜적의 주력 함대를 수장시킨 충무공."* $\rightarrow$ **정답: 이순신**
- **좁은 틈 열쇠 획득용 재료 3종 고난도 비문 힌트 예시:**
  * **자석(윤도 자철석) 힌트:** *"남쪽을 가리키는 거북의 바늘은 북극성을 등지고 서고(書庫)의 가장 어두운 현무(玄武)의 방위, 스물네 절기를 기록한 역서(曆書) 아래에 잠들어 있다."*
  * **끈(고서 제본용 명주 노끈) 힌트:** *"흩어진 낱장을 하나로 묶어 천 년을 잇는 오침안정법(五針眼訂法)의 다섯 번째 바늘구멍을 따라, 필사본 서랍의 이중 바닥을 들추어라."*
  * **긴 막대기(간의대 별자리 지시봉) 힌트:** *"하늘의 적도와 황도가 교차하는 구리 고리 너머, 구름을 가르는 가장 긴 나무 그림자가 드리운 동쪽 기둥 뒤편을 살펴라."*

---

## PART 5. GitHub / Reddit 검증 핵심 알고리즘 상세 설계

### 5.1 15개 오브젝트 랜덤 배치 & 최소 $5\text{m}$ 유클리드 거리 보장 스폰 알고리즘
- **단위 환산 규격:** 캐릭터의 평균 신장 및 타일 크기를 기준으로 $1\text{m} = 64\text{px}$로 정의합니다. 따라서 최소 거리 $5\text{m}$는 캔버스 좌표계에서 정확히 $320\text{px}$입니다.
- **거리 검증 수식:**
  $$d(P_i, P_j) = \sqrt{(x_i - x_j)^2 + (y_i - y_j)^2} \ge 5.0\text{m} \quad (320\text{px})$$
- **구현 로직 (`SpawnStageObjectsUseCase.ts`):**
  1. **Mulberry32 PRNG + Fisher-Yates Shuffle:** 스테이지 진입 시 시드(Seed)를 생성하여, 맵 내 정의된 25개 이상의 은폐 후보 좌표 풀(Candidate Hiding Spots Pool)을 시간 복잡도 $O(N)$의 Fisher-Yates 알고리즘으로 무작위 셔플합니다. 이를 통해 매 플레이마다 15개 오브젝트(정답 10개 + 함정 5개)의 위치가 완전히 달라집니다.
  2. **Rejection Sampling / Poisson-Disc 5m Solver:** 스테이지 탈출 열쇠(좁은 틈), 제작대(Workbench), 그리고 조합 재료 3종(자석, 끈, 막대기)의 좌표를 배치할 때는 기존의 모든 핵심 기믹 좌표 집합 $S$에 대하여 모든 $P \in S$와의 거리 $d(P_{\text{new}}, P) \ge 5.0\text{m}$ 조건을 만족하는 좌표만 채택합니다.

```typescript
// src/02-application/use-cases/SpawnStageObjectsUseCase.ts 핵심 검증 로직
export const PIXELS_PER_METER = 64;
export const MIN_KEY_GIMMICK_DISTANCE_METERS = 5.0;

export function calculateDistanceInMeters(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy) / PIXELS_PER_METER;
}

export function selectSpacedGimmickPoints(
  candidates: Point2D[],
  requiredCount: number,
  minDistanceMeters: number = MIN_KEY_GIMMICK_DISTANCE_METERS
): Point2D[] {
  const shuffled = fisherYatesShuffle([...candidates]);
  const selected: Point2D[] = [];

  for (const candidate of shuffled) {
    const isFarEnough = selected.every(
      (existing) => calculateDistanceInMeters(candidate, existing) >= minDistanceMeters
    );
    if (isFarEnough) {
      selected.push(candidate);
      if (selected.length === requiredCount) break;
    }
  }

  if (selected.length < requiredCount) {
    throw new Error(`5m 거리 제약을 만족하는 스폰 좌표가 부족합니다.`);
  }
  return selected;
}
```

### 5.2 $80\text{s}$ 고정밀 델타 타임(Delta-Time) 퀴즈 타이머
브라우저 탭 비활성화나 프레임 드랍 시 `setInterval`이 일으키는 시간 지연(Drift)을 방지하기 위해, `requestAnimationFrame`과 고해상도 타임스탬프 `performance.now()`를 결합합니다.
- 남은 시간 계산식:
  $$T_{\text{remaining}}(t) = \max\left(0, 80.0 - \frac{t_{\text{now}} - t_{\text{start}}}{1000}\right)$$
- 남은 시간이 $15.0\text{s}$ 이하로 진입하면 UI 토큰이 `--state-warning`(`#D49B35`)으로, $5.0\text{s}$ 이하로 진입하면 `--state-danger`(`#C8524B`) 및 경고 아이콘 펄스 상태로 전환됩니다.

### 5.3 10슬롯 제단 검증 및 '처음으로 리셋' 유한 상태 머신 (HFSM)
제단 검증 버튼(`[역사 봉안 검증 실행]`) 클릭 시 아래의 엄격한 검증 규칙이 작동합니다:
1. **조건 A (완전성):** 10개의 슬롯(`slot_1` ~ `slot_10`)에 모두 오브젝트가 배치되어 있는가? (`placedCount === 10`)
2. **조건 B (정통성 - 함정 배제):** 배치된 10개 오브젝트의 `is_stage_answer`가 모두 `true`인가? (5개의 타 시대 함정 오브젝트가 단 1개라도 포함되면 즉시 실패)
3. **조건 C (정합성):** 각 슬롯 `i`에 배치된 오브젝트의 `altar_slot_index === i`인가?
4. **결과 처리:**
   - **모두 충족 ($\text{A} \land \text{B} \land \text{C} = \text{True}$):** 제단 봉인 해제 완료! 이때 플레이어가 제작대에서 만든 `[자석 인양 도구]`로 좁은 틈에서 꺼낸 `[시대 열쇠]`까지 소지하고 있다면 다음 스테이지(또는 최종 엔딩)로 진입합니다.
   - **하나라도 불충족 ($\text{False}$):** **"시공간 왜곡 발생: 시대를 대표하지 않는 유물이 섞여 있거나 봉안이 불완전합니다!"** 경고 모달 출력 후, 플레이어의 스테이지 진행도를 **처음으로(Stage 01 초기 상태)** 즉시 리셋하고 `reset_count`를 $+1$ 증가시킵니다.

---

## PART 6. "Obsidian Gold" 디자인 시스템 토큰 & 11대 프로덕션 증강 명세

### 6.1 시맨틱 디자인 토큰 정의 (`obsidian-gold-tokens.css`)
코드베이스 전체에서 아래 정의된 토큰 외의 임의 색상(One-off color)이나 임의 그림자 사용을 엄격히 금지합니다.

```css
:root {
  /* 1. Core 5-Token Palette (Obsidian Gold Foundation) */
  --color-canvas: #0D0D0F;           /* Low-glare deep obsidian matte background */
  --color-surface: #17171B;          /* Primary card, panel, inventory slot surface */
  --color-text-primary: #F4F0E8;     /* Warm ivory high-legibility primary copy */
  --color-action-primary: #B99A5E;   /* Brushed champagne gold primary action & focus */
  --color-accent: #64563D;           /* Muted antique bronze structural accent */

  /* 2. Extended Semantic Surface & Text Tokens */
  --color-surface-elevated: #202026; /* Modals, drawers, popovers, active workbench */
  --color-surface-interactive: #26262E;
  --color-text-muted: #A39E93;       /* Metadata, historical annotations, secondary labels */
  --color-text-disabled: #5E5B54;
  --color-text-on-gold: #0D0D0F;     /* High-contrast dark text on #B99A5E primary buttons */

  /* 3. Semantic Border & Hairline Rules */
  --border-hairline-gold: 1px solid rgba(185, 154, 94, 0.24);
  --border-subtle: 1px solid #2A2A32;
  --border-focus-ring: 2px solid #B99A5E;

  /* 4. Semantic Status Tokens (WCAG 2.2 AA Compliant + Always paired with icons) */
  --color-success: #4E9F6E;
  --color-success-bg: rgba(78, 159, 110, 0.14);
  --color-warning: #D49B35;
  --color-warning-bg: rgba(212, 155, 53, 0.14);
  --color-danger: #C8524B;
  --color-danger-bg: rgba(200, 82, 75, 0.16);

  /* 5. Typography System (Pretendard + 1.25 Modular Scale) */
  --font-sans: 'Pretendard Variable', 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif;
  --text-xs: 0.64rem;    /* 10.24px - Micro badges & coordinates */
  --text-sm: 0.8rem;     /* 12.80px - Captions, hints, metadata */
  --text-base: 1.0rem;   /* 16.00px - Comfortable Korean/Latin body copy */
  --text-lg: 1.25rem;    /* 20.00px - Section subheadings */
  --text-xl: 1.563rem;   /* 25.00px - Modal & Stage titles */
  --text-2xl: 1.953rem;  /* 31.25px - Editorial Hero display */
  --text-3xl: 2.441rem;  /* 39.06px - Vault Master headline */

  /* 6. Geometry, Spacing Rhythm (8px base) & Elevation */
  --radius-component: 10px;
  --space-1: 8px;
  --space-2: 16px;
  --space-3: 24px;
  --space-4: 32px;
  --space-6: 48px;
  --space-8: 64px;
  --shadow-elevated: 0 16px 40px -8px rgba(5, 5, 7, 0.78), 0 0 0 1px rgba(185, 154, 94, 0.18);

  /* 7. Restrained Motion System */
  --duration-fast: 180ms;
  --duration-normal: 220ms;
  --duration-slow: 260ms;
  --ease-obsidian: cubic-bezier(0.22, 1, 0.36, 1);

  /* 8. Z-Index Scale */
  --z-canvas: 1;
  --z-hud: 10;
  --z-drawer: 30;
  --z-modal: 50;
  --z-toast: 70;
  --z-tooltip: 90;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-fast: 0ms;
    --duration-normal: 0ms;
    --duration-slow: 0ms;
  }
}
```

### 6.2 14대 시스템 상태(System States) 디자인 매트릭스

| 상태 (State) | 시각적 토큰 표현 (Obsidian Gold) | 비색상 단서 (Non-Color Cue) & UX 라이팅 |
| :--- | :--- | :--- |
| **1. Initial** | 배경 `--color-surface`, 보더 `--border-subtle`, 텍스트 `--color-text-primary` | 기본 정적 아이콘 및 명확한 행동 유도 라벨 표시 |
| **2. Hover** | 배경 `--color-surface-interactive`, 보더 `--border-hairline-gold` ($180\text{ms}$ 전이) | 커서 포인터 변경, 미세한 골드 헤어라인 조도 상승 |
| **3. Active** | 배경 `#141418`, 골드 보더 불투명도 $60\%$, `scale(0.99)` | 촉각적인 눌림 피드백 제공 |
| **4. Focus-Visible** | 외곽선 `2px solid #B99A5E`, `outline-offset: 2px` | 키보드 `Tab` 이동 시 모든 컨트롤에서 선명한 골드 포커스 링 표시 |
| **5. Selected** | 좌측 `3px solid #B99A5E` 액센트 바 + `--color-surface-elevated` | 체크(`[v]`) 아이콘 및 `"선택됨"` 스크린리더 `aria-selected="true"` 부여 |
| **6. Disabled** | 배경 `#121215`, 텍스트 `--color-text-disabled`, `opacity: 0.55` | 잠금 자물쇠 아이콘 병기 + 비활성 사유 툴팁 제공 (예: `"재료 3종을 먼저 수집하세요"`) |
| **7. Loading** | 골드 헤어라인 스피너 + 버튼 내 텍스트 유지 | `"수장고 기록을 불러오는 중..."` (`aria-busy="true"`) |
| **8. Skeleton** | `#17171B`와 `#202026` 사이의 저속($260\text{ms}$) 펄스 플레이스홀더 | 실제 카드/그리드와 $100\%$ 동일한 치수로 레이아웃 이동(CLS) 차단 |
| **9. Empty** | 절제된 골드 라인 아트 아이콘 + `--color-text-muted` 안내문 | `"아직 수집한 시대 유물이 없습니다. 밀실의 가구와 병풍을 조사해 보세요."` + `[탐색 가이드 보기]` CTA |
| **10. Partial Data** | 수집된 슬롯(`4/10`)은 골드 보더, 미수집 슬롯은 점선(`dashed #64563D`) | 상단 진행률 배지 `[봉안 진행도: 40% (4/10)]` 명시 |
| **11. Offline** | 상단 배너 `--color-warning-bg` + `--color-warning` 보더 | `[오프라인 모드]` 아이콘 + `"네트워크 연결이 없어도 로컬 수장고에 모든 진행도가 안전하게 자동 저장됩니다."` |
| **12. Error** | `--color-danger-bg` 배경 + `--color-danger` 보더 | `[!]` 경고 아이콘 + 구체적 해결 문구 (예: `"제한 시간 80초가 경과했습니다. 유물을 다시 조사하여 재도전하세요."`) |
| **13. Success** | `--color-success-bg` 배경 + `#B99A5E` 골드 배지 | `[✓]` 인증 마크 + `"진품 유물 확인! 인벤토리에 봉안되었습니다."` |
| **14. Undo Feedback** | 하단 플로팅 토스트(`--color-surface-elevated`, `10px` 곡률) | `"제단 3번 칸에서 유물을 회수했습니다."` + `[실행 취소 (Z)]` 버튼 ($5\text{s}$ 유지) |

---

## PART 7. 주요 화면 텍스트 와이어프레임 (Text Wireframes)

프리미엄 커머스 구조(절제된 상단 내비게이션, 에디토리얼 히어로, 명확한 컬렉션 액션, 촉각적 유물 카드, **3열 머천다이징 그리드**)와 방탈출 플레이 뷰를 결합한 와이어프레임입니다.

### 7.1 [화면 1] 메인 로비 & 캐릭터 선택 + 3열 시대 아카이브 그리드 (Learner & Teacher 전환 포함)

```text
+--------------------------------------------------------------------------------------------------+
| [OBSIDIAN VAULT]   황실 역사 수장고 아카이브       [시대 연표] [유물 도감 (0/100)]  [모드: 학습자 | 교사] |
+--------------------------------------------------------------------------------------------------+
|                                                                                                  |
|  EDITION No. 01 - 10  |  IMPERIAL KOREAN HISTORY ARCHIVE                                         |
|  ==============================================================================================  |
|  역사 방탈출 : 시공간 수장고의 비밀                                                              |
|  석기시대부터 일제강점기까지, 8대 시대 10개의 밀실에 은폐된 위인과 유물을 검증하고               |
|  좁은 틈 너머의 열쇠를 조합하여 왜곡된 역사를 복원하십시오.                                      |
|                                                                                                  |
|  +--------------------------------------------+  +--------------------------------------------+  |
|  | [선택됨 ✓] 수석 큐레이터 : 남성 (이현)     |  | [ 선택 ] 수석 큐레이터 : 여성 (서윤)       |  |
|  | - 특성: 고문서 판독 및 유물 치수 정밀 계측 |  | - 특성: 금석문 해독 및 기믹 구조 분석      |  |
|  +--------------------------------------------+  +--------------------------------------------+  |
|                                                                                                  |
|  [ ▶ 선택한 캐릭터로 수장고 입장 (시작하기) ]        [ 이어하기 : Stage 03 삼국시대 I ]          |
|                                                                                                  |
+--------------------------------------------------------------------------------------------------+
|  COLLECTION ARCHIVE (3-ITEM MERCHANDISING GRID)        [검색: 유물/시대...] [필터: 전체 | 해금됨] |
|  ----------------------------------------------------------------------------------------------  |
|  +------------------------------+ +------------------------------+ +---------------------------+ |
|  | STAGE 01          [CLEAR ✓]  | | STAGE 02          [ACTIVE]   | | STAGE 03       [LOCKED 🔒]| |
|  | [석기시대]                   | | [고조선]                     | | [삼국시대 I : 고구려·백제]| |
|  | 구석기 동굴과 암사동 움집    | | 강화도 참성단과 청동 밀실    | | 장군총과 무령왕릉 현실    | |
|  | ---------------------------- | | ---------------------------- | | ------------------------- | |
|  | 복원 유물: 10 / 10 (100%)    | | 복원 유물: 4 / 10 (40%)      | | 복원 유물: 0 / 10 (0%)    | |
|  | 열쇠 기믹: 매머드 화석 틈새  | | 열쇠 기믹: 고인돌 덮개돌 틈  | | 열쇠 기믹: 배수로 창살 틈 | |
|  | [ 시대 설명 및 도감 열람 ]   | | [ ▶ 밀실 진입하기 ]          | | [ 선행 시대 복원 필요 ]   | |
|  +------------------------------+ +------------------------------+ +---------------------------+ |
+--------------------------------------------------------------------------------------------------+
```

### 7.2 [화면 2] 2D 방탈출 메인 플레이 뷰 (5m 거리 제약, 좁은 틈 열쇠, 제작대, 15개 은폐물)

```text
+--------------------------------------------------------------------------------------------------+
| [STAGE 08 : 조선시대 전기 - 집현전과 간의대]   BGM: ♫ 종묘제례악 정악 [음소거 M]   [시대 설명 ?] |
| 브레드크럼: 황실 수장고 > 6. 조선시대 > Stage 08 집현전 밀실          [단축키: I 인벤토리 | C 제작] |
+--------------------------------------------------------------------------------------------------+
|                                                                    | [수장고 탐색 현황 패널]     |
|   +------------------------------------------------------------+   | --------------------------- |
|   | [북쪽 벽면: 일월오봉도 병풍]     [10슬롯 시대 복원 제단]   |   | 1. 은폐 위인/유물 발견      |
|   |   (은폐 오브젝트 #1~#4 구역)       [봉안 현황: 7 / 10 칸]  |   |    탐색: 09 / 15 개 발견    |
|   |                                    [E: 제단 배치/검증]     |   |    (정답 10개 + 함정 5개)   |
|   |                                                            |   |                             |
|   |      [제작대 (Workbench)]                                  |   | 2. 탈출 열쇠 & 조합 재료    |
|   |       (자석+끈+막대기 조합)                                |   |    - 열쇠 상태: [미획득]    |
|   |       <--- 거리 6.4m --->        (@) 플레이어 캐릭터       |   |    - 자석: [✓ 윤도 자철석]  |
|   |                                   [WASD 이동 / Space 조사] |   |    - 끈  : [✓ 명주 노끈]    |
|   |                                                            |   |    - 막대: [미발견 - 힌트]  |
|   |                                     |                      |   |                             |
|   |                                  (5.8m 이격)               |   | [고난도 재료 비문 힌트]     |
|   |                                     v                      |   | "구름을 가르는 가장 긴 나무 |
|   | [서쪽 서가: 고문서 책장]         [좁은 틈: 자격루 창살 밑] |   |  그림자가 드리운 동쪽 기둥  |
|   |  (은폐 오브젝트 #5~#10)           *열쇠가 창살 너머에 있음 |   |  뒤편을 살펴라..."          |
|   |                                   (손이 닿지 않음! 도구필요)|   |                             |
|   +------------------------------------------------------------+   | [ 🛠️ 제작대 열기 (C) ]      |
|                                                                    | [ 🏛️ 10칸 제단 열기 (X) ]   |
+--------------------------------------------------------------------------------------------------+
| [하단 인벤토리 바 (획득한 유물/위인 및 도구)]                                                    |
| [1.세종대왕] [2.장영실] [3.훈민정음] [4.자격루] [5.측우기] [6.상감청자(?)] [7.자철석] [8.명주끈] |
+--------------------------------------------------------------------------------------------------+
```

### 7.3 [화면 3] 80초 타이머 역사 퀴즈 모달 & 제작대(Crafting Workbench) 모달

```text
+--------------------------------------------------------------------------------------------------+
| [MODAL 1: 위인/유물 발견 연계 퀴즈]                                              [ESC: 잠시 후퇴] |
| +----------------------------------------------------------------------------------------------+ |
| | [유물 발견 : 집현전 어전 서랍 속 고문서]                        ⏱️ 남은 시간 : 01:14.82 (80s) | |
| | [======================================================>                 ] (Tabular Numerals)| |
| |----------------------------------------------------------------------------------------------| |
| | Q. 조선 세종 대에 장영실 등이 제작한 자동 물시계로, 시간이 되면 인형이 종과 북, 징을 쳐서    | |
| |    시각을 알렸던 과학 기구의 이름은 무엇입니까?                                              | |
| |                                                                                              | |
| |  ( A ) 혼천의 (渾天儀)                         ( B ) 자격루 (自擊漏)  <-- [Focus / Selected] | |
| |  ( C ) 앙부일구 (仰釜日晷)                     ( D ) 측우기 (測雨器)                         | |
| |                                                                                              | |
| | * 80초 내에 정답을 맞히면 해당 유물을 획득하여 시대 복원 제단에 배치할 수 있습니다.          | |
| |                                                                     [ 정답 확정 및 유물 획득 ]| |
| +----------------------------------------------------------------------------------------------+ |
+--------------------------------------------------------------------------------------------------+

+--------------------------------------------------------------------------------------------------+
| [MODAL 2: 황실 공작 제작대 (좁은 틈 열쇠 인양 도구 조합)]                         [ESC: 닫기]    |
| +----------------------------------------------------------------------------------------------+ |
| | 좁은 틈(자격루 황동 창살 너머)에 떨어진 열쇠는 손이 닿지 않습니다.                           | |
| | 방 안에서 찾은 3가지 재료를 올바른 구조로 결합하여 열쇠를 건져 올릴 도구를 제작하십시오.     | |
| |                                                                                              | |
| |  +----------------------+     +----------------------+     +----------------------+          | |
| |  | [재료 슬롯 1: 지지대] |  +  | [재료 슬롯 2: 연결재] |  +  | [재료 슬롯 3: 흡착부] |          | |
| |  |  긴 간의대 나무 장대 |     |   고서 제본용 명주끈 |     |   천문 윤도 자철석   |          | |
| |  |     (장착 완료 ✓)    |     |     (장착 완료 ✓)    |     |     (장착 완료 ✓)    |          | |
| |  +----------------------+     +----------------------+     +----------------------+          | |
| |                                          ||                                                  | |
| |                                          vv                                                  | |
| |                  [ 완성품 프리뷰 : 자철석 현수 인양 장대 (도달 거리 2.5m) ]                  | |
| |                                                                                              | |
| |                                    [ 🛠️ 도구 조합 실행하기 ]                                 | |
| +----------------------------------------------------------------------------------------------+ |
+--------------------------------------------------------------------------------------------------+
```

### 7.4 [화면 4] 10슬롯 시대 복원 제단 (개별 힌트 & 오답 시 처음으로 리셋 경고)

```text
+--------------------------------------------------------------------------------------------------+
| [STAGE 08 : 조선 전기 시대 복원 제단 (10 SLOTS)]                                  [ESC: 돌아가기]|
|--------------------------------------------------------------------------------------------------|
| [!] 경고: 이 시대를 대표하는 진품 유물/위인 10개를 각 힌트에 맞게 정확히 넣어야 합니다.          |
|     만약 다른 시대의 물건(함정)을 넣거나 비워둔 채 검증하면 [Stage 01 석기시대]로 초기화됩니다!  |
|--------------------------------------------------------------------------------------------------|
| +------------------+ +------------------+ +------------------+ +------------------+ +----------+ |
| | [슬롯 01]        | | [슬롯 02]        | | [슬롯 03]        | | [슬롯 04]        | | [슬롯 05]| |
| | 힌트: 백성을 위  | | 힌트: 스물여덟   | | 힌트: 관노 출신  | | 힌트: 스스로 종  | | 힌트: 세 | |
| | 한 성군, 집현전  | | 글자의 새 문자   | | 천재 과학자      | | 을 치는 물시계   | | 계 최초  | |
| | 설치             | | 해설서           | |                  | |                  | | 우량계   | |
| | ---------------- | | ---------------- | | ---------------- | | ---------------- | | -------- | |
| | [장착: 세종대왕] | | [장착: 훈민정음] | | [장착: 장영실]   | | [장착: 자격루]   | | [장착:측우| |
| +------------------+ +------------------+ +------------------+ +------------------+ +----------+ |
| +------------------+ +------------------+ +------------------+ +------------------+ +----------+ |
| | [슬롯 06]        | | [슬롯 07]        | | [슬롯 08]        | | [슬롯 09]        | | [슬롯 10]| |
| | 힌트: 천체의 운  | | 힌트: 한산도 대  | | 힌트: 성학십도를 | | 힌트: 십만양병설 | | 힌트: 초 | |
| | 행을 관측하는 기 | | 첩의 구국 명장   | | 저술한 성리학자  | | 과 성학집요      | | 충도를 그| |
| | 구               | |                  | |                  | |                  | | 린 예술가| |
| | ---------------- | | ---------------- | | ---------------- | | ---------------- | | -------- | |
| | [장착: 혼천의]   | | [장착: 이순신]   | | [장착: 이황]     | | [ 비어 있음 + ]  | | [비어있음| |
| +------------------+ +------------------+ +------------------+ +------------------+ +----------+ |
|--------------------------------------------------------------------------------------------------|
| [보유 인벤토리 (드래그 또는 클릭하여 장착 - 주의: 함정 유물이 섞여 있습니다!)]                   |
| [이이(진품?)] [신사임당(진품?)] [청자 상감운학문 매병(고려 함정!)] [비파형 동검(고조선 함정!)]   |
|--------------------------------------------------------------------------------------------------|
| 열쇠 상태: [✓ 자격루 틈새 열쇠 보유 중]                 [ ⚠️ 10슬롯 최종 봉안 검증 및 탈출 실행 ]|
+--------------------------------------------------------------------------------------------------+
```

---

## PART 8. Antigravity 단계별 세부 개발 계획서 (Detailed Implementation Plan)

Antigravity 에이전트는 사용자의 선다형 답변을 확인한 직후 아래 **8단계(Phase 1 ~ Phase 8)** 순서대로 파일 생성과 검증을 수행해야 합니다.

### Phase 1: 프로젝트 스캐폴딩 & Obsidian Gold 디자인 시스템 구축
1. **작업 목표:** Vite + React 19 + TypeScript 프로젝트 초기화 및 디자인 토큰/공통 컴포넌트 구축.
2. **세부 태스크:**
   - `package.json`, `tsconfig.json`, `vite.config.ts` (`base: './'` 설정으로 GitHub Pages 호환성 보장) 생성.
   - `index.html`에 `Pretendard Variable` 웹폰트 프리로드 및 기본 다크 캔버스(`#0D0D0F`) 스타일 적용.
   - `src/04-presentation/styles/obsidian-gold-tokens.css` 작성 (5대 코어 토큰 및 14개 상태 스타일 정의).
   - 11대 프로덕션 증강이 반영된 기본 UI 프리미티브 컴포넌트(`Button`, `Card`, `Modal`, `Toast`, `Badge`, `Skeleton`, `EmptyState`) 구현 (포커스 트래핑, `44px` 터치 타겟, 키보드 내비게이션 포함).

### Phase 2: 도메인 계층 & 서버 전환 대비 DB 추상화 레이어 구축
1. **작업 목표:** 클린 아키텍처의 `01-domain` 및 `03-infrastructure` 구축.
2. **세부 태스크:**
   - 엔티티 및 값 객체(`Era`, `Stage`, `HistoricalObject`, `Quiz`, `CraftingRecipe`, `Coordinate2D`) 정의.
   - `IStageRepository`, `IQuizRepository`, `IProgressRepository` 인터페이스 정의.
   - `Dexie.js(IndexedDB)` 및 `LocalStorage` 폴백을 지원하는 `LocalRepository` 어댑터 구현 및 추후 서버 전환용 `RemoteSqlRepository` 스텁(Stub) 및 SQL 마이그레이션 파일(`schema.sql`) 생성.

### Phase 3: 8대 시대 $\times$ 10개 스테이지 마스터 데이터셋 (150개 오브젝트 & 150문항 퀴즈) 구축
1. **작업 목표:** 게임의 핵심 교육 콘텐츠인 10개 스테이지 시드 데이터 완성.
2. **세부 태스크:**
   - `public/assets/data/seed-database.json` (또는 모듈화된 TypeScript 데이터 파일) 작성.
   - 각 스테이지마다 **시대 상세 설명**, **정답 유물/위인 10개**, **타 시대 함정 오답 5개**, **각 오브젝트와 연결된 $80\text{s}$ 역사 퀴즈 15문항**, **10칸 제단 힌트**, **좁은 틈 열쇠 및 자석·끈·막대기 고난도 비문 힌트**를 누락 없이 작성.

### Phase 4: 핵심 알고리즘 & 애플리케이션 유스케이스 구현
1. **작업 목표:** GitHub/Reddit 검증 로직 기반의 게임 엔진 코어(`02-application`) 구축.
2. **세부 태스크:**
   - `SpawnStageObjectsUseCase.ts`: 시드 기반 Fisher-Yates 15개 오브젝트 랜덤 배치 및 유클리드 거리 $d \ge 5\text{m}$($320\text{px}$) 보장 열쇠/재료/제작대 배치 알고리즘 구현.
   - `SolveQuizUseCase.ts`: `performance.now()` 기반 $80.0\text{s}$ 고정밀 타이머 및 정오답 판정 구현.
   - `CraftKeyToolUseCase.ts`: 자석 + 끈 + 긴 막대기 수집 여부 확인, 제작대 조합 퍼즐, 좁은 틈 열쇠 인양 상태 전이 구현.
   - `VerifyAltarSlotsUseCase.ts`: 10슬롯 정오답 검증 및 오답/미완성 시 **Stage 1 초기화(Time Paradox Reset)** 로직 구현.

### Phase 5: 2D 방탈출 월드 캔버스 & 남/여 캐릭터 이동 시스템 구현
1. **작업 목표:** 플레이어가 직접 남/여 캐릭터를 조작하여 방 안을 탐색하는 2D 인터랙티브 뷰 구축.
2. **세부 태스크:**
   - 로비 화면에서 남성/여성 캐릭터 선택 화면 및 커스텀 SVG/Canvas 스프라이트 렌더러 구현.
   - 2D 방탈출 룸 렌더링(시대별 테마 배경, 가구/병풍/석탑 등 15개 은폐 지점, 좁은 틈, 제작대, 10슬롯 제단 배치).
   - 키보드(`WASD`/화살표) 및 모바일 가상 D-Pad(`44px` 이상 터치 타겟) 이동, 충돌 처리, 오브젝트 근접 시 거리($\text{m}$) 표시 및 조사(`Space`/`E`/터치) 상호작용 구현.

### Phase 6: 퀴즈 모달 · 제작대 · 10슬롯 제단 · 시대별 사운드 시스템 통합
1. **작업 목표:** 방탈출 기믹 UI와 사운드스케이프 결합.
2. **세부 태스크:**
   - 80초 카운트다운 퀴즈 모달(`tabular-nums` 적용) 및 역사 해설 피드백 모달 구현.
   - 제작대(Workbench) 3단 재료 슬롯 조합 모달 및 좁은 틈 열쇠 획득 연출 구현.
   - 10슬롯 시대 복원 제단 드래그/클릭 배치 UI 및 리셋 확인/연출 모달 구현.
   - `Web Audio API` 기반 절차적 시대별 배경음악(8대 시대별 국악/근대 음악 스케일 합성) 및 80초 타이머 임박 사운드 컨트롤러 구현 (외부 MP3 파일 누락으로 인한 404 에러를 원천 방지하면서 외부 오디오 파일 추가도 지원).

### Phase 7: 교사 뷰 (Teacher View) 학급 대시보드 & 퀴즈 CRUD 관리 시스템 구현
1. **작업 목표:** 교육 현장 적용을 위한 교사용 데이터 관리 및 분석 뷰 완성.
2. **세부 태스크:**
   - 학생별 진도율, 리셋 횟수, 시대별 정답률, 평균 풀이 시간($80\text{s}$ 대비) 시각화 테이블 구현.
   - 교사가 직접 문제/힌트/유물을 추가·수정·삭제할 수 있는 프로덕션급 CRUD 폼(인라인 검증, 자동 저장, JSON 내보내기/불러오기, 초기화 안전 확인 모달) 구현.

### Phase 8: 엣지 케이스 QA 테스트 & GitHub Pages + `.exe` 패키징 파이프라인 구축
1. **작업 목표:** 11대 프로덕션 증강 검증 및 배포 스크립트 완성.
2. **세부 태스크:**
   - 320px 모바일 뷰포트, 키보드 단독 조작, `prefers-reduced-motion`, 0초/80초 경계값, 더블클릭 중복 제출 방지 테스트.
   - GitHub Pages 자동 배포용 `.github/workflows/deploy-pages.yml` 작성.
   - 무서버 단독 `.exe` 추출을 위한 `Tauri v2` (`src-tauri/tauri.conf.json`) 및 Windows 포터블 `.exe` 빌드 워크플로우 작성.

---

## PART 9. [필수 절차] 구현 착수 전 사용자 선다형 질의 (Rule 3: Multiple-Choice Elicitation)

> **Antigravity 에이전트 실행 명령:**
> 커스텀 룰 3번(*"구현 시 필요한 사항이 있다면 자율적으로 결정하지 말고 사용자에게 선다형으로 제시하여 선택하게 할 것"*)에 따라, 코드를 작성하기 전에 반드시 아래 **5가지 핵심 설계 질문**을 사용자에게 먼저 제시하고 답변을 기다리십시오.

### Q1. 8개 시대와 10개 스테이지의 배분 방식
시대는 총 8개(석기시대, 고조선, 삼국시대+가야, 후삼국, 고려, 조선, 대한제국, 일제강점기)이고 전체 스테이지는 10개입니다. 어느 시대를 2개 스테이지로 나누어 총 10스테이지를 구성할까요?
- **[A] (권장)** 역사적 비중과 유물이 가장 많은 **[삼국시대+가야 (2스테이지: 고구려·백제 / 신라·가야)]**와 **[고려시대 (2스테이지: 전기·중기 / 후기)]**로 분할하고, 조선·대한제국·일제강점기를 각각 독립 스테이지로 배정 (8대 시대 모두 단독 스테이지 보유)
- **[B]** **[삼국시대+가야 (2스테이지)]**와 **[조선시대 (2스테이지: 전기 / 후기)]**를 분할하고, 대한제국과 일제강점기를 1개 스테이지씩 배정 (고려는 1개 스테이지로 압축)
- **[C]** 8대 시대를 Stage 1~8로 배정하고, **Stage 9(전 시대 위인 종합 밀실)**와 **Stage 10(전 시대 국보 유물 최종 밀실)**을 마스터 관문으로 구성

### Q2. 10칸 제단 오답 배치 시 '처음으로 리셋' 페널티의 범위
각 시대를 대표하는 유물/위인 10개를 올바르게 넣지 않고 제단 검증을 시도했을 때 "처음으로 돌아가는" 페널티의 정확한 범위를 선택해 주세요.
- **[A] (하드코어 원작 룰)** 말 그대로 **Stage 01 (석기시대) 처음부터** 다시 시작 (단, 이미 도감에 등록된 역사 해설 기록은 유지)
- **[B] (스테이지 리셋)** **현재 플레이 중인 스테이지의 처음 상태**(15개 유물 재은폐 및 열쇠/재료 위치 재셔플)로만 리셋
- **[C] (학습자/교사 선택형)** 게임 시작 시 **[일반 학습 모드(현재 스테이지 리셋)]**와 **[도전 수장고 모드(Stage 1 전체 리셋)]** 중 선택 가능하게 구현

### Q3. 무서버 독립 실행형 `.exe` 패키징 도구 선택
GitHub Pages(`index.html`) 웹 배포와 동시에 서버 없이 실행 가능한 `.exe` 빌드 파이프라인을 구성할 때 선호하는 방식은 무엇입니까?
- **[A] (권장 - 최신 경량 표준)** **Vite 단일 웹 번들 + Tauri v2 설정 포함** (웹 브라우저에서도 즉시 실행되며, 용량이 10MB 미만인 초경량 `.exe` 생성 가능)
- **[B]** **Vite 단일 웹 번들 + Electron Builder 설정 포함** (전통적인 Chromium 내장형 포터블 `.exe` 생성)
- **[C]** 별도 설치 도구 없이 로컬에서 더블클릭만으로 실행되는 **Single-File HTML (`vite-plugin-singlefile`) + WebView2 래퍼 스크립트** 병행 제공

### Q4. 2D 방탈출 그래픽 및 시대별 배경음악(BGM) 에셋 구현 방식
외부 이미지나 MP3 파일 없이도 깨지지 않고 고품질을 유지하기 위한 에셋 전략을 선택해 주세요.
- **[A] (권장 - 하이브리드)** 코드로 즉시 동작하는 **고정밀 Obsidian Gold SVG/Canvas 프로시저럴 아트 + Web Audio API 국악/시대별 신디사이저 사운드**를 기본 내장하고, 동시에 `public/assets/` 폴더에 실제 이미지/MP3를 넣으면 자동 교체되는 구조
- **[B]** 순수 커스텀 파일 업로드 방식 (플레이스홀더만 두고 사용자가 직접 모든 이미지와 MP3 파일을 폴더에 넣을 때까지 빈 슬롯 유지)

### Q5. 교사용(Teacher View) 커스텀 문제 공유 및 저장 방식
DB 서버를 따로 관리하지 않는 환경에서 선생님이 수정한 퀴즈나 학생 기록을 다루는 방식을 선택해 주세요.
- **[A] (권장)** 브라우저 `IndexedDB` 자동 저장 + **JSON/CSV 파일 내보내기·불러오기** + **URL 압축 링크(`#share=...`)로 학생들에게 커스텀 문제지 즉시 배포** 기능 모두 포함
- **[B]** 로컬 브라우저 저장(`IndexedDB`) 및 단순 JSON 파일 백업 기능만 포함