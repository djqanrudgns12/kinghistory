import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_06_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S06_OBJ_01",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "훈민정음 해례본",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "나랏말싸미 듕귁에 달아 — 세종대왕이 창제한 28자의 원리를 밝힌 유네스코 기록유산",
    "hidingSpotLabel": "집현전 어전 서고 중앙",
    "historicalDesc": "훈민정음 해례본은 1446년 간행된 한글 해설서로, 글자를 만든 원리와 사용법을 논리적으로 밝힌 국보이자 유네스코 세계기록유산입니다.",
    "spriteAssetKey": "sprite_hunminjeongeum"
  },
  {
    "objectId": "S06_OBJ_02",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "앙부일구(오목해시계)",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "솥 모양의 오목한 청동판에 영침의 그림자로 12지신과 절기를 읽던 공중 해시계",
    "hidingSpotLabel": "간의대 마당 석대 위",
    "historicalDesc": "앙부일구는 세종 대에 장영실 등이 제작한 해시계로, 글을 모르는 백성도 12지신 그림을 보고 시간을 알 수 있도록 종묘 앞에 설치했습니다.",
    "spriteAssetKey": "sprite_sundial"
  },
  {
    "objectId": "S06_OBJ_03",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "자격루 황동 구슬 장치",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "물이 흐르면 부전이 뜨고 쇠구슬이 굴러 인형이 종과 북을 치던 자동 시보 물시계",
    "hidingSpotLabel": "자격루 내부 기계실",
    "historicalDesc": "자격루는 1434년 세종의 명으로 장영실이 완성한 조선의 표준 자동 시보 물시계로, 국가의 시간 질서를 확립했습니다.",
    "spriteAssetKey": "sprite_jagyeongru"
  },
  {
    "objectId": "S06_OBJ_04",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "측우기와 측우대",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "원통형 청동 그릇에 빗물을 받아 깊이를 주척으로 재던 세계 최초의 표준 우량계",
    "hidingSpotLabel": "관상감 관측대 위",
    "historicalDesc": "세종 23년(1441) 세자(문종)의 발의로 발명된 측우기는 서양의 카스텔리 우량계보다 약 200년 앞선 세계 최초의 강우량 측정기입니다.",
    "spriteAssetKey": "sprite_rain_gauge"
  },
  {
    "objectId": "S06_OBJ_05",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "거북선(귀선) 실물 모형",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "지붕에 송곳을 꽂고 용머리에서 연기를 뿜으며 왜선을 들이받던 돌격 철갑선",
    "hidingSpotLabel": "통제영 군선 설계소",
    "historicalDesc": "거북선은 이순신 장군과 나대용이 개발한 전함으로, 사천해전에서 처음 실전 투입되어 왜 수군의 진형을 붕괴시키는 돌격선으로 맹활약했습니다.",
    "spriteAssetKey": "sprite_turtle_ship"
  },
  {
    "objectId": "S06_OBJ_06",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "화성성역의궤와 거중기",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "정약용이 도르래 원리를 이용해 무거운 돌을 번쩍 들어 올려 성곽을 축조한 기계",
    "hidingSpotLabel": "수원 화성 공사 현장 천막",
    "historicalDesc": "정약용은 활차와 복륜 도르래를 응용한 거중기를 고안하여 정조의 효심과 개혁의 상징인 수원 화성 축조 공사 기간을 획기적으로 단축했습니다.",
    "spriteAssetKey": "sprite_geojunggi"
  },
  {
    "objectId": "S06_OBJ_07",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "김정호 대동여지도 목판",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "십리마다 눈금을 찍고 22첩 분첩절첩식으로 국토의 산줄기와 물줄기를 새긴 목판",
    "hidingSpotLabel": "지도 공방 인쇄 작업대",
    "historicalDesc": "김정호가 1861년 완성한 대동여지도는 정밀한 축척과 기호를 사용하여 실용성을 극대화한 한국 전통 지도의 금자탑입니다.",
    "spriteAssetKey": "sprite_daedong_map"
  },
  {
    "objectId": "S06_OBJ_08",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "조선왕조실록 태조실록",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "사관이 기록한 사초를 바탕으로 국왕 사후 춘추관에서 편찬한 472년의 방대한 기록",
    "hidingSpotLabel": "사고(史庫) 깊은 궤짝",
    "historicalDesc": "조선왕조실록은 태조부터 철종까지 25대 472년간의 역사를 일기체로 기록한 국보이자 유네스코 세계기록유산입니다.",
    "spriteAssetKey": "sprite_annals"
  },
  {
    "objectId": "S06_OBJ_09",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "FIGURE",
    "nameKo": "세종대왕 어진",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "훈민정음 창제, 4군 6진 개척, 과학기술과 음악의 황금기를 이끈 성군",
    "hidingSpotLabel": "집현전 어좌 정면",
    "historicalDesc": "세종(1397~1450)은 집현전 학사들과 함께 민본 정치를 펴고 국방·과학·농업·의학·음악 전 분야에서 찬란한 민족문화를 이룩했습니다.",
    "spriteAssetKey": "sprite_sejong"
  },
  {
    "objectId": "S06_OBJ_10",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_06_JOSEON",
    "category": "FIGURE",
    "nameKo": "충무공 이순신 난중일기",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "필사즉생 필생즉사 — 임진왜란 7년 동안 진중에서 쓴 불멸의 일기",
    "hidingSpotLabel": "통제영 지휘 탁자",
    "historicalDesc": "이순신 장군이 임진왜란 동안 하루도 빠짐없이 전황과 충정을 기록한 난중일기는 전쟁 문학이자 유네스코 세계기록유산입니다.",
    "spriteAssetKey": "sprite_yisunsin"
  },
  {
    "objectId": "S06_TRAP_01",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "직지심체요절",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "서고 한구석",
    "historicalDesc": "직지심체요절은 고려 우왕 대 청주 흥덕사에서 인쇄된 금속활자본입니다.",
    "spriteAssetKey": "sprite_jikji_trap"
  },
  {
    "objectId": "S06_TRAP_02",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "신라 천마총 금관",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "보물 상자 안",
    "historicalDesc": "천마총 금관은 삼국시대 신라의 황금관입니다.",
    "spriteAssetKey": "sprite_gold_crown_trap"
  },
  {
    "objectId": "S06_TRAP_03",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "비파형 동검",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "무기 걸개",
    "historicalDesc": "비파형 동검은 고조선 청동기 유물입니다.",
    "spriteAssetKey": "sprite_bronze_dagger_trap"
  },
  {
    "objectId": "S06_TRAP_04",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "안중근 단지동맹 혈서",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "벽면 비밀 틈",
    "historicalDesc": "단지동맹 혈서는 일제강점기 독립투사들의 유묵입니다.",
    "spriteAssetKey": "sprite_blood_calligraphy"
  },
  {
    "objectId": "S06_TRAP_05",
    "stageId": "STAGE_06",
    "actualEraId": "ERA_01_STONE",
    "category": "ARTIFACT",
    "nameKo": "전곡리 주먹도끼",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "정원 돌무더기",
    "historicalDesc": "주먹도끼는 구석기시대 유물입니다.",
    "spriteAssetKey": "sprite_handaxe_trap"
  }
];

export const STAGE_06_QUIZZES: Quiz[] = [
  {
    "quizId": "S06_Q01",
    "objectId": "S06_OBJ_01",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "1446년 세종대왕이 창제한 28자의 글자 원리와 사용법을 집현전 학사들과 함께 해설한 국보이자 유네스코 세계기록유산은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "훈민정음 해례본"
      },
      {
        "label": "B",
        "text": "용비어천가"
      },
      {
        "label": "C",
        "text": "월인석보"
      },
      {
        "label": "D",
        "text": "삼강행실도"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "훈민정음 해례본은 자음이 발음기관의 모양을 본뜨고 모음이 천지인 삼재를 본떴음을 명쾌하게 밝힌 불후의 명저입니다."
  },
  {
    "quizId": "S06_Q02",
    "objectId": "S06_OBJ_02",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "조선 세종 대 장영실 등이 제작하여 종묘 앞에 설치한, 오목한 솥 모양에 12지신 그림을 새긴 해시계는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "앙부일구"
      },
      {
        "label": "B",
        "text": "자격루"
      },
      {
        "label": "C",
        "text": "일성정시의"
      },
      {
        "label": "D",
        "text": "혼천의"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "앙부일구는 시각선과 24절기선이 교차하여 글을 모르는 백성도 그림을 보고 시간과 계절을 알 수 있었던 공중시계입니다."
  },
  {
    "quizId": "S06_Q03",
    "objectId": "S06_OBJ_03",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "세종의 명으로 장영실이 완성한 조선의 표준 물시계로, 쇠구슬이 굴러 인형이 종·북·징을 치던 자동 시보 장치는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "자격루"
      },
      {
        "label": "B",
        "text": "앙부일구"
      },
      {
        "label": "C",
        "text": "규표"
      },
      {
        "label": "D",
        "text": "측우기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "자격루는 물의 증가에 따라 떠오르는 잣대가 구슬을 건드리고, 그 구슬이 지렛대를 움직여 인형이 시간을 알리는 첨단 자동장치였습니다."
  },
  {
    "quizId": "S06_Q04",
    "objectId": "S06_OBJ_04",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "1441년 세종 대에 발명되어 전국 각 군현에 보급된, 세계 최초의 표준 강우량 측정 기구는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "측우기"
      },
      {
        "label": "B",
        "text": "수표"
      },
      {
        "label": "C",
        "text": "풍기대"
      },
      {
        "label": "D",
        "text": "혼상"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "측우기는 원통형 청동기에 빗물을 모아 주척으로 깊이를 푼(分) 단위까지 측정하여 농업 생산력 향상과 조세 행정에 활용되었습니다."
  },
  {
    "quizId": "S06_Q05",
    "objectId": "S06_OBJ_05",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "임진왜란 당시 이순신 장군이 창안하여 사천해전, 한산도대첩 등에서 적선을 격파한 돌격 철갑선은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "거북선(귀선)"
      },
      {
        "label": "B",
        "text": "판옥선"
      },
      {
        "label": "C",
        "text": "비거"
      },
      {
        "label": "D",
        "text": "신기전"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "거북선은 상판에 쇠못을 꽂아 왜군의 백병전(도선 전술)을 원천 차단하고 사방에서 함포를 난사할 수 있는 전천후 돌격함이었습니다."
  },
  {
    "quizId": "S06_Q06",
    "objectId": "S06_OBJ_06",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "다산 정약용이 기중가도설을 바탕으로 고안하여 수원 화성 축조 공사 기간을 획기적으로 줄인 기계는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "거중기"
      },
      {
        "label": "B",
        "text": "녹로"
      },
      {
        "label": "C",
        "text": "유형거"
      },
      {
        "label": "D",
        "text": "자격루"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "거중기는 움직도르래 4개와 고정도르래 4개를 복합 사용하여 사람이 작은 힘으로도 거대한 성돌을 쉽게 들어 올릴 수 있었습니다."
  },
  {
    "quizId": "S06_Q07",
    "objectId": "S06_OBJ_07",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "1861년 고산자 김정호가 목판본으로 간행한 22첩 분첩절첩식의 정밀 전국 지도는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "대동여지도"
      },
      {
        "label": "B",
        "text": "청구도"
      },
      {
        "label": "C",
        "text": "동국여지도"
      },
      {
        "label": "D",
        "text": "팔도총도"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "대동여지도는 10리마다 점을 찍어 거리를 알 수 있게 했고 산줄기와 하천, 역참, 봉수 등을 한눈에 파악할 수 있는 걸작입니다."
  },
  {
    "quizId": "S06_Q08",
    "objectId": "S06_OBJ_08",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "조선 태조부터 철종에 이르기까지 472년간의 역사를 사관의 사초를 바탕으로 편찬한 방대한 연대기 기록물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "조선왕조실록"
      },
      {
        "label": "B",
        "text": "승정원일기"
      },
      {
        "label": "C",
        "text": "일성록"
      },
      {
        "label": "D",
        "text": "비변사등록"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "조선왕조실록은 국왕조차 열람할 수 없도록 사관의 독립성을 철저히 보장하여 높은 객관성과 진실성을 인정받았습니다."
  },
  {
    "quizId": "S06_Q09",
    "objectId": "S06_OBJ_09",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "훈민정음 창제와 4군 6진 개척, 측우기와 앙부일구 등 과학기술 혁신을 이끈 조선의 제4대 성군은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "세종대왕"
      },
      {
        "label": "B",
        "text": "태종"
      },
      {
        "label": "C",
        "text": "정조"
      },
      {
        "label": "D",
        "text": "성종"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "세종대왕은 백성을 사랑하는 애민정신을 바탕으로 정치·경제·사회·문화 전반에서 한국사의 황금기를 열었습니다."
  },
  {
    "quizId": "S06_Q10",
    "objectId": "S06_OBJ_10",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "이순신 장군이 임진왜란 7년 동안 전장의 상황과 고뇌, 충정을 진솔하게 기록한 유네스코 세계기록유산 일기는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "난중일기"
      },
      {
        "label": "B",
        "text": "징비록"
      },
      {
        "label": "C",
        "text": "백범일지"
      },
      {
        "label": "D",
        "text": "하피첩"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "난중일기는 전장의 생생한 지휘 상황과 인간 이순신의 고결한 인품이 담긴 세계 전쟁사의 귀중한 기록유산입니다."
  },
  {
    "quizId": "S06_Q11",
    "objectId": "S06_TRAP_01",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "1377년 청주 흥덕사에서 인쇄된 현존 세계 최고 금속활자본은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "직지심체요절"
      },
      {
        "label": "B",
        "text": "훈민정음"
      },
      {
        "label": "C",
        "text": "조선왕조실록"
      },
      {
        "label": "D",
        "text": "난중일기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "직지심체요절은 고려 후기 유물입니다. 조선시대 제단에 올릴 수 없습니다!"
  },
  {
    "quizId": "S06_Q12",
    "objectId": "S06_TRAP_02",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "경주 천마총에서 출토된 나뭇가지와 사슴뿔 모양 장식의 황금관은 어느 나라의 유물인가?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "신라"
      },
      {
        "label": "B",
        "text": "조선"
      },
      {
        "label": "C",
        "text": "고려"
      },
      {
        "label": "D",
        "text": "백제"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "천마총 금관은 삼국시대 신라의 국보입니다!"
  },
  {
    "quizId": "S06_Q13",
    "objectId": "S06_TRAP_03",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "비파 악기 모양을 본뜬 고조선의 대표적 청동 칼은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "비파형 동검"
      },
      {
        "label": "B",
        "text": "환두대도"
      },
      {
        "label": "C",
        "text": "칠지도"
      },
      {
        "label": "D",
        "text": "사인검"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "비파형 동검은 고조선 청동기 유물입니다!"
  },
  {
    "quizId": "S06_Q14",
    "objectId": "S06_TRAP_04",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "1909년 안중근 의사 등 12인이 왼손 네 번째 손가락을 자르고 대한독립을 맹세한 서약은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "단지동맹"
      },
      {
        "label": "B",
        "text": "의열단"
      },
      {
        "label": "C",
        "text": "한인애국단"
      },
      {
        "label": "D",
        "text": "신민회"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "단지동맹은 일제강점기 독립운동입니다!"
  },
  {
    "quizId": "S06_Q15",
    "objectId": "S06_TRAP_05",
    "stageId": "STAGE_06",
    "timeLimitSeconds": 80,
    "questionText": "연천 전곡리에서 발견된 아슐리안형 구석기 만능 도구는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "주먹도끼"
      },
      {
        "label": "B",
        "text": "반달돌칼"
      },
      {
        "label": "C",
        "text": "거중기"
      },
      {
        "label": "D",
        "text": "갈판"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "주먹도끼는 구석기 유물입니다!"
  }
];

export const STAGE_06_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_06",
  "stageId": "STAGE_06",
  "materials": {
    "magnet": {
      "materialId": "S06_MAT_MAGNET",
      "name": "윤도 천연 자철석",
      "crypticHint": "24방위가 적힌 전통 나침반 윤도의 중심 침을 끌어당기는 천연 자철석을 찾아라.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S06_MAT_CORD",
      "name": "간의대 명주 노끈",
      "crypticHint": "천체를 관측하던 간의대 추를 수평으로 매달아두던 질긴 명주 노끈을 회수하라.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S06_MAT_ROD",
      "name": "규표 참나무 측정봉",
      "crypticHint": "하지와 동지의 정오 그림자 길이를 재던 규표(圭表)의 곧고 긴 참나무 막대를 찾아라.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "윤도 자철 인양대",
  "narrowGapKeyDesc": "자격루 쇠구슬 낙하 기계장치 내부 좁은 황동 창살 틈새에 떨어진 조선시대의 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
