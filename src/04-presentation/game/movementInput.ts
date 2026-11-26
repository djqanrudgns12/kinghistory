// 키보드 입력과 화면 가상 D-Pad 입력을 단일 requestAnimationFrame 물리 루프에서 통합 처리하기 위한 공유 상태

export interface VirtualPadInputState {
  dx: number;
  dy: number;
  turnDir: number;
  isSprinting: boolean;
}

export const virtualPadInput: VirtualPadInputState = {
  dx: 0,
  dy: 0,
  turnDir: 0,
  isSprinting: true,
};

export function setVirtualPadDirection(dx: number, dy: number, isSprinting: boolean): void {
  virtualPadInput.dx = dx;
  virtualPadInput.dy = dy;
  virtualPadInput.isSprinting = isSprinting;
}

export function setVirtualPadTurn(turnDir: number): void {
  virtualPadInput.turnDir = turnDir;
}

export function clearVirtualPadDirection(): void {
  virtualPadInput.dx = 0;
  virtualPadInput.dy = 0;
  virtualPadInput.turnDir = 0;
}
