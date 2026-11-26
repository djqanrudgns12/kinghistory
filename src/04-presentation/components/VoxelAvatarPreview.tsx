// 마인크래프트 복셀 비율 전신 아바타 프리뷰 (머리·옷·바지·악세사리 실시간 조합 렌더링)

import type { CharacterGender } from '../../01-domain/entities/PlayerCharacter';
import type { CharacterOutfit } from '../../01-domain/entities/CharacterOutfit';
import {
  resolveBottomColors,
  resolveCharacterOutfit,
  resolveTopColors,
} from '../../01-domain/entities/CharacterOutfit';

interface VoxelAvatarPreviewProps {
  gender: CharacterGender;
  outfit?: Partial<CharacterOutfit> | null;
  size?: number;
  showTools?: boolean;
}

export function VoxelAvatarPreview({
  gender,
  outfit,
  size = 156,
  showTools = true,
}: VoxelAvatarPreviewProps) {
  const resolved = resolveCharacterOutfit(outfit);
  const isFemale = gender === 'FEMALE';
  const topColors = resolveTopColors(resolved.topId, gender);
  const bottomColors = resolveBottomColors(resolved.bottomId);
  const hairColor = isFemale ? '#5C3324' : '#322218';

  // 암행어사 전복은 흰 속저고리 소매 연출
  const sleeveColor =
    resolved.topId === 'AMHAENG_VEST' ? '#E2E8F0' : topColors.main;
  const sleeveTrim =
    resolved.topId === 'AMHAENG_VEST' ? '#CBD5E0' : topColors.cuff;

  return (
    <svg
      width={size}
      height={Math.round(size * (44 / 36))}
      viewBox="0 0 36 44"
      shapeRendering="crispEdges"
      style={{ display: 'block', overflow: 'visible' }}
      aria-label="탐험가 아바타 미리보기"
    >
      {/* 바닥 픽셀 그림자 */}
      <rect x="9" y="40" width="18" height="3" fill="rgba(0, 0, 0, 0.55)" />

      {/* ================= 1. 후면 악세사리 레이어 (망토 / 배낭 / 인챈트 어보) ================= */}
      {resolved.accessoryId === 'IMPERIAL_CAPE' && (
        <g>
          <rect x="9" y="16" width="18" height="21" fill="#63171B" />
          <rect x="10" y="16" width="16" height="20" fill="#9B1C26" />
          <rect x="10" y="34" width="16" height="2" fill="#ECC94B" />
          <rect x="10" y="16" width="2" height="20" fill="#ECC94B" />
          <rect x="24" y="16" width="2" height="20" fill="#ECC94B" />
        </g>
      )}

      {resolved.accessoryId === 'TORCH_BACKPACK' && (
        <g>
          {/* 등 뒤 가죽 배낭 */}
          <rect x="8" y="15" width="20" height="12" fill="#4A2B13" />
          <rect x="9" y="16" width="18" height="10" fill="#6B4423" />
          {/* 배낭 우측 상단에 꽂힌 여분 도트 횃불 */}
          <rect x="26" y="10" width="2" height="6" fill="#744210" />
          <rect x="25" y="8" width="4" height="3" fill="#ED8936" />
          <rect x="26" y="7" width="2" height="2" fill="#FAF089" />
          {/* 배낭 좌측 밧줄 코일 */}
          <rect x="8" y="13" width="3" height="3" fill="#D69E2E" />
        </g>
      )}

      {resolved.accessoryId === 'ENCHANTED_SCROLL' && (
        <g>
          {/* 등 뒤 대각선 황금 어보 두루마리 통 */}
          <rect x="24" y="10" width="5" height="7" fill="#B7791F" />
          <rect x="25" y="9" width="4" height="6" fill="#F6E05E" />
          <rect x="26" y="10" width="2" height="4" fill="#9B1C26" />
          {/* 인챈트 보랏빛·황금 룬 파티클 */}
          <rect x="4" y="8" width="2" height="2" fill="#B794F4" />
          <rect x="30" y="6" width="2" height="2" fill="#F6E05E" />
          <rect x="3" y="19" width="2" height="2" fill="#9F7AEA" />
          <rect x="31" y="30" width="2" height="2" fill="#B794F4" />
          <rect x="6" y="33" width="2" height="2" fill="#F6E05E" />
        </g>
      )}

      {/* ================= 2. 바지(하의) & 신발 레이어 ================= */}
      <g>
        {/* 좌/우 다리 외곽선 */}
        <rect x="11" y="28" width="6" height="10" fill="#09090D" />
        <rect x="19" y="28" width="6" height="10" fill="#09090D" />

        {/* 좌/우 바지 본체 */}
        <rect x="12" y="28" width="4" height="9" fill={bottomColors.pants} />
        <rect x="20" y="28" width="4" height="9" fill={bottomColors.pants} />

        {/* 바지 입체 하이라이트 */}
        <rect x="12" y="28" width="2" height="8" fill={bottomColors.pantsHighlight} />
        <rect x="20" y="28" width="2" height="8" fill={bottomColors.pantsHighlight} />

        {/* 하의별 고유 디테일 */}
        {resolved.bottomId === 'SILK_BAJI' && (
          <>
            {/* 전통 한복 바지 발목 대님 매듭 */}
            <rect x="12" y="35" width="4" height="1" fill="#805AD5" />
            <rect x="20" y="35" width="4" height="1" fill="#805AD5" />
          </>
        )}
        {resolved.bottomId === 'DIAMOND_LEGGINGS' && (
          <>
            <rect x="12" y="31" width="4" height="2" fill="#81E6D9" />
            <rect x="20" y="31" width="4" height="2" fill="#81E6D9" />
          </>
        )}
        {resolved.bottomId === 'NETHERITE_GREAVES' && (
          <>
            <rect x="12" y="31" width="4" height="2" fill="#ECC94B" />
            <rect x="20" y="31" width="4" height="2" fill="#ECC94B" />
          </>
        )}
        {resolved.bottomId === 'ROYAL_GOLD_PANTS' && (
          <>
            <rect x="13" y="30" width="2" height="5" fill="#F6E05E" />
            <rect x="21" y="30" width="2" height="5" fill="#F6E05E" />
          </>
        )}
        {resolved.bottomId === 'RANGER_CARGO' && (
          <>
            {/* 건빵 카고 주머니 */}
            <rect x="11" y="30" width="2" height="4" fill="#4A3F2A" />
            <rect x="23" y="30" width="2" height="4" fill="#4A3F2A" />
          </>
        )}

        {/* 부츠 / 목화 / 태사혜 */}
        <rect x="11" y="37" width="6" height="4" fill="#09090D" />
        <rect x="19" y="37" width="6" height="4" fill="#09090D" />
        <rect x="12" y="37" width="4" height="3" fill={bottomColors.boots} />
        <rect x="20" y="37" width="4" height="3" fill={bottomColors.boots} />
        <rect x="12" y="39" width="4" height="1" fill={bottomColors.bootTrim} />
        <rect x="20" y="39" width="4" height="1" fill={bottomColors.bootTrim} />
      </g>

      {/* ================= 3. 옷(상의) & 양팔 레이어 ================= */}
      <g>
        {/* 왼팔 & 오른팔 외곽 + 소매 */}
        <rect x="7" y="16" width="5" height="11" fill="#09090D" />
        <rect x="24" y="16" width="5" height="11" fill="#09090D" />
        <rect x="8" y="17" width="3" height="7" fill={sleeveColor} />
        <rect x="25" y="17" width="3" height="7" fill={sleeveColor} />
        {/* 소매 끝단 커프스 */}
        <rect x="8" y="23" width="3" height="1" fill={sleeveTrim} />
        <rect x="25" y="23" width="3" height="1" fill={sleeveTrim} />
        {/* 양손 도트 */}
        <rect x="8" y="24" width="3" height="2" fill="#E6B89C" />
        <rect x="25" y="24" width="3" height="2" fill="#E6B89C" />

        {/* 몸통 외곽 + 기본 상의 면 */}
        <rect x="11" y="16" width="14" height="13" fill="#09090D" />
        <rect x="12" y="17" width="12" height="11" fill={topColors.main} />
        <rect x="12" y="17" width="12" height="2" fill={topColors.highlight} />

        {/* 상의별 디테일 */}
        {resolved.topId === 'EXPLORER_COAT' && (
          <>
            {/* 내피 셔츠 & 황동 단추 & 허리 벨트 */}
            <rect x="16" y="17" width="4" height="4" fill="#E2E8F0" />
            <rect x="17" y="21" width="2" height="6" fill="#1A202C" />
            <rect x="15" y="21" width="1" height="1" fill="#ECC94B" />
            <rect x="15" y="24" width="1" height="1" fill="#ECC94B" />
            <rect x="12" y="26" width="12" height="2" fill="#4A2B13" />
            <rect x="17" y="26" width="2" height="2" fill="#ECC94B" />
          </>
        )}

        {resolved.topId === 'GONRYONGPO' && (
          <>
            {/* 흰 동정 깃 + 금빛 오조룡보(가슴 보) + 비취 옥대 */}
            <rect x="15" y="16" width="6" height="2" fill="#F7FAFC" />
            <rect x="15" y="19" width="6" height="5" fill="#D69E2E" />
            <rect x="16" y="20" width="4" height="3" fill="#FAF089" />
            <rect x="17" y="21" width="2" height="1" fill="#9B1C26" />
            <rect x="12" y="25" width="12" height="2" fill="#276749" />
            <rect x="16" y="25" width="4" height="2" fill="#9AE6B4" />
          </>
        )}

        {resolved.topId === 'SEONBI_DOPO' && (
          <>
            {/* 학자 도포 흰 동정 V깃 & 자색 고름 */}
            <rect x="15" y="17" width="2" height="3" fill="#F7FAFC" />
            <rect x="19" y="17" width="2" height="3" fill="#F7FAFC" />
            <rect x="17" y="19" width="2" height="2" fill="#F7FAFC" />
            <rect x="18" y="20" width="2" height="7" fill="#805AD5" />
            <rect x="16" y="20" width="4" height="2" fill="#6B46C1" />
          </>
        )}

        {resolved.topId === 'DIAMOND_CHESTPLATE' && (
          <>
            {/* 마인크래프트 다이아몬드 견장 & 흉갑 광택 */}
            <rect x="7" y="16" width="5" height="4" fill="#81E6D9" />
            <rect x="24" y="16" width="5" height="4" fill="#81E6D9" />
            <rect x="13" y="18" width="4" height="4" fill="#81E6D9" />
            <rect x="19" y="18" width="4" height="4" fill="#81E6D9" />
            <rect x="14" y="23" width="8" height="4" fill="#285E61" />
            <rect x="16" y="24" width="4" height="2" fill="#B2F5EA" />
          </>
        )}

        {resolved.topId === 'NETHERITE_TUNIC' && (
          <>
            {/* 흑요석 네더라이트 판금 & 황금 룬 견장 */}
            <rect x="7" y="16" width="5" height="4" fill="#44337A" />
            <rect x="24" y="16" width="5" height="4" fill="#44337A" />
            <rect x="8" y="17" width="3" height="1" fill="#ECC94B" />
            <rect x="25" y="17" width="3" height="1" fill="#ECC94B" />
            <rect x="14" y="19" width="8" height="2" fill="#ECC94B" />
            <rect x="17" y="21" width="2" height="5" fill="#D69E2E" />
            <rect x="12" y="26" width="12" height="2" fill="#17141F" />
          </>
        )}

        {resolved.topId === 'AMHAENG_VEST' && (
          <>
            {/* 암행어사 흰 동정 + 진남색 쾌자 + 붉은 전대 끈 */}
            <rect x="15" y="17" width="6" height="2" fill="#F7FAFC" />
            <rect x="12" y="23" width="12" height="2" fill="#E53E3E" />
            <rect x="19" y="25" width="2" height="4" fill="#C53030" />
          </>
        )}
      </g>

      {/* ================= 4. 전면 악세사리 레이어 (사첼백 / 마패·노리개) ================= */}
      {resolved.accessoryId === 'SATCHEL_BAG' && (
        <g>
          {/* 대각선 가죽 끈 + 허리 사첼 가방 */}
          <rect x="13" y="17" width="2" height="3" fill="#744210" />
          <rect x="15" y="20" width="2" height="3" fill="#744210" />
          <rect x="17" y="23" width="2" height="3" fill="#744210" />
          <rect x="16" y="21" width="2" height="2" fill="#ECC94B" />
          <rect x="20" y="25" width="6" height="5" fill="#4A2B13" />
          <rect x="21" y="26" width="4" height="3" fill="#8C5828" />
          <rect x="22" y="26" width="2" height="1" fill="#ECC94B" />
        </g>
      )}

      {resolved.accessoryId === 'MAPAE_NORIGAE' && (
        <g>
          {/* 황동 오마패 메달 + 삼작노리개 오방색 술 */}
          <rect x="18" y="25" width="5" height="5" fill="#B7791F" />
          <rect x="19" y="26" width="3" height="3" fill="#FAF089" />
          <rect x="20" y="27" width="1" height="1" fill="#975A16" />
          <rect x="19" y="30" width="1" height="5" fill="#E53E3E" />
          <rect x="20" y="30" width="1" height="5" fill="#38B2AC" />
          <rect x="21" y="30" width="1" height="5" fill="#ECC94B" />
        </g>
      )}

      {/* ================= 5. 양손 장비 (황동 등불 & 픽셀 곡괭이) ================= */}
      {showTools && (
        <g>
          {/* 왼손 황동 블록 등불 */}
          <rect x="4" y="25" width="5" height="6" fill="#09090D" />
          <rect x="5" y="26" width="3" height="4" fill="#ECC94B" />
          <rect x="6" y="27" width="1" height="2" fill="#FFFBEB" />

          {/* 오른손 픽셀 곡괭이 */}
          <rect x="28" y="15" width="2" height="12" fill="#8C5828" />
          <rect x="25" y="13" width="8" height="2" fill="#63B3ED" />
          <rect x="24" y="15" width="2" height="2" fill="#3182CE" />
          <rect x="32" y="15" width="2" height="2" fill="#3182CE" />
        </g>
      )}

      {/* ================= 6. 머리 & 헤어 & 모자·투구·관모 레이어 ================= */}
      <g>
        {/* 정사각 블록 머리 외곽 & 얼굴 피부 */}
        <rect x="11" y="6" width="14" height="11" fill="#09090D" />
        <rect x="12" y="7" width="12" height="9" fill="#E6B89C" />

        {/* 성별 기본 헤어 라인 (여성 긴 옆머리 / 남성 구레나룻) */}
        <rect x="12" y="7" width="12" height="2" fill={hairColor} />
        {isFemale ? (
          <>
            <rect x="11" y="8" width="2" height="9" fill={hairColor} />
            <rect x="23" y="8" width="2" height="9" fill={hairColor} />
          </>
        ) : (
          <>
            <rect x="12" y="8" width="1" height="3" fill={hairColor} />
            <rect x="23" y="8" width="1" height="3" fill={hairColor} />
          </>
        )}

        {/* 눈동자 & 입매 도트 */}
        <rect x="14" y="11" width="1" height="2" fill="#FFFFFF" />
        <rect x="15" y="11" width="2" height="2" fill="#1F2937" />
        <rect x="21" y="11" width="1" height="2" fill="#FFFFFF" />
        <rect x="19" y="11" width="2" height="2" fill="#1F2937" />
        <rect x="17" y="14" width="2" height="1" fill="#C2856E" />

        {/* 머리 장식(Headgear) 6종 */}
        {resolved.headId === 'EXPLORER_CAP' && (
          <>
            <rect x="11" y="4" width="14" height="4" fill="#3B2F26" />
            <rect x="10" y="7" width="16" height="2" fill="#261E18" />
            <rect x="12" y="6" width="12" height="1" fill="#ECC94B" />
            <rect x="17" y="5" width="2" height="2" fill="#FAF089" />
          </>
        )}

        {resolved.headId === 'IKSEONGWAN' && (
          <>
            {/* 익선관 양측 매미 날개(각) + 이단 흑색 모체 + 금문 장식 */}
            <rect x="9" y="2" width="3" height="5" fill="#2D2A3B" />
            <rect x="24" y="2" width="3" height="5" fill="#2D2A3B" />
            <rect x="13" y="1" width="10" height="3" fill="#1A1822" />
            <rect x="11" y="4" width="14" height="5" fill="#1A1822" />
            <rect x="12" y="7" width="12" height="1" fill="#ECC94B" />
            <rect x="17" y="4" width="2" height="3" fill="#F6E05E" />
          </>
        )}

        {resolved.headId === 'GAT' && (
          <>
            {/* 조선 선비 갓 대우(모자통) + 넓은 흑립 양태 + 호박 갓끈 */}
            <rect x="13" y="1" width="10" height="5" fill="#14141B" />
            <rect x="14" y="2" width="8" height="3" fill="#252533" />
            <rect x="5" y="6" width="26" height="2" fill="#0E0E14" />
            <rect x="7" y="5" width="22" height="1" fill="#2D2D3A" />
            <rect x="13" y="5" width="10" height="1" fill="#ECC94B" />
            {/* 턱 아래로 내려오는 호박 구슬 갓끈 */}
            <rect x="12" y="13" width="1" height="4" fill="#ED8936" />
            <rect x="23" y="13" width="1" height="4" fill="#ED8936" />
            <rect x="16" y="16" width="4" height="1" fill="#F6AD55" />
          </>
        )}

        {resolved.headId === 'DIAMOND_HELMET' && (
          <>
            {/* 마인크래프트 다이아몬드 투구 (측면 가드 & 코 보호대 포함) */}
            <rect x="10" y="3" width="16" height="6" fill="#234E52" />
            <rect x="11" y="4" width="14" height="5" fill="#38B2AC" />
            <rect x="12" y="4" width="10" height="2" fill="#81E6D9" />
            <rect x="10" y="9" width="2" height="6" fill="#319795" />
            <rect x="24" y="9" width="2" height="6" fill="#319795" />
            <rect x="17" y="9" width="2" height="3" fill="#81E6D9" />
          </>
        )}

        {resolved.headId === 'GOLD_CROWN' && (
          <>
            {/* 신라 천마 금관 (출자형 3단 황금 입식 + 비취 곡옥) */}
            <rect x="11" y="6" width="14" height="3" fill="#D69E2E" />
            <rect x="12" y="7" width="12" height="1" fill="#FAF089" />
            {/* 좌·중·우 황금 입식 기둥 */}
            <rect x="12" y="1" width="2" height="5" fill="#ECC94B" />
            <rect x="11" y="2" width="4" height="1" fill="#FAF089" />
            <rect x="17" y="0" width="2" height="6" fill="#ECC94B" />
            <rect x="15" y="2" width="6" height="1" fill="#FAF089" />
            <rect x="22" y="1" width="2" height="5" fill="#ECC94B" />
            <rect x="21" y="2" width="4" height="1" fill="#FAF089" />
            {/* 비취 곡옥 도트 */}
            <rect x="13" y="4" width="1" height="1" fill="#48BB78" />
            <rect x="17" y="4" width="2" height="1" fill="#48BB78" />
            <rect x="22" y="4" width="1" height="1" fill="#48BB78" />
            {/* 금관 드리개(수식) */}
            <rect x="11" y="9" width="1" height="5" fill="#ECC94B" />
            <rect x="24" y="9" width="1" height="5" fill="#ECC94B" />
          </>
        )}

        {resolved.headId === 'MINER_HARDHAT' && (
          <>
            {/* 광부 안전모 + 이마 발광석 사각 헤드램프 */}
            <rect x="10" y="4" width="16" height="5" fill="#B7791F" />
            <rect x="11" y="4" width="14" height="4" fill="#ECC94B" />
            <rect x="9" y="8" width="18" height="1" fill="#744210" />
            <rect x="15" y="4" width="6" height="4" fill="#4A5568" />
            <rect x="16" y="5" width="4" height="2" fill="#FFFBEB" />
          </>
        )}

        {/* 레드스톤 감정 고글 악세사리 장착 시 눈가/이마 위에 고글 표시 */}
        {resolved.accessoryId === 'REDSTONE_GOGGLES' && (
          <g>
            <rect x="11" y="9" width="14" height="2" fill="#744210" />
            <rect x="12" y="8" width="5" height="4" fill="#B7791F" />
            <rect x="19" y="8" width="5" height="4" fill="#B7791F" />
            <rect x="13" y="9" width="3" height="2" fill="#E53E3E" />
            <rect x="20" y="9" width="3" height="2" fill="#48BB78" />
          </g>
        )}
      </g>
    </svg>
  );
}
