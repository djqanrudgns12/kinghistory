# 🏫 학교의 비밀이야기

> **한국사 8대 시대와 숨겨진 밀실 유물의 비밀을 파헤치는 하이엔드 2D/3D 인터랙티브 교육용 방탈출 웹 애플리케이션**

![Version](https://img.shields.io/badge/Version-1.0.0-B99A5E)
![React 19](https://img.shields.io/badge/React-19.3.1-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite)
![Clean Architecture](https://img.shields.io/badge/Architecture-Clean%20Architecture-brightgreen)
![Design System](https://img.shields.io/badge/Design%20System-Obsidian%20Gold-amber)

---

## 📖 프로젝트 소개

**"학교의 비밀이야기 — 엉클어진 시공간의 비밀 밀실을 바로잡고 탈출하라!"**

플레이어는 수석 큐레이터가 되어 뒤엉킨 한국사 8대 시대의 유물과 위인의 기록을 수집하고 복원해야 합니다. 
단순한 퀴즈 게임을 넘어, 탐색·도구 제작·제단 복원 등의 다양한 상호작용 기믹이 결합된 몰입형 방탈출 게임입니다.

---

## ✨ 핵심 기능 및 기믹

1. **한국사 10대 스테이지 탐험**
   - 구석기/신석기, 고조선, 삼국, 남북국(통일신라/발해), 고려, 조선, 대한제국, 일제강점기, 종합 위인/유물 마스터 스테이지
2. **80초 타임어택 역사 퀴즈**
   - 스테이지마다 엄선된 역사 퀴즈 문항을 제한 시간 내에 풀고 핵심 단서를 획득
3. **5m 거리 제약 & 아이템 조합 (Crafting)**
   - 자석, 끈, 긴 막대기를 조합하여 좁은 틈이나 닿지 않는 곳의 열쇠를 낚아채는 물리적 기믹
4. **10슬롯 시대 복원 제단**
   - 수집한 유물과 위인패를 올바른 시대 순서대로 배치해야만 최종 탈출 가능 (오답 시 리셋 경보)
5. **유물 도감 (Encyclopedia) & 음향 시스템**
   - 해금된 유물 상세 해설 열람 및 Web Audio 기반 긴박감 넘치는 BGM/효과음

---

## 🛠️ 기술 스택 및 아키텍처

- **Core:** React 19, TypeScript, Vite
- **Architecture:** Clean Architecture (`Domain` → `Application` → `Infrastructure` → `Presentation`)
- **State Management:** Zustand v5 + Immer
- **Client Storage:** Dexie.js (IndexedDB)
- **Audio:** Web Audio API & SoundService
- **Design Tokens:** Obsidian Gold Semantic Theme (`obsidian-gold-tokens.css`)

---

## 🚀 빠른 시작 (Getting Started)

### 사전 요구사항
- [Node.js](https://nodejs.org/) (v18 이상 권장)

### 로컬 실행
```bash
# 1. 의존성 설치
npm install

# 2. 로컬 개발 서버 실행
npm run dev
```

브라우저에서 `http://localhost:5173` 접속 후 플레이 가능합니다.

### 빌드 및 배포
```bash
# 프로덕션 빌드
npm run build

# 빌드 미리보기
npm run preview
```
빌드된 파일은 `dist/` 폴더에 생성되며, GitHub Pages나 정적 호스팅 서비스에 바로 배포할 수 있습니다.
