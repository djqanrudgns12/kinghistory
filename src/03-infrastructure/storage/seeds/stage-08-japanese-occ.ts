import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_08_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S08_OBJ_01",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "기미독립선언서 원본",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "우리는 오늘 조선이 독립국임과 조선인이 자주민임을 선언하노라 — 1919년 3.1운동의 선언서",
    "hidingSpotLabel": "비밀 인쇄소 등사기 아래",
    "historicalDesc": "기미독립선언서는 1919년 민족대표 33인의 이름으로 발표되어 전 민족적 3.1 독립만세운동의 도화선이 된 역사적 문서입니다.",
    "spriteAssetKey": "sprite_declaration"
  },
  {
    "objectId": "S08_OBJ_02",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "대한민국 임시정부 태극기",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "상하이 임시정부 청사 집무실에 걸려 27년간 독립운동을 비추던 피와 땀의 태극기",
    "hidingSpotLabel": "임정 주석 집무실 벽면",
    "historicalDesc": "상하이와 충칭을 거치며 광복의 순간까지 대한민국 임시정부 청사를 지켰던 등록문화재 태극기입니다.",
    "spriteAssetKey": "sprite_korean_flag"
  },
  {
    "objectId": "S08_OBJ_03",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "안중근 단지동맹 대한독립 혈서",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "왼손 약지를 자르고 붉은 피로 태극기 위에 대한독립 네 글자를 쓴 맹세",
    "hidingSpotLabel": "비밀 결사대 맹세함",
    "historicalDesc": "1909년 안중근 등 12명의 애국지사들이 연해주 크라스키노에서 손가락을 끊어 구국 결의를 굳힌 단지동맹의 혈서입니다.",
    "spriteAssetKey": "sprite_blood_calligraphy"
  },
  {
    "objectId": "S08_OBJ_04",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "윤봉길 훙커우 의거 물통형 폭탄",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "1932년 상하이 훙커우 공원에서 일제 군관 수뇌부를 응징한 한인애국단의 폭탄",
    "hidingSpotLabel": "특공대 무기 보관함",
    "historicalDesc": "윤봉길 의사의 상하이 의거는 중국 장제스가 \"중국의 100만 대군도 해내지 못한 일을 조선의 한 청년이 해냈다\"며 감탄하고 임시정부를 전폭 지원하게 만들었습니다.",
    "spriteAssetKey": "sprite_water_bomb"
  },
  {
    "objectId": "S08_OBJ_05",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "조선어학회 한글맞춤법통일안",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "일제의 민족말살 정책 속에서도 우리말과 글을 지켜내기 위해 편찬한 맞춤법 규정",
    "hidingSpotLabel": "비밀 서재 서가",
    "historicalDesc": "조선어학회는 우리말 사전 편찬과 한글맞춤법통일안 제정을 통해 일제의 탄압(조선어학회 사건) 속에서도 민족혼을 수호했습니다.",
    "spriteAssetKey": "sprite_hangeul_standard"
  },
  {
    "objectId": "S08_OBJ_06",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "한국광복군 군복과 배지",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "1940년 창설되어 연합군과 함께 대일 항전을 벌인 임시정부 정규군의 군복",
    "hidingSpotLabel": "광복군 군수품 상자",
    "historicalDesc": "한국광복군은 대한민국 임시정부의 국군으로, 미 OSS와 합작하여 국내 진공 작전(독수리 작전)을 준비했습니다.",
    "spriteAssetKey": "sprite_liberation_army"
  },
  {
    "objectId": "S08_OBJ_07",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "단재 신채호 조선상고사",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "역사는 아(我)와 비아(非我)의 투쟁이다 — 식민사관을 분쇄한 민족주의 역사서",
    "hidingSpotLabel": "독서대 비밀 칸",
    "historicalDesc": "신채호 선생은 일제의 왜곡된 식민사관을 타파하고 고대 단군과 고구려, 부여의 기상을 밝혀 독립 투쟁의 정신적 횃불을 높였습니다.",
    "spriteAssetKey": "sprite_choseon_history"
  },
  {
    "objectId": "S08_OBJ_08",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "백범일지 친필 원본",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "나의 유일한 소원은 첫째도 대한독립, 둘째도 대한독립, 셋째도 완전한 자주독립이다",
    "hidingSpotLabel": "주석 책상 서랍",
    "historicalDesc": "백범 김구가 두 아들에게 남기기 위해 쓴 자서전으로, 임시정부의 고난과 구국 독립투쟁의 대서사시를 담은 보물입니다.",
    "spriteAssetKey": "sprite_baekbeom_diary"
  },
  {
    "objectId": "S08_OBJ_09",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "FIGURE",
    "nameKo": "백범 김구 주석",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "한인애국단을 조직하고 대한민국 임시정부를 끝까지 지켜낸 민족의 지도자",
    "hidingSpotLabel": "임정 회의실 상석",
    "historicalDesc": "김구(1876~1949)는 임시정부의 주석으로 한인애국단을 결성하여 의열투쟁을 지휘하고 광복군을 창설했습니다.",
    "spriteAssetKey": "sprite_kimgu"
  },
  {
    "objectId": "S08_OBJ_10",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "FIGURE",
    "nameKo": "유관순 열사",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "아우내 장터에서 대한독립만세를 외치고 서대문형무소에서 옥중 투쟁을 이어간 소녀 열사",
    "hidingSpotLabel": "비밀 기도실",
    "historicalDesc": "유관순(1902~1920)은 이화학당 학생으로 아우내 장터 만세 운동을 주도하고 서대문형무소에서 순국한 독립의 상징입니다.",
    "spriteAssetKey": "sprite_yugwansun"
  },
  {
    "objectId": "S08_TRAP_01",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "조선 훈민정음 해례본",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "책장 상단",
    "historicalDesc": "훈민정음 해례본은 조선 전기 세종 대의 유물입니다.",
    "spriteAssetKey": "sprite_hunminjeongeum_trap"
  },
  {
    "objectId": "S08_TRAP_02",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "고려 팔만대장경판",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "목재 보관함",
    "historicalDesc": "팔만대장경은 고려시대 유적입니다.",
    "spriteAssetKey": "sprite_tripitaka_trap"
  },
  {
    "objectId": "S08_TRAP_03",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "백제 금동대향로",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "선반 뒤편",
    "historicalDesc": "금동대향로는 삼국시대 백제의 국보입니다.",
    "spriteAssetKey": "sprite_gold_burner_trap"
  },
  {
    "objectId": "S08_TRAP_04",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "FIGURE",
    "nameKo": "단군왕검 초상",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "벽면 액자",
    "historicalDesc": "단군왕검은 고조선의 시조입니다.",
    "spriteAssetKey": "sprite_dangun_trap"
  },
  {
    "objectId": "S08_TRAP_05",
    "stageId": "STAGE_08",
    "actualEraId": "ERA_01_STONE",
    "category": "ARTIFACT",
    "nameKo": "후기 구석기 슴베찌르개",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "마루 밑 흙 속",
    "historicalDesc": "슴베찌르개는 구석기 유물입니다.",
    "spriteAssetKey": "sprite_stemmed_point_trap"
  }
];

export const STAGE_08_QUIZZES: Quiz[] = [
  {
    "quizId": "S08_Q01",
    "objectId": "S08_OBJ_01",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "1919년 3월 1일 민족대표 33인이 발표하여 전 민족적 평화 만세 시위를 촉발한 역사적 선언서는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "기미독립선언서"
      },
      {
        "label": "B",
        "text": "대한독립선언서"
      },
      {
        "label": "C",
        "text": "2.8독립선언서"
      },
      {
        "label": "D",
        "text": "조선혁명선언"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "기미독립선언서는 탑골공원에서 학생들과 시민들에게 낭독되며 한반도 전역과 해외까지 독립만세의 불길을 지폈습니다."
  },
  {
    "quizId": "S08_Q02",
    "objectId": "S08_OBJ_02",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "3.1운동의 결실로 1919년 상하이에서 수립된 우리 역사상 최초의 민주공화제 정부는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "대한민국 임시정부"
      },
      {
        "label": "B",
        "text": "대한제국"
      },
      {
        "label": "C",
        "text": "신민회"
      },
      {
        "label": "D",
        "text": "의열단"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "대한민국 임시정부는 \"대한민국\"이라는 국호를 처음 채택하고 삼권분립에 입각한 민주공화제를 선포했습니다."
  },
  {
    "quizId": "S08_Q03",
    "objectId": "S08_OBJ_03",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "1909년 연해주에서 안중근 의사 등 12인이 손가락을 자르고 조국 독립을 맹세한 결사 의식은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "단지동맹"
      },
      {
        "label": "B",
        "text": "신간회"
      },
      {
        "label": "C",
        "text": "한인애국단"
      },
      {
        "label": "D",
        "text": "광복회"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "안중근 의사는 단지동맹의 맹세를 지키며 그해 10월 26일 하얼빈역에서 이토 히로부미를 처단했습니다."
  },
  {
    "quizId": "S08_Q04",
    "objectId": "S08_OBJ_04",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "1932년 상하이 훙커우 공원의 일제 상해점령 축하식장에 폭탄을 투척해 침략 군관 수뇌부를 응징한 의사는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "윤봉길"
      },
      {
        "label": "B",
        "text": "이봉창"
      },
      {
        "label": "C",
        "text": "나석주"
      },
      {
        "label": "D",
        "text": "강우규"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "윤봉길 의사의 의거는 침체되었던 임시정부의 위상을 세계에 떨치고 중국 국민당 정부의 전폭적 지지를 이끌어냈습니다."
  },
  {
    "quizId": "S08_Q05",
    "objectId": "S08_OBJ_05",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "일제의 황국신민화 정책에 맞서 한글을 연구하고 1933년 한글맞춤법통일안을 발표한 단체는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "조선어학회"
      },
      {
        "label": "B",
        "text": "국문연구소"
      },
      {
        "label": "C",
        "text": "조선사편수회"
      },
      {
        "label": "D",
        "text": "진단학회"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "조선어학회는 우리말 큰사전 편찬을 비밀리에 추진하다가 일제 경찰에 회원들이 대거 투옥되는 고초(조선어학회 사건)를 겪었습니다."
  },
  {
    "quizId": "S08_Q06",
    "objectId": "S08_OBJ_06",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "1940년 충칭에서 창설되어 대한민국 임시정부의 정규 군대로 대일 선전포고를 하고 참전한 군대는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "한국광복군"
      },
      {
        "label": "B",
        "text": "대한독립군"
      },
      {
        "label": "C",
        "text": "조선혁명군"
      },
      {
        "label": "D",
        "text": "북로군정서"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "지청천을 총사령관으로 한 한국광복군은 인도·버마 전선에 공작대를 파견하고 미군과 국내 정진 작전을 추진했습니다."
  },
  {
    "quizId": "S08_Q07",
    "objectId": "S08_OBJ_07",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "\"역사는 아(我)와 비아(非我)의 투쟁이다\"라는 명제를 세우고 조선상고사를 저술한 독립운동가이자 사학자는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "단재 신채호"
      },
      {
        "label": "B",
        "text": "백암 박은식"
      },
      {
        "label": "C",
        "text": "위당 정인보"
      },
      {
        "label": "D",
        "text": "안재홍"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "신채호는 의열단의 조선혁명선언을 집필하여 민중의 직접 폭력 혁명을 주창한 철저한 민족주의자였습니다."
  },
  {
    "quizId": "S08_Q08",
    "objectId": "S08_OBJ_08",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "백범 김구가 상하이와 충칭에서 임시정부를 이끌며 두 아들과 동포들에게 남긴 자서전의 제목은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "백범일지"
      },
      {
        "label": "B",
        "text": "한국통사"
      },
      {
        "label": "C",
        "text": "난중일기"
      },
      {
        "label": "D",
        "text": "매천야록"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "백범일지 말미의 \"나의 소원\"은 오직 한없이 가지고 싶은 것은 높은 문화의 힘이라 역설한 명문입니다."
  },
  {
    "quizId": "S08_Q09",
    "objectId": "S08_OBJ_09",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "한인애국단을 조직하여 이봉창, 윤봉길의 의거를 지휘하고 임시정부 국무령과 주석을 역임한 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "김구"
      },
      {
        "label": "B",
        "text": "이승만"
      },
      {
        "label": "C",
        "text": "안창호"
      },
      {
        "label": "D",
        "text": "김규식"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "김구 주석은 일제의 현상금 수배 속에서도 임시정부를 수호하고 해방 후 남북 협상을 통해 통일정부 수립을 위해 헌신했습니다."
  },
  {
    "quizId": "S08_Q10",
    "objectId": "S08_OBJ_10",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "1919년 천안 아우내 장터 만세 시위를 주도하다 체포되어 서대문형무소에서 18세의 나이로 순국한 열사는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "유관순"
      },
      {
        "label": "B",
        "text": "남자현"
      },
      {
        "label": "C",
        "text": "박차정"
      },
      {
        "label": "D",
        "text": "김마리아"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "유관순 열사는 일제의 모진 고문 앞에서도 \"나라에 바칠 목숨이 오직 하나밖에 없는 것이 나의 유일한 슬픔이다\"라는 유언을 남겼습니다."
  },
  {
    "quizId": "S08_Q11",
    "objectId": "S08_TRAP_01",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "조선 세종 대에 창제된 백성을 가르치는 바른 소리는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "훈민정음"
      },
      {
        "label": "B",
        "text": "조선상고사"
      },
      {
        "label": "C",
        "text": "백범일지"
      },
      {
        "label": "D",
        "text": "기미독립선언서"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "훈민정음은 조선 전기 유물입니다. 일제강점기 제단에 올릴 수 없습니다!"
  },
  {
    "quizId": "S08_Q12",
    "objectId": "S08_TRAP_02",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "몽골 침략을 막기 위해 고려 고종 대에 제작된 8만여 장의 목판 경전은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "팔만대장경"
      },
      {
        "label": "B",
        "text": "직지심체요절"
      },
      {
        "label": "C",
        "text": "한글맞춤법통일안"
      },
      {
        "label": "D",
        "text": "삼국유사"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "팔만대장경은 고려시대 유적입니다!"
  },
  {
    "quizId": "S08_Q13",
    "objectId": "S08_TRAP_03",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "부여 능산리 절터에서 발굴된 백제의 걸작 청동 향로는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "백제 금동대향로"
      },
      {
        "label": "B",
        "text": "천마총 금관"
      },
      {
        "label": "C",
        "text": "물통형 폭탄"
      },
      {
        "label": "D",
        "text": "팔주령"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "금동대향로는 삼국시대 백제 유물입니다!"
  },
  {
    "quizId": "S08_Q14",
    "objectId": "S08_TRAP_04",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "홍익인간을 건국 이념으로 기원전 2333년 고조선을 세운 시조는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "단군왕검"
      },
      {
        "label": "B",
        "text": "김구"
      },
      {
        "label": "C",
        "text": "안중근"
      },
      {
        "label": "D",
        "text": "신채호"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "단군왕검은 고조선의 건국자입니다!"
  },
  {
    "quizId": "S08_Q15",
    "objectId": "S08_TRAP_05",
    "stageId": "STAGE_08",
    "timeLimitSeconds": 80,
    "questionText": "나무 자루에 끼워 쓰던 후기 구석기시대의 정밀 뗀석기는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "슴베찌르개"
      },
      {
        "label": "B",
        "text": "주먹도끼"
      },
      {
        "label": "C",
        "text": "반달돌칼"
      },
      {
        "label": "D",
        "text": "사인검"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "슴베찌르개는 구석기시대 유물입니다!"
  }
];

export const STAGE_08_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_08",
  "stageId": "STAGE_08",
  "materials": {
    "magnet": {
      "materialId": "S08_MAT_MAGNET",
      "name": "비밀 무전기 코발트 자석",
      "crypticHint": "독립군의 암호를 송수신하던 비밀 진공관 무전기 내부에서 강력한 코발트 자석을 적출하라.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S08_MAT_CORD",
      "name": "광복군 낙하산 줄",
      "crypticHint": "미군 OSS와 국내 진공 작전을 준비하던 광복군 대원의 낙하산 질긴 나일론 줄을 회수하라.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S08_MAT_ROD",
      "name": "비밀 등사기 롤러 축",
      "crypticHint": "태극기와 격문 수만 장을 인쇄하던 등사기의 중심 쇠막대를 찾아라.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "임시정부 암호 인양구",
  "narrowGapKeyDesc": "임시정부 비밀청사 마루 밑 이중 철망 너머 좁은 바닥 틈새에 숨겨진 일제강점기의 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
