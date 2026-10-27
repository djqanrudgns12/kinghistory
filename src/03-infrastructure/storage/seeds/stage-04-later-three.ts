import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_04_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S04_OBJ_01",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "FIGURE",
    "nameKo": "견훤",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "완산주에 도읍하여 백제의 부흥을 외치며 후백제를 건국한 군웅",
    "hidingSpotLabel": "완산주 왕좌 뒤",
    "historicalDesc": "견훤(867~936)은 서남해안 방비 군인 출신으로 신라 말 혼란기 전라도 지역을 장악하고 892년 후백제를 세웠습니다.",
    "spriteAssetKey": "sprite_gyeonhwon"
  },
  {
    "objectId": "S04_OBJ_02",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "FIGURE",
    "nameKo": "궁예",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "철원에 도읍하고 미륵불을 자처하며 관심법으로 통치한 태봉국의 왕",
    "hidingSpotLabel": "태봉국 정전 옥좌",
    "historicalDesc": "궁예는 신라 왕족 출신으로 후고구려(태봉)를 세워 중부 지역을 호령했으나 공포 정치로 민심을 잃고 축출되었습니다.",
    "spriteAssetKey": "sprite_gungye"
  },
  {
    "objectId": "S04_OBJ_03",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "FIGURE",
    "nameKo": "왕건(고려 태조)",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "송악 호족 출신으로 민심과 호족을 포용해 고려를 세우고 후삼국을 통일한 군주",
    "hidingSpotLabel": "작전 지휘소 중앙",
    "historicalDesc": "왕건(877~943)은 918년 고려를 건국하고 신라의 자진 귀순과 후백제 정벌을 통해 936년 후삼국 통일을 달성했습니다.",
    "spriteAssetKey": "sprite_wanggeon_taejo"
  },
  {
    "objectId": "S04_OBJ_04",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "FIGURE",
    "nameKo": "신숭겸",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "공산 전투에서 왕건 대신 왕의 갑옷을 입고 장렬히 전사한 개국공신",
    "hidingSpotLabel": "갑주 보관함",
    "historicalDesc": "신숭겸은 927년 대구 팔공산(공산) 전투에서 견훤군에게 포위된 왕건을 구하기 위해 왕의 마차를 타고 적을 유인하다 전사했습니다.",
    "spriteAssetKey": "sprite_shinsunggyeom"
  },
  {
    "objectId": "S04_OBJ_05",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "FIGURE",
    "nameKo": "최치원",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "당나라 빈공과에 장원급제하고 귀국해 진성여왕에게 시무 10조를 올린 대학자",
    "hidingSpotLabel": "서재 서가",
    "historicalDesc": "최치원(857~?)은 6두품 출신 지식인으로 골품제의 한계를 극복하려 개혁안을 제시했으나 좌절되자 전국을 유랑했습니다.",
    "spriteAssetKey": "sprite_choechiwon"
  },
  {
    "objectId": "S04_OBJ_06",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "FIGURE",
    "nameKo": "도선국사",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "풍수지리설과 비보사탑설을 체계화하여 왕건의 건국과 훈요10조에 영향을 준 고승",
    "hidingSpotLabel": "지형도 앞",
    "historicalDesc": "도선은 산수 지세의 길흉을 살펴 수도와 사찰의 입지를 결정하는 풍수지리설을 한반도에 널리 정착시켰습니다.",
    "spriteAssetKey": "sprite_doseon"
  },
  {
    "objectId": "S04_OBJ_07",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "ARTIFACT",
    "nameKo": "후백제 완산주 성벽 전돌",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "견훤이 왕도로 삼은 전주 동고산성에서 발굴된 기와와 전돌",
    "hidingSpotLabel": "성벽 모형 옆",
    "historicalDesc": "전주 동고산성에서 발견된 \"포전(布箭)\" 명문 기와와 전돌은 후백제 왕궁의 위용과 축성 기술을 증명합니다.",
    "spriteAssetKey": "sprite_brick_wall"
  },
  {
    "objectId": "S04_OBJ_08",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "ARTIFACT",
    "nameKo": "철원 궁예도성 석등",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "비무장지대 풍천원 궁예도성 옛터에 홀로 남은 태봉국의 석등",
    "hidingSpotLabel": "정전 입구",
    "historicalDesc": "철원 궁예도성 석등은 궁예가 905년 도읍을 옮겨 건설한 태봉국의 광대한 왕경 규모를 증언하는 유물입니다.",
    "spriteAssetKey": "sprite_stone_lantern"
  },
  {
    "objectId": "S04_OBJ_09",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "ARTIFACT",
    "nameKo": "나주 포위전 전함 노",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "왕건이 서남해 물길을 장악해 견훤의 배후를 찌르던 수군 전선의 노",
    "hidingSpotLabel": "지휘소 벽면",
    "historicalDesc": "왕건은 해상 세력 출신의 이점을 살려 수군으로 영산강 유역 나주를 기습 점령함으로써 후백제를 포위했습니다.",
    "spriteAssetKey": "sprite_warship_oar"
  },
  {
    "objectId": "S04_OBJ_10",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "ARTIFACT",
    "nameKo": "공산 전투 피 묻은 투구",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "팔공산에서 견훤군과의 격전 중 흘린 호족 장수들의 피와 한",
    "hidingSpotLabel": "무기고",
    "historicalDesc": "공산 전투는 신라 경애왕을 살해한 견훤과 이를 구원하러 온 왕건 사이의 대회전으로, 고려군이 궤멸 직전까지 몰렸던 사건입니다.",
    "spriteAssetKey": "sprite_gongsan_armor"
  },
  {
    "objectId": "S04_TRAP_01",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_06_JOSEON",
    "category": "FIGURE",
    "nameKo": "이성계(조선 태조)",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "인물상 틈",
    "historicalDesc": "이성계는 위화도 회군으로 조선을 건국한 인물입니다.",
    "spriteAssetKey": "sprite_leeseonggye_trap"
  },
  {
    "objectId": "S04_TRAP_02",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_06_JOSEON",
    "category": "FIGURE",
    "nameKo": "이순신 장군",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "전함 모형 옆",
    "historicalDesc": "이순신은 조선 임진왜란의 삼도수군통제사입니다.",
    "spriteAssetKey": "sprite_yisunsin_trap"
  },
  {
    "objectId": "S04_TRAP_03",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "FIGURE",
    "nameKo": "단군왕검",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "제단 옆",
    "historicalDesc": "단군왕검은 고조선의 시조입니다.",
    "spriteAssetKey": "sprite_dangun_trap"
  },
  {
    "objectId": "S04_TRAP_04",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "백제 금동대향로",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "제기 보관함",
    "historicalDesc": "금동대향로는 삼국시대 백제의 국보입니다.",
    "spriteAssetKey": "sprite_gold_burner_trap"
  },
  {
    "objectId": "S04_TRAP_05",
    "stageId": "STAGE_04",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "FIGURE",
    "nameKo": "안중근 의사",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "벽면 초상",
    "historicalDesc": "안중근은 일제강점기 독립투사입니다.",
    "spriteAssetKey": "sprite_ahn_trap2"
  }
];

export const STAGE_04_QUIZZES: Quiz[] = [
  {
    "quizId": "S04_Q01",
    "objectId": "S04_OBJ_01",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "신라 말기 완산주(전주)에 도읍하여 백제 의자왕의 원수를 갚겠다고 선포하며 후백제를 세운 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "궁예"
      },
      {
        "label": "B",
        "text": "견훤"
      },
      {
        "label": "C",
        "text": "왕건"
      },
      {
        "label": "D",
        "text": "양길"
      }
    ],
    "correctAnswer": "B",
    "explanationText": "견훤은 892년 무진주를 점령하고 900년 완산주에서 후백제를 건국했습니다."
  },
  {
    "quizId": "S04_Q02",
    "objectId": "S04_OBJ_02",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "철원에 도읍을 정하고 국호를 마진, 태봉으로 바꾸며 스스로 미륵불이라 칭했던 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "궁예"
      },
      {
        "label": "B",
        "text": "견훤"
      },
      {
        "label": "C",
        "text": "기훤"
      },
      {
        "label": "D",
        "text": "김유신"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "궁예는 신라 왕실에 원한을 품고 후고구려를 세웠으나 말년에 폭정을 휘두르다 부하들에게 쫓겨났습니다."
  },
  {
    "quizId": "S04_Q03",
    "objectId": "S04_OBJ_03",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "918년 궁예를 축출하고 철원에서 왕위에 올라 국호를 고려, 연호를 천수라 선포한 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "왕건"
      },
      {
        "label": "B",
        "text": "견훤"
      },
      {
        "label": "C",
        "text": "신숭겸"
      },
      {
        "label": "D",
        "text": "배현경"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "태조 왕건은 도읍을 고향인 송악(개경)으로 옮기고 불교 숭상과 북진 정책을 추진했습니다."
  },
  {
    "quizId": "S04_Q04",
    "objectId": "S04_OBJ_04",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "927년 공산 전투에서 후백제군에 포위된 태조 왕건을 살리기 위해 어차를 타고 대신 죽은 충신은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "신숭겸"
      },
      {
        "label": "B",
        "text": "유금필"
      },
      {
        "label": "C",
        "text": "박술희"
      },
      {
        "label": "D",
        "text": "최응"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "신숭겸은 평산 신씨의 시조로 대구 팔공산 파군재 등지에 그의 충절을 기리는 유적이 남아 있습니다."
  },
  {
    "quizId": "S04_Q05",
    "objectId": "S04_OBJ_05",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "당나라에서 토황소격문으로 문명을 떨치고 귀국하여 진성여왕에게 개혁안 시무 10조를 올린 6두품 학자는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "최치원"
      },
      {
        "label": "B",
        "text": "설총"
      },
      {
        "label": "C",
        "text": "원효"
      },
      {
        "label": "D",
        "text": "강수"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "최치원은 신라 골품제의 엄격한 신분 장벽 때문에 관직에서 물러나 가야산 해인사에 은둔했습니다."
  },
  {
    "quizId": "S04_Q06",
    "objectId": "S04_OBJ_06",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "산수의 형세와 지기를 살펴 쇠약한 곳에 탑을 세워 기운을 보충한다는 비보사탑설을 창시한 승려는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "도선국사"
      },
      {
        "label": "B",
        "text": "의상대사"
      },
      {
        "label": "C",
        "text": "자장율사"
      },
      {
        "label": "D",
        "text": "원측"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "도선의 풍수지리설은 개경 길지설과 연결되어 왕건의 고려 건국에 사상적 정당성을 부여했습니다."
  },
  {
    "quizId": "S04_Q07",
    "objectId": "S04_OBJ_07",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "견훤이 36년간 후백제의 왕도로 삼아 왕궁을 짓고 통치 거점으로 삼았던 호남의 중심 도시는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "완산주(전주)"
      },
      {
        "label": "B",
        "text": "나주"
      },
      {
        "label": "C",
        "text": "광주"
      },
      {
        "label": "D",
        "text": "순천"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "완산주는 견훤이 후백제를 다스리던 수도로 지금의 전북 전주시입니다."
  },
  {
    "quizId": "S04_Q08",
    "objectId": "S04_OBJ_08",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "궁예가 넓은 평야와 지리적 요충지를 고려해 대규모 외성과 내성을 쌓았던 태봉국의 도읍지는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "철원"
      },
      {
        "label": "B",
        "text": "송악"
      },
      {
        "label": "C",
        "text": "평양"
      },
      {
        "label": "D",
        "text": "원주"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "철원 궁예도성은 현재 비무장지대(DMZ) 안에 위치하여 남북 공동 조사가 모색되고 있습니다."
  },
  {
    "quizId": "S04_Q09",
    "objectId": "S04_OBJ_09",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "왕건이 궁예 휘하의 장수 시절 바닷길을 통해 점령하여 후백제의 후방을 위협한 영산강 유역 거점은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "나주"
      },
      {
        "label": "B",
        "text": "목포"
      },
      {
        "label": "C",
        "text": "여수"
      },
      {
        "label": "D",
        "text": "군산"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "왕건은 나주의 호족 오다련과 결탁하고 훗날 2대 혜종을 낳는 장화왕후를 아내로 맞이했습니다."
  },
  {
    "quizId": "S04_Q10",
    "objectId": "S04_OBJ_04",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "927년 대구 팔공산에서 견훤의 기습으로 왕건이 대패하고 신숭겸과 김락이 전사한 전투는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "공산 전투"
      },
      {
        "label": "B",
        "text": "고창 전투"
      },
      {
        "label": "C",
        "text": "일리천 전투"
      },
      {
        "label": "D",
        "text": "황산벌 전투"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "공산 전투는 왕건 일생일대의 최대 위기였으나 이후 930년 고창(안동) 전투에서 승리하며 전세를 역전시켰습니다."
  },
  {
    "quizId": "S04_Q11",
    "objectId": "S04_TRAP_01",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "1392년 위화도 회군을 거쳐 조선 왕조를 개창한 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "이성계"
      },
      {
        "label": "B",
        "text": "왕건"
      },
      {
        "label": "C",
        "text": "견훤"
      },
      {
        "label": "D",
        "text": "궁예"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "이성계는 조선의 태조입니다. 후삼국시대 인물이 아닙니다!"
  },
  {
    "quizId": "S04_Q12",
    "objectId": "S04_TRAP_02",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "한산도 대첩에서 학익진 전법으로 왜선 50여 척을 격침시킨 조선의 성웅은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "이순신"
      },
      {
        "label": "B",
        "text": "을지문덕"
      },
      {
        "label": "C",
        "text": "강감찬"
      },
      {
        "label": "D",
        "text": "신숭겸"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "이순신 장군은 조선시대 인물입니다!"
  },
  {
    "quizId": "S04_Q13",
    "objectId": "S04_TRAP_03",
    "stageId": "STAGE_04",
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
        "text": "왕건"
      },
      {
        "label": "C",
        "text": "견훤"
      },
      {
        "label": "D",
        "text": "동명왕"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "단군왕검은 고조선 시대 인물입니다!"
  },
  {
    "quizId": "S04_Q14",
    "objectId": "S04_TRAP_04",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "용과 봉황, 연꽃이 어우러져 도교와 불교가 결합된 백제의 최고 국보 향로는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "백제 금동대향로"
      },
      {
        "label": "B",
        "text": "궁예도성 석등"
      },
      {
        "label": "C",
        "text": "팔주령"
      },
      {
        "label": "D",
        "text": "조선백자"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "금동대향로는 삼국시대 백제 유물입니다. 후삼국시대 유물이 아닙니다!"
  },
  {
    "quizId": "S04_Q15",
    "objectId": "S04_TRAP_05",
    "stageId": "STAGE_04",
    "timeLimitSeconds": 80,
    "questionText": "1909년 하얼빈 역에서 침략 원흉 이토 히로부미를 사살한 독립투사는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "안중근"
      },
      {
        "label": "B",
        "text": "김유신"
      },
      {
        "label": "C",
        "text": "최치원"
      },
      {
        "label": "D",
        "text": "신숭겸"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "안중근 의사는 일제강점기 인물입니다!"
  }
];

export const STAGE_04_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_04",
  "stageId": "STAGE_04",
  "materials": {
    "magnet": {
      "materialId": "S04_MAT_MAGNET",
      "name": "지남철 나침반 원석",
      "crypticHint": "작전 지도 위에 놓인 나침반 바늘이 가리키는 서랍 속 검은 자철석을 찾아라.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S04_MAT_CORD",
      "name": "군막 고정용 마끈",
      "crypticHint": "지휘소 천막 모서리를 팽팽하게 당겨주던 튼튼한 군용 마끈을 풀어내라.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S04_MAT_ROD",
      "name": "군령 깃발용 긴 깃대",
      "crypticHint": "지휘소 깃발 거치대에 꽂힌 칠흑빛 긴 목제 깃대를 회수하라.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "자석 인양 깃대",
  "narrowGapKeyDesc": "작전 지도 탁자 아래 이중 철제 격자 창살 안쪽에 떨어진 후삼국시대의 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
