// 전역 앱 메타데이터 (단일 진실 원천: package.json 버전과 자동 동기화)

export const APP_NAME =
  typeof __APP_NAME__ !== 'undefined' ? __APP_NAME__ : '학교의 비밀이야기';

export const APP_NAME_EN = "SCHOOL'S SECRET STORY";

export const APP_VERSION =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

export const APP_VERSION_LABEL = `v${APP_VERSION}`;

export const APP_DESCRIPTION =
  '학교의 비밀이야기 — 숨겨진 밀실과 한국사 8대 시대 유물·위인의 비밀을 파헤치고 왜곡된 역사를 복원하는 인터랙티브 방탈출 게임';
