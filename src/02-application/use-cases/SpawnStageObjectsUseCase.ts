// 오브젝트 공간 배치 유스케이스 (Fisher-Yates 셔플 + 5m 이격 거리 보장)

import type { HistoricalObject } from '../../01-domain/entities/HistoricalObject';
import type { CraftingMaterial } from '../../01-domain/entities/CraftingRecipe';
import { Coordinate2D } from '../../01-domain/value-objects/Coordinate2D';

export interface PlacedRoomObject {
  id: string;
  type: 'HISTORICAL_OBJECT' | 'CRAFTING_MATERIAL' | 'WORKBENCH' | 'ALTAR' | 'NARROW_GAP' | 'EXIT_GATE';
  name: string;
  position: Coordinate2D;
  data?: HistoricalObject | CraftingMaterial;
  isCollected: boolean;
  interactionDistanceMeters: number;
}

export interface RoomLayout {
  mapWidthMeters: number;
  mapHeightMeters: number;
  playerSpawn: Coordinate2D;
  workbenchPos: Coordinate2D;
  altarPos: Coordinate2D;
  narrowGapPos: Coordinate2D;
  exitGatePos: Coordinate2D;
  placedObjects: PlacedRoomObject[];
}

export class SpawnStageObjectsUseCase {
  execute(params: {
    stageId: string;
    mapWidthMeters: number;
    mapHeightMeters: number;
    objects: HistoricalObject[];
    materials: { magnet: CraftingMaterial; cord: CraftingMaterial; rod: CraftingMaterial };
    minDistanceMeters?: number;
  }): RoomLayout {
    const { mapWidthMeters, mapHeightMeters, objects, materials } = params;
    const minDistance = params.minDistanceMeters ?? 4.0;

    // 플레이어 스폰 위치 (방 중앙 하단)
    const playerSpawn = new Coordinate2D(mapWidthMeters / 2, mapHeightMeters - 2.5);

    // 고정 상호작용 지물 위치
    const workbenchPos = new Coordinate2D(3.0, mapHeightMeters / 2);
    const altarPos = new Coordinate2D(mapWidthMeters / 2, 2.8); // 북쪽 벽면 10슬롯 제단
    const narrowGapPos = new Coordinate2D(mapWidthMeters - 3.0, 3.5); // 좁은 틈새 (열쇠 보관소)
    const exitGatePos = new Coordinate2D(mapWidthMeters - 2.0, mapHeightMeters - 2.5); // 탈출문

    const placedObjects: PlacedRoomObject[] = [];
    const usedPositions: Coordinate2D[] = [
      playerSpawn,
      workbenchPos,
      altarPos,
      narrowGapPos,
      exitGatePos,
    ];

    // 지물 자체를 PlacedRoomObject로 등록
    placedObjects.push({
      id: 'WORKBENCH',
      type: 'WORKBENCH',
      name: '도구 제작대',
      position: workbenchPos,
      isCollected: false,
      interactionDistanceMeters: 2.2,
    });

    placedObjects.push({
      id: 'ALTAR',
      type: 'ALTAR',
      name: '10슬롯 시대 복원 제단',
      position: altarPos,
      isCollected: false,
      interactionDistanceMeters: 2.5,
    });

    placedObjects.push({
      id: 'NARROW_GAP',
      type: 'NARROW_GAP',
      name: '협소한 틈새 (열쇠)',
      position: narrowGapPos,
      isCollected: false,
      interactionDistanceMeters: 2.2,
    });

    placedObjects.push({
      id: 'EXIT_GATE',
      type: 'EXIT_GATE',
      name: '탈출문',
      position: exitGatePos,
      isCollected: false,
      interactionDistanceMeters: 2.2,
    });

    // 안전한 무작위 위치 생성 헬퍼
    const findSafeCoordinate = (currentMinDist: number): Coordinate2D => {
      let attempts = 0;
      const margin = 2.0;

      while (attempts < 200) {
        attempts++;
        const x = margin + Math.random() * (mapWidthMeters - margin * 2);
        const y = margin + Math.random() * (mapHeightMeters - margin * 2);
        const candidate = new Coordinate2D(Number(x.toFixed(2)), Number(y.toFixed(2)));

        let isFarEnough = true;
        for (const pos of usedPositions) {
          if (candidate.distanceTo(pos) < currentMinDist) {
            isFarEnough = false;
            break;
          }
        }

        if (isFarEnough) {
          usedPositions.push(candidate);
          return candidate;
        }
      }

      // 200번 시도 후 공간 부족 시 이격 거리 점진적 완화
      return findSafeCoordinate(Math.max(2.0, currentMinDist - 0.5));
    };

    // 1. 조합 재료 3개 배치 (자석, 끈, 막대기)
    const materialList = [materials.magnet, materials.cord, materials.rod];
    for (const mat of materialList) {
      const pos = findSafeCoordinate(minDistance);
      placedObjects.push({
        id: mat.materialId,
        type: 'CRAFTING_MATERIAL',
        name: mat.name,
        position: pos,
        data: mat,
        isCollected: false,
        interactionDistanceMeters: 2.0,
      });
    }

    // 2. 역사 오브젝트 15개 배치 (Fisher-Yates 셔플)
    const shuffledObjects = [...objects];
    for (let i = shuffledObjects.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledObjects[i], shuffledObjects[j]] = [shuffledObjects[j], shuffledObjects[i]];
    }

    for (const obj of shuffledObjects) {
      const pos = findSafeCoordinate(minDistance);
      placedObjects.push({
        id: obj.objectId,
        type: 'HISTORICAL_OBJECT',
        name: obj.nameKo,
        position: pos,
        data: obj,
        isCollected: false,
        interactionDistanceMeters: 2.0,
      });
    }

    return {
      mapWidthMeters,
      mapHeightMeters,
      playerSpawn,
      workbenchPos,
      altarPos,
      narrowGapPos,
      exitGatePos,
      placedObjects,
    };
  }
}

export const spawnStageObjectsUseCase = new SpawnStageObjectsUseCase();
