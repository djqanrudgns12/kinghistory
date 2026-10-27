import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_09_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S09_OBJ_01",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "FIGURE",
    "nameKo": "단군왕검",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "슬롯 1: 홍익인간 이념으로 한민족 최초의 국가 고조선을 건국한 시조",
    "hidingSpotLabel": "영웅의 전당 제1열 신단수",
    "historicalDesc": "기원전 2333년 고조선을 세우고 하늘의 뜻을 받들어 인간을 널리 이롭게 한 시조입니다.",
    "spriteAssetKey": "sprite_dangun"
  },
  {
    "objectId": "S09_OBJ_02",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "광개토대왕",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "슬롯 2: 영락 연호를 쓰며 만주벌판을 호령한 고구려의 대정복 군주",
    "hidingSpotLabel": "영웅의 전당 기마상 앞",
    "historicalDesc": "고구려 제19대 왕으로 사방으로 영토를 개척하여 동아시아 최강국을 이룩했습니다.",
    "spriteAssetKey": "sprite_gwanggaeto"
  },
  {
    "objectId": "S09_OBJ_03",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "근초고왕",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "슬롯 3: 4세기 해상 무역을 장악하고 왜에 칠지도를 보낸 백제 전성기의 왕",
    "hidingSpotLabel": "영웅의 전당 해상 교역도 앞",
    "historicalDesc": "백제의 전성기를 이끌며 고구려 평양성을 공략하고 동아시아 해상 네트워크를 구축했습니다.",
    "spriteAssetKey": "sprite_geunchogo"
  },
  {
    "objectId": "S09_OBJ_04",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "김유신",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "슬롯 4: 가야 왕족 출신으로 황산벌을 돌파하고 신라 삼국통일을 완수한 명장",
    "hidingSpotLabel": "영웅의 전당 화랑 깃발대",
    "historicalDesc": "화랑도 정신과 뛰어난 군사적 지략으로 삼국통일의 주역이 된 신라의 최고 명장입니다.",
    "spriteAssetKey": "sprite_kimyushin"
  },
  {
    "objectId": "S09_OBJ_05",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_05_GORYEO",
    "category": "FIGURE",
    "nameKo": "태조 왕건",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "슬롯 5: 918년 고려를 건국하고 후삼국을 통일해 민족의 재통합을 이룬 군주",
    "hidingSpotLabel": "영웅의 전당 중앙 대보좌",
    "historicalDesc": "포용과 화합의 정책으로 호족들을 연합하고 발해 유민까지 수용하여 고려를 개창했습니다.",
    "spriteAssetKey": "sprite_wanggeon_taejo"
  },
  {
    "objectId": "S09_OBJ_06",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_06_JOSEON",
    "category": "FIGURE",
    "nameKo": "세종대왕",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "슬롯 6: 훈민정음을 창제하고 찬란한 과학 문화를 꽃피운 조선의 위대한 성군",
    "hidingSpotLabel": "영웅의 전당 집현전 서탁",
    "historicalDesc": "백성을 사랑하는 마음으로 한글을 짓고 천문, 농업, 의학, 음악의 황금기를 열었습니다.",
    "spriteAssetKey": "sprite_sejong"
  },
  {
    "objectId": "S09_OBJ_07",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_06_JOSEON",
    "category": "FIGURE",
    "nameKo": "충무공 이순신",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "슬롯 7: 23전 23승 무패의 신화로 나라를 누란의 위기에서 구한 구국의 성웅",
    "hidingSpotLabel": "영웅의 전당 수군 군기대",
    "historicalDesc": "학익진과 거북선, 탁월한 전략으로 임진왜란 7년 동안 바다를 철통같이 지켜냈습니다.",
    "spriteAssetKey": "sprite_yisunsin"
  },
  {
    "objectId": "S09_OBJ_08",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_06_JOSEON",
    "category": "FIGURE",
    "nameKo": "정조대왕",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "슬롯 8: 규장각을 설치하고 수원 화성을 축조하며 탕평책을 편 조선 후기 문예부흥 군주",
    "hidingSpotLabel": "영웅의 전당 규장각 서가",
    "historicalDesc": "초계문신제를 통해 인재를 양성하고 실학을 장려하며 개혁과 문예부흥을 이끌었습니다.",
    "spriteAssetKey": "sprite_jeongjo"
  },
  {
    "objectId": "S09_OBJ_09",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "FIGURE",
    "nameKo": "백범 김구",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "슬롯 9: 대한민국 임시정부의 문지기를 자처하며 조국의 완전한 자주독립을 외친 주석",
    "hidingSpotLabel": "영웅의 전당 임정 집무대",
    "historicalDesc": "한인애국단과 한국광복군을 이끌며 27년간 임시정부를 사수하고 완전한 자주독립을 위해 헌신했습니다.",
    "spriteAssetKey": "sprite_kimgu"
  },
  {
    "objectId": "S09_OBJ_10",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "FIGURE",
    "nameKo": "안중근 의사",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "슬롯 10: 1909년 하얼빈에서 이토 히로부미를 저격하고 동양평화론을 주창한 의사",
    "hidingSpotLabel": "영웅의 전당 단지동맹 비석",
    "historicalDesc": "대한의군 참모중장으로서 침략의 원흉을 처단하고 뤼순 감옥에서 당당히 순국했습니다.",
    "spriteAssetKey": "sprite_ahnjoonggeun_trap"
  },
  {
    "objectId": "S09_TRAP_01",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "FIGURE",
    "nameKo": "이완용 (매국노)",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "어둠의 구석 틈새",
    "historicalDesc": "을사늑약과 한일병합조약에 서명하여 조국을 팔아넘긴 대표적인 친일 반민족 행위자입니다. 위인의 전당에 봉안할 수 없습니다!",
    "spriteAssetKey": "sprite_traitor"
  },
  {
    "objectId": "S09_TRAP_02",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "FIGURE",
    "nameKo": "궁예 (말년의 폭군)",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "부서진 석등 뒤",
    "historicalDesc": "스스로 미륵이라 사칭하며 관심법으로 무고한 신하와 처자를 살해한 인물입니다.",
    "spriteAssetKey": "sprite_gungye"
  },
  {
    "objectId": "S09_TRAP_03",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "FIGURE",
    "nameKo": "위만 (왕위 찬탈자)",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "칼집 거치대 뒤",
    "historicalDesc": "자신을 품어준 고조선 준왕을 배신하고 왕위를 빼앗은 인물입니다.",
    "spriteAssetKey": "sprite_wiman"
  },
  {
    "objectId": "S09_TRAP_04",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_06_JOSEON",
    "category": "FIGURE",
    "nameKo": "원균 (칠천량 패전)",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "가라앉은 닻 모형",
    "historicalDesc": "칠천량 해전에서 조선 수군의 함대를 전멸 직전에 이르게 한 패장입니다.",
    "spriteAssetKey": "sprite_wonkyun"
  },
  {
    "objectId": "S09_TRAP_05",
    "stageId": "STAGE_09",
    "actualEraId": "ERA_05_GORYEO",
    "category": "FIGURE",
    "nameKo": "신돈 (실각한 승려)",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "향로 바닥",
    "historicalDesc": "개혁을 시도했으나 권력에 집착하다 실각한 인물입니다.",
    "spriteAssetKey": "sprite_shindon"
  }
];

export const STAGE_09_QUIZZES: Quiz[] = [
  {
    "quizId": "S09_Q01",
    "objectId": "S09_OBJ_01",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "기원전 2333년 아사달에 도읍하여 최초의 국가 고조선을 개창한 건국 시조는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "단군왕검"
      },
      {
        "label": "B",
        "text": "주몽"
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
    "explanationText": "단군왕검은 홍익인간 이념으로 민족사의 첫 장을 연 국조입니다."
  },
  {
    "quizId": "S09_Q02",
    "objectId": "S09_OBJ_02",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "영락이라는 연호를 사용하고 요동과 한강 이북을 복속하며 고구려의 전성기를 연 정복 군주는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "광개토대왕"
      },
      {
        "label": "B",
        "text": "장수왕"
      },
      {
        "label": "C",
        "text": "태조대왕"
      },
      {
        "label": "D",
        "text": "미천왕"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "광개토대왕은 39세의 나이로 승하할 때까지 수많은 정복 전쟁을 승리로 이끌었습니다."
  },
  {
    "quizId": "S09_Q03",
    "objectId": "S09_OBJ_03",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "4세기 백제의 영토를 최대로 넓히고 일본 왜에 칠지도를 하사한 백제의 전성기 국왕은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "근초고왕"
      },
      {
        "label": "B",
        "text": "무령왕"
      },
      {
        "label": "C",
        "text": "성왕"
      },
      {
        "label": "D",
        "text": "개로왕"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "근초고왕은 해상 강국 백제의 위상을 동아시아 전역에 떨쳤습니다."
  },
  {
    "quizId": "S09_Q04",
    "objectId": "S09_OBJ_04",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "가야 왕족의 후예로 신라의 화랑도를 이끌고 삼국통일의 최고 공훈을 세운 명장은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "김유신"
      },
      {
        "label": "B",
        "text": "김춘추"
      },
      {
        "label": "C",
        "text": "관창"
      },
      {
        "label": "D",
        "text": "을지문덕"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "김유신은 뛰어난 용인술과 전술로 백제와 고구려를 병합하고 당나라 군대를 격퇴했습니다."
  },
  {
    "quizId": "S09_Q05",
    "objectId": "S09_OBJ_05",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "후삼국의 분열을 수습하고 918년 고려를 세워 민족의 재통일을 달성한 인물은?",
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
        "text": "이성계"
      },
      {
        "label": "D",
        "text": "최치원"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "태조 왕건은 북진 정책과 훈요10조를 남기며 고려 500년의 기틀을 마련했습니다."
  },
  {
    "quizId": "S09_Q06",
    "objectId": "S09_OBJ_06",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "백성을 가르치는 바른 소리 훈민정음을 창제하여 민족 문화의 자주성을 확립한 조선의 국왕은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "세종대왕"
      },
      {
        "label": "B",
        "text": "정조"
      },
      {
        "label": "C",
        "text": "태종"
      },
      {
        "label": "D",
        "text": "영조"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "세종대왕은 집현전 학사들과 과학, 문화, 국방 전 분야에서 최고의 업적을 남겼습니다."
  },
  {
    "quizId": "S09_Q07",
    "objectId": "S09_OBJ_07",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "임진왜란에서 23전 23승의 불패 신화로 나라를 구하고 노량해전에서 순국한 명장은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "이순신"
      },
      {
        "label": "B",
        "text": "권율"
      },
      {
        "label": "C",
        "text": "곽재우"
      },
      {
        "label": "D",
        "text": "원균"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "이순신 장군은 세계 해전사에 길이 남을 학익진 전법과 거북선으로 바다를 지켰습니다."
  },
  {
    "quizId": "S09_Q08",
    "objectId": "S09_OBJ_08",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "규장각을 통해 젊은 인재를 육성하고 수원 화성을 세우며 탕평책을 실현한 조선 후기의 개혁 군주는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "정조"
      },
      {
        "label": "B",
        "text": "영조"
      },
      {
        "label": "C",
        "text": "숙종"
      },
      {
        "label": "D",
        "text": "순조"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "정조대왕은 친위부대 장용영을 창설하고 실학자들을 등용해 조선 후기 르네상스를 열었습니다."
  },
  {
    "quizId": "S09_Q09",
    "objectId": "S09_OBJ_09",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "대한민국 임시정부의 주석으로서 한인애국단과 한국광복군을 이끈 독립운동의 거목은?",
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
        "text": "신채호"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "백범 김구는 민족의 완전한 자주독립과 높은 문화국가를 건설하는 데 평생을 바쳤습니다."
  },
  {
    "quizId": "S09_Q10",
    "objectId": "S09_OBJ_10",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "1909년 10월 26일 하얼빈역에서 침략자 이토 히로부미를 척살하고 동양평화론을 집필한 독립투사는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "안중근"
      },
      {
        "label": "B",
        "text": "윤봉길"
      },
      {
        "label": "C",
        "text": "이봉창"
      },
      {
        "label": "D",
        "text": "나석주"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "안중근 의사는 당당한 재판 진술과 고결한 희생으로 세계인에게 한국인의 독립 의지를 각인시켰습니다."
  },
  {
    "quizId": "S09_Q11",
    "objectId": "S09_TRAP_01",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "을사늑약과 한일강제병합에 앞장서 서명한 민족 반역 매국노의 이름은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "이완용"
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
        "text": "서재필"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "이완용은 사리사욕을 위해 나라를 팔아넘긴 반민족 행위자입니다. 제단에 봉안할 수 없습니다!"
  },
  {
    "quizId": "S09_Q12",
    "objectId": "S09_TRAP_02",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "태봉국을 세웠으나 말년에 관심법으로 폭정을 일삼다 축출된 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "궁예"
      },
      {
        "label": "B",
        "text": "왕건"
      },
      {
        "label": "C",
        "text": "신숭겸"
      },
      {
        "label": "D",
        "text": "견훤"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "궁예는 폭군으로 전락한 인물로 위인의 제단에 맞지 않습니다!"
  },
  {
    "quizId": "S09_Q13",
    "objectId": "S09_TRAP_03",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "고조선 준왕의 신임을 배신하고 군사를 돌려 왕위를 찬탈한 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "위만"
      },
      {
        "label": "B",
        "text": "단군왕검"
      },
      {
        "label": "C",
        "text": "근초고왕"
      },
      {
        "label": "D",
        "text": "광개토대왕"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "위만은 찬탈자로 10대 정답 위인에 포함되지 않습니다!"
  },
  {
    "quizId": "S09_Q14",
    "objectId": "S09_TRAP_04",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "임진왜란 칠천량 해전에서 아군 함대를 거의 전멸시킨 패전 장수는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "원균"
      },
      {
        "label": "B",
        "text": "이순신"
      },
      {
        "label": "C",
        "text": "권율"
      },
      {
        "label": "D",
        "text": "김유신"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "원균은 오답 함정 인물입니다!"
  },
  {
    "quizId": "S09_Q15",
    "objectId": "S09_TRAP_05",
    "stageId": "STAGE_09",
    "timeLimitSeconds": 80,
    "questionText": "고려 공민왕 대에 개혁을 시도했으나 전횡을 부리다 처형된 승려는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "신돈"
      },
      {
        "label": "B",
        "text": "일연"
      },
      {
        "label": "C",
        "text": "의천"
      },
      {
        "label": "D",
        "text": "도선"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "신돈은 오답 함정 인물입니다!"
  }
];

export const STAGE_09_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_09",
  "stageId": "STAGE_09",
  "materials": {
    "magnet": {
      "materialId": "S09_MAT_MAGNET",
      "name": "영웅의 자성 보주",
      "crypticHint": "열 명의 위인이 뿜어내는 기운이 모여드는 중앙 천장 샹들리에 위에 검은 보주가 빛나고 있다.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S09_MAT_CORD",
      "name": "황실 금빛 비단줄",
      "crypticHint": "황실 수장고의 어좌 난간을 장식하던 굵고 단단한 황금 비단 매듭줄을 회수하라.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S09_MAT_ROD",
      "name": "오동나무 어전 지휘봉",
      "crypticHint": "국왕이 군대를 통솔할 때 쥐던 매끄럽고 단단한 오동나무 지휘봉을 찾아라.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "황실 마스터 인양봉",
  "narrowGapKeyDesc": "영웅의 전당 지하 봉인실 깊은 수로 바닥 철창 틈에 안치된 마스터 1관문의 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
