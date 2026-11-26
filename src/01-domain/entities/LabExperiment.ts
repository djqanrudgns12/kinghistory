// 실험대(LAB_COUNTER) 인터랙티브 전통·근대 과학 실험 도메인 엔티티 및 10종 반응식 정의

export type LabReagentId =
  | 'MAGNETITE'
  | 'SALTPETER'
  | 'CELADON_GLAZE'
  | 'HERBAL_EXTRACT'
  | 'VOLTAIC_CELL';

export interface LabReagent {
  id: LabReagentId;
  code: string;
  name: string;
  shortName: string;
  subtitle: string;
  color: string;
  glowColor: string;
  icon: string;
}

export type LabExperimentEffectKind =
  | 'SYNTH_MAGNET'
  | 'SYNTH_CORD'
  | 'SYNTH_ROD'
  | 'DECODE_OR_RADAR'
  | 'LONG_RADAR'
  | 'REFINE_SHARDS'
  | 'ELIXIR_VITALITY'
  | 'ARC_BRAZIER_PULSE'
  | 'COMPASS_CALIBRATION'
  | 'BIO_DASH_BOOST';

export interface LabExperimentFormula {
  id: string;
  reagents: [LabReagentId, LabReagentId];
  title: string;
  categoryLabel: string;
  reactionColor: string;
  secondaryColor: string;
  firstDiscoveryShards: number;
  effectKind: LabExperimentEffectKind;
  effectSummary: string;
  historicalScienceNote: string;
  undiscoveredHint: string;
}

export interface LabExperimentOutcome {
  experiment: LabExperimentFormula;
  isFirstDiscovery: boolean;
  shardsEarned: number;
  headline: string;
  detailMessage: string;
  timestamp: number;
}

export const LAB_REAGENTS: LabReagent[] = [
  {
    id: 'MAGNETITE',
    code: 'Fe₃O₄',
    name: '천연 자철석 분말',
    shortName: '자철석 분말',
    subtitle: '지남철·자성 반응 시료',
    color: '#63B3ED',
    glowColor: 'rgba(99, 179, 237, 0.35)',
    icon: '🧲',
  },
  {
    id: 'SALTPETER',
    code: 'KNO₃',
    name: '화통도감 염초·유황',
    shortName: '염초·유황',
    subtitle: '고열 연소·소결 반응제',
    color: '#F6AD55',
    glowColor: 'rgba(246, 173, 85, 0.35)',
    icon: '🔥',
  },
  {
    id: 'CELADON_GLAZE',
    code: 'SiO₂',
    name: '비색 청자·비취 유약',
    shortName: '비취 유약',
    subtitle: '결정화·분광 공명 용액',
    color: '#4FD1C5',
    glowColor: 'rgba(79, 209, 197, 0.35)',
    icon: '🧪',
  },
  {
    id: 'HERBAL_EXTRACT',
    code: 'BIO',
    name: '집현전 약초 추출액',
    shortName: '약초 추출액',
    subtitle: '생체 활력·섬유 촉매제',
    color: '#68D391',
    glowColor: 'rgba(104, 211, 145, 0.35)',
    icon: '🌿',
  },
  {
    id: 'VOLTAIC_CELL',
    code: 'Cu-Zn',
    name: '구리·아연 기전 전지판',
    shortName: '기전 전지판',
    subtitle: '근대 전자기·방전 소자',
    color: '#F6E05E',
    glowColor: 'rgba(246, 224, 94, 0.35)',
    icon: '⚡',
  },
];

export const LAB_EXPERIMENTS: LabExperimentFormula[] = [
  {
    id: 'EXP_ELECTROMAGNET_CORE',
    reagents: ['MAGNETITE', 'VOLTAIC_CELL'],
    title: '고출력 전자석 자화 실험',
    categoryLabel: '공작 재료 합성 · 자성 코어',
    reactionColor: '#63B3ED',
    secondaryColor: '#F6E05E',
    firstDiscoveryShards: 5,
    effectKind: 'SYNTH_MAGNET',
    effectSummary: '소지품에 [실험 합성 전자석 코어] (자석 재료) 즉시 합성',
    historicalScienceNote:
      '전통 지남철(천연 자철석)의 자성 원리에 근대 전자기 유도 전류를 가하면 자력이 극대화된 반영구 자성 코어를 얻을 수 있습니다.',
    undiscoveredHint: '자성을 띤 광물 분말에 전류를 흘려 강력한 자석 코어를 합성해 보세요.',
  },
  {
    id: 'EXP_SPECTRAL_DECODE',
    reagents: ['CELADON_GLAZE', 'VOLTAIC_CELL'],
    title: '형광 분광 도면 감식 실험',
    categoryLabel: '분광 해독 · 레이더 스캔',
    reactionColor: '#B794F4',
    secondaryColor: '#4FD1C5',
    firstDiscoveryShards: 5,
    effectKind: 'DECODE_OR_RADAR',
    effectSummary: '미발견 [2단계 인양기 조합법] 즉시 역설계 해금 + 25초 공명 레이더',
    historicalScienceNote:
      '유약 광물의 형광 굴절과 전기 방전 파장을 결합하면 빛에 바랜 고문서의 숨은 설계 먹선을 비파괴 방식으로 판독할 수 있습니다.',
    undiscoveredHint: '광학 유약 용액에 전기를 가해 고문서 조합법과 은닉 단서를 투시해 보세요.',
  },
  {
    id: 'EXP_SINTERED_ROD',
    reagents: ['MAGNETITE', 'SALTPETER'],
    title: '신기전 산화철 소결 주조 실험',
    categoryLabel: '공작 재료 합성 · 지지대 축',
    reactionColor: '#F6AD55',
    secondaryColor: '#90CDF4',
    firstDiscoveryShards: 4,
    effectKind: 'SYNTH_ROD',
    effectSummary: '소지품에 [소결 강철 실험 지지봉] (지지대 재료) 즉시 합성',
    historicalScienceNote:
      '조선 세종대 『총통등록』의 염초 고열 제어 기술과 철 분말 소결 원리를 응용하여 휘어지지 않는 정밀 금속 지지봉을 단조합니다.',
    undiscoveredHint: '철 광물 분말을 고열 연소 시약으로 가열해 단단한 지지봉을 주조해 보세요.',
  },
  {
    id: 'EXP_FIBER_CORD',
    reagents: ['CELADON_GLAZE', 'HERBAL_EXTRACT'],
    title: '규산염 강화 섬유 결속 실험',
    categoryLabel: '공작 재료 합성 · 결속 매듭',
    reactionColor: '#68D391',
    secondaryColor: '#4FD1C5',
    firstDiscoveryShards: 4,
    effectKind: 'SYNTH_CORD',
    effectSummary: '소지품에 [실험 강화 섬유 결속줄] (결속끈 재료) 즉시 합성',
    historicalScienceNote:
      '식물 인피 섬유의 셀룰로스 추출액에 규산염 광물 유약을 코팅하면 습기와 마찰에도 끊어지지 않는 고강도 결속끈이 완성됩니다.',
    undiscoveredHint: '식물 약초 진액과 규산염 유약을 배합해 질긴 결속 섬유를 합성해 보세요.',
  },
  {
    id: 'EXP_RESONANCE_SONAR',
    reagents: ['MAGNETITE', 'CELADON_GLAZE'],
    title: '자기·결정 공명 탐색파 실험',
    categoryLabel: '장거리 유물·광맥 탐지',
    reactionColor: '#4FD1C5',
    secondaryColor: '#63B3ED',
    firstDiscoveryShards: 4,
    effectKind: 'LONG_RADAR',
    effectSummary: '결정 소모 없이 🧭 유물·광맥 공명 레이더 35초 가동',
    historicalScienceNote:
      '자철석의 자기장 변화와 석영·비취 결정의 고유 진동수를 동조시키면 석벽 너머에 은닉된 금속·옥 유물의 위치를 포착할 수 있습니다.',
    undiscoveredHint: '자철석과 비취 유약을 동조시켜 수장고 전역의 유물 공명파를 일으켜 보세요.',
  },
  {
    id: 'EXP_KILN_CRYSTAL_REFINE',
    reagents: ['SALTPETER', 'CELADON_GLAZE'],
    title: '환원염 고순도 결정 정련 실험',
    categoryLabel: '광석 결정 정련 추출',
    reactionColor: '#38B2AC',
    secondaryColor: '#F6AD55',
    firstDiscoveryShards: 6,
    effectKind: 'REFINE_SHARDS',
    effectSummary: '최초 💎 +6 결정 정련 (이후 45초마다 💎 +2 결정 정련 추출)',
    historicalScienceNote:
      '고려 비색 청자 가마의 1,300℃ 환원 불꽃 제어법과 최무선의 염초 정제법을 결합해 불순물을 태우고 순수 광물 결정을 추출합니다.',
    undiscoveredHint: '염초의 고열 불꽃으로 비취 유약을 구워 고순도 광석 결정을 정련해 보세요.',
  },
  {
    id: 'EXP_JIPHYEON_ELIXIR',
    reagents: ['SALTPETER', 'HERBAL_EXTRACT'],
    title: '향약집성방 온열 강장제 조제',
    categoryLabel: '초장시간 활력 증폭 비약',
    reactionColor: '#48BB78',
    secondaryColor: '#ED8936',
    firstDiscoveryShards: 4,
    effectKind: 'ELIXIR_VITALITY',
    effectSummary: '스태미나 100% 완충 + 45초간 질주·도약 소모량 50% 감소',
    historicalScienceNote:
      '조선 세종대 우리 풍토 약재를 집대성한 『향약집성방』의 온열 탕약 추출법으로 탐험가의 피로를 씻고 지구력을 크게 높입니다.',
    undiscoveredHint: '약초 추출액을 온열 시약으로 달여 장시간 지속되는 강장 비약을 조제해 보세요.',
  },
  {
    id: 'EXP_GEONCHEON_ARC_LAMP',
    reagents: ['SALTPETER', 'VOLTAIC_CELL'],
    title: '건청궁 아크 섬광 점화 실험',
    categoryLabel: '원격 성화 점화 · 활력 충전',
    reactionColor: '#FAF089',
    secondaryColor: '#F6AD55',
    firstDiscoveryShards: 4,
    effectKind: 'ARC_BRAZIER_PULSE',
    effectSummary: '가장 가까운 미점화 봉화대 원격 점화(+3💎) + 30초 활력 버프',
    historicalScienceNote:
      '1887년 경복궁 건청궁에서 동양 최고 수준으로 점등된 근대 백열·아크 전등 원리와 열반응을 결합해 주변 성화로에 불꽃을 공명시킵니다.',
    undiscoveredHint: '전기 소자와 발화 시약을 반응시켜 강력한 섬광과 성화 점화 파동을 일으켜 보세요.',
  },
  {
    id: 'EXP_YUNDO_FLUID_COMPASS',
    reagents: ['MAGNETITE', 'HERBAL_EXTRACT'],
    title: '윤도(輪圖) 자성 유체 보정 실험',
    categoryLabel: '탐색 레이더 · 기력 회복',
    reactionColor: '#63B3ED',
    secondaryColor: '#68D391',
    firstDiscoveryShards: 3,
    effectKind: 'COMPASS_CALIBRATION',
    effectSummary: '🧭 유물·광맥 공명 레이더 25초 가동 + 스태미나 100% 회복',
    historicalScienceNote:
      '조선 천문·지리 관측 기구인 윤도(나침반)의 자침 진동을 식물성 점성 용액으로 감쇠시켜 정밀한 방위 측정을 구현합니다.',
    undiscoveredHint: '자철석 입자를 식물 추출액에 분산시켜 흔들림 없는 액체 나침반을 실험해 보세요.',
  },
  {
    id: 'EXP_BIO_GALVANIC_PULSE',
    reagents: ['HERBAL_EXTRACT', 'VOLTAIC_CELL'],
    title: '생체 이온 전류 각성 실험',
    categoryLabel: '신속 기동 · 대시 재충전',
    reactionColor: '#9AE6B4',
    secondaryColor: '#FAF089',
    firstDiscoveryShards: 3,
    effectKind: 'BIO_DASH_BOOST',
    effectSummary: '스태미나 100% 완충 + 대시 쿨타임 초기화 + 35초 활력 버프',
    historicalScienceNote:
      '약초의 전해질 이온 성분과 미세 기전력을 결합하여 신경·근육 반응 속도를 일시적으로 끌어올리는 생체 전기 실험입니다.',
    undiscoveredHint: '약초 전해질 용액에 미세 전류를 흘려 신속 기동 각성 반응을 확인해 보세요.',
  },
];

export function getLabReagentById(id: LabReagentId | null | undefined): LabReagent | null {
  if (!id) return null;
  return LAB_REAGENTS.find((r) => r.id === id) ?? null;
}

export function findLabExperiment(
  a: LabReagentId | null | undefined,
  b: LabReagentId | null | undefined
): LabExperimentFormula | null {
  if (!a || !b || a === b) return null;
  return (
    LAB_EXPERIMENTS.find(
      (exp) =>
        (exp.reagents[0] === a && exp.reagents[1] === b) ||
        (exp.reagents[0] === b && exp.reagents[1] === a)
    ) ?? null
  );
}
