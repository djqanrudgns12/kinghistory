import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_02_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S02_OBJ_01",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "FIGURE",
    "nameKo": "단군왕검",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "곰이 사람이 되어 낳은 아들, 조선을 세운 하늘의 손자",
    "hidingSpotLabel": "참성단 제단 뒤편",
    "historicalDesc": "단군왕검은 기원전 2333년 고조선을 건국한 시조입니다. 널리 인간을 이롭게 한다는 홍익인간 이념으로 나라를 세웠습니다.",
    "spriteAssetKey": "sprite_dangun"
  },
  {
    "objectId": "S02_OBJ_02",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "비파형 동검",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "비파 악기 모양의 청동 칼, 고조선의 세력 범위를 증명하는 유물",
    "hidingSpotLabel": "청동 밀실 무기 진열대",
    "historicalDesc": "비파형 동검은 고조선 청동기 문화를 대표하는 무기로, 만주와 한반도 전역에 걸친 고조선의 세력 범위를 증명합니다.",
    "spriteAssetKey": "sprite_lute_dagger"
  },
  {
    "objectId": "S02_OBJ_03",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "거친무늬 거울(조문경)",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "거친 줄무늬의 청동 거울, 제사장이 하늘과 소통하던 제기",
    "hidingSpotLabel": "제사장 의식 탁자",
    "historicalDesc": "거친무늬 거울은 청동기시대 제사장이 가슴에 걸고 햇빛을 반사시켜 신성함을 드러내던 의식용 도구입니다.",
    "spriteAssetKey": "sprite_rough_mirror"
  },
  {
    "objectId": "S02_OBJ_04",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "미송리식 토기",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "팽이 모양의 밑이 납작한 토기, 고조선의 독특한 문화 양식",
    "hidingSpotLabel": "밀실 선반 뒤",
    "historicalDesc": "미송리식 토기는 손잡이가 달리고 목이 넓은 팽이형 토기로, 비파형 동검과 함께 고조선 영역의 지표 유물입니다.",
    "spriteAssetKey": "sprite_misongri_pottery"
  },
  {
    "objectId": "S02_OBJ_05",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "탁자식 고인돌 모형",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "거대한 덮개돌을 네 개의 받침돌 위에 올린 북방식 거석 무덤",
    "hidingSpotLabel": "참성단 기단 옆",
    "historicalDesc": "고인돌은 청동기시대 지배자의 무덤으로, 강화도 등지에 널리 분포하며 막강한 권력과 노동력 동원을 증명합니다.",
    "spriteAssetKey": "sprite_dolmen_model"
  },
  {
    "objectId": "S02_OBJ_06",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "팔조법 목간",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "생명과 재산, 노동력을 엄격히 보호하던 고조선의 기본 법률",
    "hidingSpotLabel": "밀실 서가 비밀 칸",
    "historicalDesc": "고조선의 8조법은 살인, 상해, 절도에 대한 엄격한 처벌 조항을 담아 사회 질서를 유지하던 고대 법률입니다.",
    "spriteAssetKey": "sprite_eight_laws"
  },
  {
    "objectId": "S02_OBJ_07",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "청동 팔주령",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "여덟 갈래 방울이 달린 청동 제기, 제정일치 사회의 증거",
    "hidingSpotLabel": "제단 아래 보물함",
    "historicalDesc": "팔주령은 여덟 개의 방울이 달린 제사장용 의식 도구로, 고조선의 제정일치 사회상을 상징합니다.",
    "spriteAssetKey": "sprite_eight_bells"
  },
  {
    "objectId": "S02_OBJ_08",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "반달돌칼",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "반달 모양 돌칼에 끈을 꿰어 벼 이삭을 잘라내던 수확 도구",
    "hidingSpotLabel": "밀실 바닥 돌판 아래",
    "historicalDesc": "반달돌칼은 청동기시대 벼농사가 본격화되면서 이삭을 하나하나 베는 데 사용한 핵심 농경 석기입니다.",
    "spriteAssetKey": "sprite_crescent_knife"
  },
  {
    "objectId": "S02_OBJ_09",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "FIGURE",
    "nameKo": "위만",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "철기 문화를 이끌고 들어와 준왕을 몰아내고 고조선의 왕이 된 인물",
    "hidingSpotLabel": "밀실 서쪽 벽감",
    "historicalDesc": "위만은 기원전 194년 준왕을 축출하고 집권하여 철기 문화를 본격 수용하고 중계무역으로 전성기를 이끌었습니다.",
    "spriteAssetKey": "sprite_wiman"
  },
  {
    "objectId": "S02_OBJ_10",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "FIGURE",
    "nameKo": "홍익인간 제천 신녀",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "널리 인간을 이롭게 하라 — 마니산 참성단에서 하늘에 제를 올린 제사장",
    "hidingSpotLabel": "참성단 최상단 제단",
    "historicalDesc": "고조선의 제천 행사는 추수 감사와 공동체 화합을 위해 하늘에 제사를 드리던 최고 국가 의식이었습니다.",
    "spriteAssetKey": "sprite_priestess"
  },
  {
    "objectId": "S02_TRAP_01",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_01_STONE",
    "category": "ARTIFACT",
    "nameKo": "신석기 빗살무늬 토기",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "밀실 토기 진열대",
    "historicalDesc": "빗살무늬 토기는 신석기시대 유물로, 고조선 청동기 유물이 아닙니다.",
    "spriteAssetKey": "sprite_comb_pottery"
  },
  {
    "objectId": "S02_TRAP_02",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "철제 환두대도",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "무기 진열대 끝",
    "historicalDesc": "환두대도는 삼국시대 지배층의 철제 칼입니다.",
    "spriteAssetKey": "sprite_hwandu"
  },
  {
    "objectId": "S02_TRAP_03",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "백제 금동대향로",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "제사 도구 함",
    "historicalDesc": "금동대향로는 삼국시대 백제의 대표적인 유물입니다.",
    "spriteAssetKey": "sprite_gold_burner"
  },
  {
    "objectId": "S02_TRAP_04",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "조선 훈민정음 해례본",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "서가 상단 칸",
    "historicalDesc": "훈민정음 해례본은 조선 세종 대에 간행되었습니다.",
    "spriteAssetKey": "sprite_hunminjeongeum"
  },
  {
    "objectId": "S02_TRAP_05",
    "stageId": "STAGE_02",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "자격루 부품",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "밀실 시계 장치 옆",
    "historicalDesc": "자격루는 조선시대 장영실이 제작한 자동 물시계입니다.",
    "spriteAssetKey": "sprite_jagyeongru"
  }
];

export const STAGE_02_QUIZZES: Quiz[] = [
  {
    "quizId": "S02_Q01",
    "objectId": "S02_OBJ_01",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "기원전 2333년 \"널리 인간을 이롭게 하라\"는 홍익인간 이념으로 고조선을 건국한 시조는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "단군왕검"
      },
      {
        "label": "B",
        "text": "동명성왕"
      },
      {
        "label": "C",
        "text": "온조"
      },
      {
        "label": "D",
        "text": "박혁거세"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "단군왕검은 환웅과 웅녀 사이에서 태어나 아사달에 도읍하고 고조선을 건국했습니다."
  },
  {
    "quizId": "S02_Q02",
    "objectId": "S02_OBJ_02",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "비파 악기 모양의 칼날을 지닌 청동 무기로, 고조선의 세력 범위를 보여주는 대표 유물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "세형 동검"
      },
      {
        "label": "B",
        "text": "비파형 동검"
      },
      {
        "label": "C",
        "text": "환두대도"
      },
      {
        "label": "D",
        "text": "철제 장창"
      }
    ],
    "correctAnswer": "B",
    "explanationText": "비파형 동검은 만주 랴오닝 지방부터 한반도 전역에 분포하여 고조선의 독자적 문화 영역을 입증합니다."
  },
  {
    "quizId": "S02_Q03",
    "objectId": "S02_OBJ_03",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "청동기시대 제사장이 가슴에 걸고 태양 빛을 반사시켜 권위를 나타내던 거친 줄무늬의 청동 거울은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "잔무늬 거울"
      },
      {
        "label": "B",
        "text": "거친무늬 거울(조문경)"
      },
      {
        "label": "C",
        "text": "방제경"
      },
      {
        "label": "D",
        "text": "수신경"
      }
    ],
    "correctAnswer": "B",
    "explanationText": "조문경(거친무늬 거울)은 고조선 전기의 대표적인 청동 제기로, 뒷면에 거친 선무늬가 새겨져 있습니다."
  },
  {
    "quizId": "S02_Q04",
    "objectId": "S02_OBJ_04",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "팽이 모양 바닥에 손잡이가 달린 형태로, 비파형 동검과 함께 고조선 문화권을 상징하는 토기는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "미송리식 토기"
      },
      {
        "label": "B",
        "text": "빗살무늬 토기"
      },
      {
        "label": "C",
        "text": "가야 토기"
      },
      {
        "label": "D",
        "text": "상감청자"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "미송리식 토기는 평북 의주 미송리 동굴에서 처음 발견된 고조선의 특징적인 청동기시대 토기입니다."
  },
  {
    "quizId": "S02_Q05",
    "objectId": "S02_OBJ_05",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "청동기시대 지배층의 거대한 거석 무덤으로, 탁자 모양을 한 북방식 고인돌이 집중된 유네스코 유적지는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "강화도"
      },
      {
        "label": "B",
        "text": "제주도"
      },
      {
        "label": "C",
        "text": "독도"
      },
      {
        "label": "D",
        "text": "울릉도"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "강화도와 고창, 화순의 고인돌 유적은 유네스코 세계문화유산으로 등재되어 있습니다."
  },
  {
    "quizId": "S02_Q06",
    "objectId": "S02_OBJ_06",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "사람을 죽인 자는 사형에 처하고 남을 다치게 한 자는 곡식으로 갚게 한 고조선의 기본 법률은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "경국대전"
      },
      {
        "label": "B",
        "text": "팔조법"
      },
      {
        "label": "C",
        "text": "대명률"
      },
      {
        "label": "D",
        "text": "율령"
      }
    ],
    "correctAnswer": "B",
    "explanationText": "고조선의 8조법은 사유 재산과 신분제, 노동력 보호를 중시한 고대 사회의 특징을 잘 보여줍니다."
  },
  {
    "quizId": "S02_Q07",
    "objectId": "S02_OBJ_07",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "여덟 개의 가지 끝에 방울이 달린 고조선시대 청동 의식구로 제정일치 사회를 상징하는 유물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "팔주령"
      },
      {
        "label": "B",
        "text": "쌍두령"
      },
      {
        "label": "C",
        "text": "간두령"
      },
      {
        "label": "D",
        "text": "풍탁"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "팔주령은 방울 소리를 통해 하늘의 신을 부르고 제사의 신성함을 고조시키던 의식용 악기입니다."
  },
  {
    "quizId": "S02_Q08",
    "objectId": "S02_OBJ_08",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "청동기시대 벼농사가 확산되면서 곡식의 이삭을 잘라 수확하기 위해 끈을 꿰어 쓰던 반달 모양 석기는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "반달돌칼"
      },
      {
        "label": "B",
        "text": "주먹도끼"
      },
      {
        "label": "C",
        "text": "긁개"
      },
      {
        "label": "D",
        "text": "갈판"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "반달돌칼은 청동기시대에 청동이 귀하여 농기구로는 여전히 단단한 돌을 갈아 사용했음을 증명합니다."
  },
  {
    "quizId": "S02_Q09",
    "objectId": "S02_OBJ_09",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "기원전 194년 중국 연나라에서 무리를 이끌고 망명하여 준왕을 몰아내고 고조선의 왕이 된 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "위만"
      },
      {
        "label": "B",
        "text": "기자"
      },
      {
        "label": "C",
        "text": "부루"
      },
      {
        "label": "D",
        "text": "주몽"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "위만은 철기 무기와 기술을 본격 수용하고 강력한 군사력을 바탕으로 고조선을 크게 번영시켰습니다."
  },
  {
    "quizId": "S02_Q10",
    "objectId": "S02_OBJ_10",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "강화도 마니산 참성단에서 매년 하늘에 감사를 올리던 제천 행사의 기본 이념은 무엇인가?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "홍익인간"
      },
      {
        "label": "B",
        "text": "견리사의"
      },
      {
        "label": "C",
        "text": "사농공상"
      },
      {
        "label": "D",
        "text": "정명사상"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "홍익인간은 널리 인간 세상을 이롭게 한다는 건국 이념이자 화합과 번영의 정신입니다."
  },
  {
    "quizId": "S02_Q11",
    "objectId": "S02_TRAP_01",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "뾰족한 바닥에 빗살 모양의 문양이 새겨진 토기는 어느 시대의 대표 유물인가?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "신석기시대"
      },
      {
        "label": "B",
        "text": "청동기시대"
      },
      {
        "label": "C",
        "text": "철기시대"
      },
      {
        "label": "D",
        "text": "조선시대"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "빗살무늬 토기는 신석기시대 유물입니다. 청동기 고조선 제단에 배치할 수 없습니다!"
  },
  {
    "quizId": "S02_Q12",
    "objectId": "S02_TRAP_02",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "삼국시대 장수들이 허리에 차던 둥근 고리 손잡이가 달린 긴 쇠칼의 명칭은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "환두대도"
      },
      {
        "label": "B",
        "text": "비파형 동검"
      },
      {
        "label": "C",
        "text": "청동검"
      },
      {
        "label": "D",
        "text": "단검"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "환두대도는 삼국시대 철제 무기입니다. 고조선 시대 유물이 아닙니다!"
  },
  {
    "quizId": "S02_Q13",
    "objectId": "S02_TRAP_03",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "부여 능산리 절터에서 발굴된 봉황과 용이 새겨진 걸작 향로는 어느 나라의 유물인가?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "백제"
      },
      {
        "label": "B",
        "text": "고조선"
      },
      {
        "label": "C",
        "text": "신라"
      },
      {
        "label": "D",
        "text": "고구려"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "금동대향로는 삼국시대 백제의 대표적인 예술품입니다!"
  },
  {
    "quizId": "S02_Q14",
    "objectId": "S02_TRAP_04",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "조선 세종 대에 훈민정음의 창제 원리와 문자 사용법을 설명해 간행한 책은?",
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
        "text": "팔조법 목간"
      },
      {
        "label": "D",
        "text": "삼국사기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "훈민정음 해례본은 조선 전기 유물로, 고조선과는 3천 년의 시차가 있습니다!"
  },
  {
    "quizId": "S02_Q15",
    "objectId": "S02_TRAP_05",
    "stageId": "STAGE_02",
    "timeLimitSeconds": 80,
    "questionText": "조선 세종 대 과학자 장영실이 쇠구슬의 낙하를 이용해 스스로 시간을 알리도록 만든 시계는?",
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
        "text": "혼천의"
      },
      {
        "label": "D",
        "text": "측우기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "자격루는 조선의 자동 물시계입니다. 고조선 유물이 아닙니다!"
  }
];

export const STAGE_02_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_02",
  "stageId": "STAGE_02",
  "materials": {
    "magnet": {
      "materialId": "S02_MAT_MAGNET",
      "name": "참성단 북방 자철석",
      "crypticHint": "참성단 제단 가장 낮은 기단석 중 나침반 바늘을 끌어당기는 검은 돌이 숨겨져 있다.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S02_MAT_CORD",
      "name": "삼베 제례용 끈",
      "crypticHint": "하늘에 올리는 희생 제물을 묶어두던 거친 삼베 줄이 제단 뒤편 기둥에 감겨 있다.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S02_MAT_ROD",
      "name": "청동 의식용 긴 창대",
      "crypticHint": "제사장의 권위를 상징하던 긴 청동 창대가 밀실 벽면 가장 높은 곳에 걸려 있다.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "자석 인양 청동봉",
  "narrowGapKeyDesc": "무너진 북방식 고인돌 덮개돌 하단 좁은 석실 틈에 떨어진 고조선의 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
