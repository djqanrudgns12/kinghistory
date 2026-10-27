import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_03_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S03_OBJ_01",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "광개토대왕",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "사방을 정복하여 북방 대제국을 건설한 고구려의 정복 군주",
    "hidingSpotLabel": "장군총 현실 벽화 뒤",
    "historicalDesc": "광개토대왕(374~413)은 영락이라는 독자적 연호를 사용하며 만주와 한반도를 아우르는 대제국을 건설했습니다.",
    "spriteAssetKey": "sprite_gwanggaeto"
  },
  {
    "objectId": "S03_OBJ_02",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "을지문덕",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "살수에서 수나라 30만 별동대를 수공과 지략으로 대파한 명장",
    "hidingSpotLabel": "고구려 벽화 전투 장면 옆",
    "historicalDesc": "을지문덕은 612년 살수대첩에서 우중문에게 시를 보내 적장의 판단을 흐린 뒤 살수를 건너는 수나라 군대를 섬멸했습니다.",
    "spriteAssetKey": "sprite_eulji"
  },
  {
    "objectId": "S03_OBJ_03",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "근초고왕",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "마한을 정복하고 해상 무역을 장악해 백제의 전성기를 연 왕",
    "hidingSpotLabel": "무령왕릉 아치실 입구",
    "historicalDesc": "근초고왕은 4세기 백제의 최전성기를 이끌며 고구려 평양성을 공격하고 일본 왜에 칠지도를 하사했습니다.",
    "spriteAssetKey": "sprite_geunchogo"
  },
  {
    "objectId": "S03_OBJ_04",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "김유신",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "가야 왕족 출신으로 신라 삼국통일의 주역이 된 화랑 출신 명장",
    "hidingSpotLabel": "천마총 금관실 입구",
    "historicalDesc": "김유신(595~673)은 화랑도 출신으로 김춘추와 동맹을 맺고 황산벌 전투를 거쳐 백제와 고구려를 병합했습니다.",
    "spriteAssetKey": "sprite_kimyushin"
  },
  {
    "objectId": "S03_OBJ_05",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "선덕여왕",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "첨성대와 황룡사 9층 목탑을 세워 불국토를 꿈꾼 신라 최초의 여왕",
    "hidingSpotLabel": "첨성대 모형 옆",
    "historicalDesc": "선덕여왕은 김춘추, 김유신을 등용하여 삼국통일의 기틀을 닦고 천문 관측 시설인 첨성대를 세웠습니다.",
    "spriteAssetKey": "sprite_seondeok"
  },
  {
    "objectId": "S03_OBJ_06",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "FIGURE",
    "nameKo": "김수로왕",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "구지봉의 황금알에서 태어나 철의 왕국 금관가야를 세운 시조",
    "hidingSpotLabel": "가야 철기 공방 안",
    "historicalDesc": "김수로왕은 서기 42년 6가야 연맹의 맹주인 금관가야를 세우고 인도 아유타국 공주 허황옥을 왕비로 맞이했습니다.",
    "spriteAssetKey": "sprite_kimsuro"
  },
  {
    "objectId": "S03_OBJ_07",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "백제 금동대향로",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "용의 받침 위에 연꽃과 신선들의 세계, 꼭대기 봉황이 어우러진 걸작",
    "hidingSpotLabel": "무령왕릉 부장품 사이",
    "historicalDesc": "부여 능산리 절터에서 발굴된 국보 백제 금동대향로는 도교와 불교 사상이 융합된 백제 최고의 금속공예품입니다.",
    "spriteAssetKey": "sprite_gold_burner_baekje"
  },
  {
    "objectId": "S03_OBJ_08",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "신라 천마총 금관",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "나뭇가지(出자형)와 사슴뿔 모양 장식, 곡옥이 주렁주렁 달린 황금관",
    "hidingSpotLabel": "천마총 금관실 중앙",
    "historicalDesc": "천마총 금관은 순금판을 오려 만든 신라 특유의 황금관으로 지배자의 신성성과 최고 권위를 상징합니다.",
    "spriteAssetKey": "sprite_gold_crown"
  },
  {
    "objectId": "S03_OBJ_09",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "가야 판갑옷과 투구",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "철판을 이어 붙여 단단하게 몸을 보호하던 철의 왕국의 무장구",
    "hidingSpotLabel": "가야 철기 공방 무구 진열",
    "historicalDesc": "가야는 낙동강 하류의 풍부한 철광석을 바탕으로 정교한 철제 판갑옷과 말갑옷을 생산해 주변국에 수출했습니다.",
    "spriteAssetKey": "sprite_gaya_armor"
  },
  {
    "objectId": "S03_OBJ_10",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "백제 칠지도",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "일곱 갈래 가지를 가진 칼날에 금상감 글씨가 새겨진 외교 보검",
    "hidingSpotLabel": "무령왕릉 외교 문서함",
    "historicalDesc": "칠지도는 백제 근초고왕 대에 왜왕에게 하사한 철제 보검으로, 일본 이소노카미 신궁에 전해집니다.",
    "spriteAssetKey": "sprite_seven_branched"
  },
  {
    "objectId": "S03_TRAP_01",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_04_LATER_THREE",
    "category": "FIGURE",
    "nameKo": "왕건",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "벽화 옆 인물상",
    "historicalDesc": "왕건은 후삼국을 통일한 고려의 태조입니다.",
    "spriteAssetKey": "sprite_wanggeon"
  },
  {
    "objectId": "S03_TRAP_02",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "고려 비색 상감청자",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "토기 진열대",
    "historicalDesc": "상감청자는 고려 중기의 문화재입니다.",
    "spriteAssetKey": "sprite_celadon_goryeo"
  },
  {
    "objectId": "S03_TRAP_03",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_01_STONE",
    "category": "ARTIFACT",
    "nameKo": "구석기 주먹도끼",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "돌무더기 사이",
    "historicalDesc": "주먹도끼는 구석기 유물입니다.",
    "spriteAssetKey": "sprite_handaxe_trap"
  },
  {
    "objectId": "S03_TRAP_04",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "김정호 대동여지도",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "지도 보관함",
    "historicalDesc": "대동여지도는 조선 후기에 제작되었습니다.",
    "spriteAssetKey": "sprite_daedong_map"
  },
  {
    "objectId": "S03_TRAP_05",
    "stageId": "STAGE_03",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "FIGURE",
    "nameKo": "안중근 의사",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "인물 초상 뒤",
    "historicalDesc": "안중근은 일제강점기 독립운동가입니다.",
    "spriteAssetKey": "sprite_ahnjoonggeun_trap"
  }
];

export const STAGE_03_QUIZZES: Quiz[] = [
  {
    "quizId": "S03_Q01",
    "objectId": "S03_OBJ_01",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "고구려 제19대 왕으로 만주와 한강 유역까지 영토를 넓혀 동아시아 패자로 군림한 왕은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "장수왕"
      },
      {
        "label": "B",
        "text": "광개토대왕"
      },
      {
        "label": "C",
        "text": "고국원왕"
      },
      {
        "label": "D",
        "text": "영양왕"
      }
    ],
    "correctAnswer": "B",
    "explanationText": "광개토대왕은 \"영락\" 연호를 사용하며 백제, 왜, 후연 등을 격파하고 거대한 북방 제국을 건설했습니다."
  },
  {
    "quizId": "S03_Q02",
    "objectId": "S03_OBJ_02",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "612년 살수에서 거짓 후퇴 작전과 수공으로 수나라 30만 대군을 격퇴한 살수대첩의 명장은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "연개소문"
      },
      {
        "label": "B",
        "text": "양만춘"
      },
      {
        "label": "C",
        "text": "을지문덕"
      },
      {
        "label": "D",
        "text": "계백"
      }
    ],
    "correctAnswer": "C",
    "explanationText": "을지문덕 장군은 적장 우중문에게 오언시를 보내 농락한 후 살수(청천강)에서 대승을 거두었습니다."
  },
  {
    "quizId": "S03_Q03",
    "objectId": "S03_OBJ_03",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "4세기 백제의 전성기를 열며 마한을 복속하고 왜왕에게 칠지도를 보낸 백제 제13대 왕은?",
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
        "text": "의자왕"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "근초고왕은 황해도 대방 고토를 차지하고 요서 및 왜와의 해상 교역망을 구축했습니다."
  },
  {
    "quizId": "S03_Q04",
    "objectId": "S03_OBJ_04",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "금관가야 왕족 출신으로 화랑도를 거쳐 백제의 황산벌을 돌파하고 신라 삼국통일을 달성한 인물은?",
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
        "text": "이사부"
      },
      {
        "label": "D",
        "text": "관창"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "김유신은 가야 왕족의 신분적 한계를 뛰어넘어 신라의 최고 군사지도자(태대각간)에 올랐습니다."
  },
  {
    "quizId": "S03_Q05",
    "objectId": "S03_OBJ_05",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "신라 제27대 왕이자 최초의 여왕으로 첨성대를 세우고 자장의 건의로 황룡사 9층 목탑을 세운 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "진덕여왕"
      },
      {
        "label": "B",
        "text": "선덕여왕"
      },
      {
        "label": "C",
        "text": "진성여왕"
      },
      {
        "label": "D",
        "text": "선화공주"
      }
    ],
    "correctAnswer": "B",
    "explanationText": "선덕여왕은 당나라와 외교를 다지고 불교적 권위로 국난을 극복하려 했습니다."
  },
  {
    "quizId": "S03_Q06",
    "objectId": "S03_OBJ_06",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "구지가를 부르자 하늘에서 내려온 6개의 황금알 중 가장 먼저 태어나 금관가야를 건국한 시조는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "박혁거세"
      },
      {
        "label": "B",
        "text": "김수로왕"
      },
      {
        "label": "C",
        "text": "주몽"
      },
      {
        "label": "D",
        "text": "탈해이사금"
      }
    ],
    "correctAnswer": "B",
    "explanationText": "김수로왕은 서기 42년 가락국(금관가야)을 건국하고 철기 생산을 기반으로 연맹을 이끌었습니다."
  },
  {
    "quizId": "S03_Q07",
    "objectId": "S03_OBJ_07",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "부여 능산리 절터에서 발굴된, 용이 바치고 연꽃과 봉황이 조각된 백제 최고의 금속공예 국보는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "백제 금동대향로"
      },
      {
        "label": "B",
        "text": "신라 금관"
      },
      {
        "label": "C",
        "text": "가야 투구"
      },
      {
        "label": "D",
        "text": "팔주령"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "백제 금동대향로는 5인의 악사와 수많은 신선, 동물들이 정교하게 조각된 백제 예술의 결정체입니다."
  },
  {
    "quizId": "S03_Q08",
    "objectId": "S03_OBJ_08",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "경주 천마총에서 발굴된, 나뭇가지 모양과 사슴뿔 모양 장식에 굽은 옥(곡옥)이 달린 신라 유물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "천마총 금관"
      },
      {
        "label": "B",
        "text": "무령왕릉 금제관식"
      },
      {
        "label": "C",
        "text": "가야 금동관"
      },
      {
        "label": "D",
        "text": "고구려 금동관"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "신라 금관은 시베리아 샤머니즘의 수목 신앙과 사슴 숭배 전통이 황금 세공술과 결합된 걸작입니다."
  },
  {
    "quizId": "S03_Q09",
    "objectId": "S03_OBJ_09",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "가야가 낙동강 하류의 풍부한 철 자원을 바탕으로 제작하여 뛰어난 방어력을 자랑한 갑옷 양식은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "판갑옷"
      },
      {
        "label": "B",
        "text": "비늘갑옷(찰갑)"
      },
      {
        "label": "C",
        "text": "가죽갑옷"
      },
      {
        "label": "D",
        "text": "사슬갑옷"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "가야의 판갑옷은 넓은 철판을 인체 곡선에 맞게 이어 붙여 만든 독창적인 방어 장비입니다."
  },
  {
    "quizId": "S03_Q10",
    "objectId": "S03_OBJ_10",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "백제 근초고왕이 왜왕에게 보낸 것으로 칼날 양옆에 가지가 3개씩 뻗어 총 7갈래인 보검은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "칠지도"
      },
      {
        "label": "B",
        "text": "사인검"
      },
      {
        "label": "C",
        "text": "환두대도"
      },
      {
        "label": "D",
        "text": "세형동검"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "칠지도의 표면에는 백제 왕세자가 왜왕을 위해 백번 단련한 쇠로 검을 만들었다는 금상감 명문이 새겨져 있습니다."
  },
  {
    "quizId": "S03_Q11",
    "objectId": "S03_TRAP_01",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "궁예를 몰아내고 918년 고려를 건국하여 후삼국을 통일한 인물은?",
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
        "text": "김유신"
      },
      {
        "label": "D",
        "text": "대조영"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "왕건은 고려의 태조입니다. 삼국시대 인물이 아닙니다!"
  },
  {
    "quizId": "S03_Q12",
    "objectId": "S03_TRAP_02",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "은은한 비색 유약에 학과 구름 무늬를 흑백 상감으로 수놓은 고려시대 도자기는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "상감청자"
      },
      {
        "label": "B",
        "text": "백자"
      },
      {
        "label": "C",
        "text": "분청사기"
      },
      {
        "label": "D",
        "text": "빗살무늬토기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "상감청자는 고려 중기 유물입니다. 삼국시대 제단에 올릴 수 없습니다!"
  },
  {
    "quizId": "S03_Q13",
    "objectId": "S03_TRAP_03",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "연천 전곡리에서 출토된 인류 최초의 만능 뗀석기는?",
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
        "text": "간석기"
      },
      {
        "label": "D",
        "text": "환두대도"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "주먹도끼는 구석기 유물입니다. 삼국시대 유물이 아닙니다!"
  },
  {
    "quizId": "S03_Q14",
    "objectId": "S03_TRAP_04",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "조선 후기 고산자 김정호가 백두산부터 제주도까지 정밀하게 측량해 목판본으로 간행한 지도는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "대동여지도"
      },
      {
        "label": "B",
        "text": "혼일강리역대국도지도"
      },
      {
        "label": "C",
        "text": "동국지도"
      },
      {
        "label": "D",
        "text": "천하도"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "대동여지도는 조선 후기 유물입니다!"
  },
  {
    "quizId": "S03_Q15",
    "objectId": "S03_TRAP_05",
    "stageId": "STAGE_03",
    "timeLimitSeconds": 80,
    "questionText": "1909년 중국 하얼빈역에서 침략의 원흉 이토 히로부미를 처단한 대한의군 참모중장은?",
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
        "text": "김좌진"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "안중근 의사는 일제강점기 독립운동가입니다. 삼국시대 인물이 아닙니다!"
  }
];

export const STAGE_03_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_03",
  "stageId": "STAGE_03",
  "materials": {
    "magnet": {
      "materialId": "S03_MAT_MAGNET",
      "name": "요동성 자철석",
      "crypticHint": "고구려 수렵도 벽화 속 무사의 화살촉이 가리키는 벽돌 틈새에 검은 자철석이 박혀 있다.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S03_MAT_CORD",
      "name": "백제 금실 비단끈",
      "crypticHint": "무령왕릉을 지키던 석수(진묘수)의 목걸이에 묶인 황금 비단끈을 풀어내라.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S03_MAT_ROD",
      "name": "고구려 장창 자루",
      "crypticHint": "장군총 기단 틈새에 비스듬히 꽂혀 있는 칠흑빛 단단한 참나무 장창 자루를 찾아라.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "자석 인양 장대",
  "narrowGapKeyDesc": "무령왕릉 아치실 배수로 철창살 너머 깊은 수로 바닥에 떨어진 삼국시대의 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
