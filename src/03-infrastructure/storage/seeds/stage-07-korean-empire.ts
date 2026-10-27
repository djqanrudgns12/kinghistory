import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_07_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S07_OBJ_01",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "대한국새(황제 옥새)",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "1897년 고종이 환구단에서 황제로 즉위하며 제작한 대한제국의 황제 어보",
    "hidingSpotLabel": "석조전 어좌 탁자 비밀 금고",
    "historicalDesc": "대한국새는 고종이 황제국 선포와 함께 자주독립 국가의 상징으로 제작하여 조약 비준 및 황제 친서에 날인하던 최고 국새입니다.",
    "spriteAssetKey": "sprite_imperial_seal"
  },
  {
    "objectId": "S07_OBJ_02",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "독립문 주춧돌 모형",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "청나라 사신을 맞던 영은문을 헐고 국민 모금으로 세운 자주독립의 서양식 석조문",
    "hidingSpotLabel": "석조전 테라스 모퉁이",
    "historicalDesc": "독립문은 서재필과 독립협회의 주도로 프랑스 파리 개선문을 본떠 1897년 완공한 자주독립 선언의 상징 건축물입니다.",
    "spriteAssetKey": "sprite_independence_gate"
  },
  {
    "objectId": "S07_OBJ_03",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "한성전기 노면 전차 모형",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "1899년 서대문과 청량리 사이를 달리며 아시아에서 두 번째로 개통된 근대 교통수단",
    "hidingSpotLabel": "근대화 박물 전시관",
    "historicalDesc": "한성전기회사가 개통한 서울 전차는 일본 도쿄보다 앞선 최첨단 대중교통으로 근대 도시 한양의 변화를 상징했습니다.",
    "spriteAssetKey": "sprite_tram"
  },
  {
    "objectId": "S07_OBJ_04",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "한성순보 창간호",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "1883년 박문국에서 순한문으로 인쇄하여 서양 근대 문물을 소개한 한국 최초의 신문",
    "hidingSpotLabel": "외교 서재 책꽂이",
    "historicalDesc": "한성순보는 개화파의 건의로 창간된 관보 성격의 최초 근대 신문으로 열흘마다 발행되어 세계 정세를 국내에 전달했습니다.",
    "spriteAssetKey": "sprite_hanseong_sunbo"
  },
  {
    "objectId": "S07_OBJ_05",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "덕수궁 석조전 청사진",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "영국인 하딩이 설계한 신고전주의 양식의 대한제국 정궁 서양식 석조 궁전",
    "hidingSpotLabel": "설계 제도대 원통관",
    "historicalDesc": "덕수궁 석조전은 1910년 완공된 신고전주의 석조 궁전으로 고종 황제의 접견실과 침실로 사용된 근대 외교의 중심지였습니다.",
    "spriteAssetKey": "sprite_blueprint"
  },
  {
    "objectId": "S07_OBJ_06",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "제중원(광혜원) 서양식 청진기",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "알렌의 건의로 1885년 설립된 한국 최초의 근대식 서양 국립 병원 의료기구",
    "hidingSpotLabel": "약품 보관 캐비닛",
    "historicalDesc": "광혜원(이후 제중원)은 갑신정변 때 부상당한 민영익을 서양 의술로 치료한 알렌 선교사의 건의로 세워진 근대 병원입니다.",
    "spriteAssetKey": "sprite_medical"
  },
  {
    "objectId": "S07_OBJ_07",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "경인선 철도 개통 동판",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "1899년 노량진과 제물포를 연결하여 개통된 한국 최초의 근대 철도 기념패",
    "hidingSpotLabel": "외교 진열장 하단",
    "historicalDesc": "경인선 철도는 한국 최초의 철도로, 서울과 인천 간의 이동 시간을 하루에서 1시간 반으로 단축시켰습니다.",
    "spriteAssetKey": "sprite_railway"
  },
  {
    "objectId": "S07_OBJ_08",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "대한국 국제 헌법 문서",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "1899년 반포되어 대한제국이 전제군주국이자 자주독립국임을 대내외에 선포한 법률",
    "hidingSpotLabel": "비밀 외교문서 궤짝",
    "historicalDesc": "대한국 국제는 9개 조로 구성된 대한제국의 헌법적 문서로, 황제의 무한한 군권과 자주적 국방·외교권을 규정했습니다.",
    "spriteAssetKey": "sprite_constitution"
  },
  {
    "objectId": "S07_OBJ_09",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "FIGURE",
    "nameKo": "고종 황제 어진",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "광무개혁을 추진하고 을사늑약의 부당함을 알리기 위해 헤이그 특사를 파견한 군주",
    "hidingSpotLabel": "석조전 알현실 벽면",
    "historicalDesc": "고종(1852~1919)은 1897년 국호를 대한제국으로 고치고 황제에 올라 구본신참의 광무개혁을 추진하며 국권 수호에 진력했습니다.",
    "spriteAssetKey": "sprite_gojong"
  },
  {
    "objectId": "S07_OBJ_10",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "FIGURE",
    "nameKo": "송재 서재필",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "귀국하여 독립신문을 창간하고 독립협회를 창설하여 만민공동회를 주도한 선구자",
    "hidingSpotLabel": "신문 인쇄 작업대 뒤",
    "historicalDesc": "서재필(1864~1951)은 최초의 순한글·영문 민간 신문인 독립신문을 발행하고 자주국권·자유민권·자강개혁 운동을 이끌었습니다.",
    "spriteAssetKey": "sprite_seojaepil"
  },
  {
    "objectId": "S07_TRAP_01",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "조선 거북선 모형",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "벽난로 선반",
    "historicalDesc": "거북선은 조선 중기 임진왜란 군선입니다.",
    "spriteAssetKey": "sprite_turtle_ship_trap"
  },
  {
    "objectId": "S07_TRAP_02",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "고려 비색 상감청자",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "도자기 진열장",
    "historicalDesc": "상감청자는 고려시대 예술품입니다.",
    "spriteAssetKey": "sprite_celadon_trap"
  },
  {
    "objectId": "S07_TRAP_03",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "광개토대왕릉비 탁본",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "액자 뒤편",
    "historicalDesc": "광개토대왕릉비는 고구려 삼국시대 유물입니다.",
    "spriteAssetKey": "sprite_gwanggaeto_stele"
  },
  {
    "objectId": "S07_TRAP_04",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "비파형 동검",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "서재 서랍",
    "historicalDesc": "비파형 동검은 고조선 유물입니다.",
    "spriteAssetKey": "sprite_bronze_dagger_trap"
  },
  {
    "objectId": "S07_TRAP_05",
    "stageId": "STAGE_07",
    "actualEraId": "ERA_01_STONE",
    "category": "ARTIFACT",
    "nameKo": "신석기 가락바퀴",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "바닥 틈새",
    "historicalDesc": "가락바퀴는 신석기시대 도구입니다.",
    "spriteAssetKey": "sprite_spindle_whorl_trap"
  }
];

export const STAGE_07_QUIZZES: Quiz[] = [
  {
    "quizId": "S07_Q01",
    "objectId": "S07_OBJ_01",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "1897년 고종이 환구단에서 황제 즉위식을 올리며 선포한 자주독립 국가의 새 국호는 무엇인가?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "대한제국"
      },
      {
        "label": "B",
        "text": "조선국"
      },
      {
        "label": "C",
        "text": "대한국"
      },
      {
        "label": "D",
        "text": "고려국"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "고종은 \"마한·진한·변한의 삼한을 아우르는 위대한 나라\"라는 뜻으로 국호를 \"대한(大韓)\"이라 정하고 연호를 \"광무(光武)\"로 반포했습니다."
  },
  {
    "quizId": "S07_Q02",
    "objectId": "S07_OBJ_02",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "청나라 사신을 맞이하던 영은문을 헐고 독립협회가 국민 모금을 모아 서대문에 세운 건축물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "독립문"
      },
      {
        "label": "B",
        "text": "광화문"
      },
      {
        "label": "C",
        "text": "숭례문"
      },
      {
        "label": "D",
        "text": "흥인지문"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "독립문은 서재필 등이 중심이 되어 청나라로부터의 완전한 자주독립을 상징하기 위해 세운 서양식 석조문입니다."
  },
  {
    "quizId": "S07_Q03",
    "objectId": "S07_OBJ_03",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "1899년 서대문과 청량리 사이에 개통되어 서울 시민들의 발이 되어준 아시아 두 번째의 근대 교통기관은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "전차"
      },
      {
        "label": "B",
        "text": "지하철"
      },
      {
        "label": "C",
        "text": "시내버스"
      },
      {
        "label": "D",
        "text": "인력거"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "한성전기회사가 부설한 서울 전차는 일본 도쿄보다도 먼저 운행을 시작한 최첨단 근대 문물이었습니다."
  },
  {
    "quizId": "S07_Q04",
    "objectId": "S07_OBJ_04",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "1883년 박문국에서 창간하여 세계 정세와 근대 문물을 소개한 한국 최초의 근대 신문은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "한성순보"
      },
      {
        "label": "B",
        "text": "독립신문"
      },
      {
        "label": "C",
        "text": "황성신문"
      },
      {
        "label": "D",
        "text": "대한매일신보"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "한성순보는 열흘(순)마다 발행된 순한문 관보로 근대적 지식과 외교 뉴스를 전달했습니다."
  },
  {
    "quizId": "S07_Q05",
    "objectId": "S07_OBJ_05",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "대한제국의 황궁인 덕수궁 안에 영국인 하딩의 설계로 세워진 서양식 신고전주의 석조 궁전은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "석조전"
      },
      {
        "label": "B",
        "text": "정관헌"
      },
      {
        "label": "C",
        "text": "중화전"
      },
      {
        "label": "D",
        "text": "근정전"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "석조전은 고종 황제의 침전 겸 접견실로 사용되었으며 내부에는 서양식 분수대와 정원이 마련되었습니다."
  },
  {
    "quizId": "S07_Q06",
    "objectId": "S07_OBJ_06",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "갑신정변 때 부상당한 민영익을 서양 의술로 치료한 알렌의 건의로 1885년 설립된 한국 최초의 서양식 국립병원은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "광혜원(제중원)"
      },
      {
        "label": "B",
        "text": "대한의원"
      },
      {
        "label": "C",
        "text": "세브란스병원"
      },
      {
        "label": "D",
        "text": "적십자병원"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "광혜원은 10여 일 뒤 \"제중원(백성을 구제하는 집)\"으로 개칭되어 근대 의학 교육과 치료의 요람이 되었습니다."
  },
  {
    "quizId": "S07_Q07",
    "objectId": "S07_OBJ_07",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "1899년 개통되어 서울 노량진과 인천 제물포를 1시간 30분 만에 연결한 한국 최초의 철도는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "경인선"
      },
      {
        "label": "B",
        "text": "경부선"
      },
      {
        "label": "C",
        "text": "경의선"
      },
      {
        "label": "D",
        "text": "호남선"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "경인선의 개통으로 도보로 하루 이상 걸리던 서울-인천 간 왕래가 획기적으로 단축되며 근대 물류가 시작되었습니다."
  },
  {
    "quizId": "S07_Q08",
    "objectId": "S07_OBJ_08",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "1899년 대한제국이 자주독립국이자 군주에게 모든 통치권이 있음을 대내외에 선포한 9개 조의 법령 문서는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "대한국 국제"
      },
      {
        "label": "B",
        "text": "홍범 14조"
      },
      {
        "label": "C",
        "text": "갑오개혁안"
      },
      {
        "label": "D",
        "text": "임시헌장"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "대한국 국제는 대한제국이 만국공법에 입각한 주권국가임을 천명한 헌법적 문서입니다."
  },
  {
    "quizId": "S07_Q09",
    "objectId": "S07_OBJ_09",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "1907년 헤이그 만국평화회의에 이상설, 이준, 이위종 특사를 파견하여 을사늑약의 불법성을 호소하려 했던 황제는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "고종 황제"
      },
      {
        "label": "B",
        "text": "순종 황제"
      },
      {
        "label": "C",
        "text": "철종"
      },
      {
        "label": "D",
        "text": "헌종"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "고종 황제는 일제의 강압으로 체결된 을사늑약에 서명하지 않았음을 국제사회에 알리고자 특사를 파견했습니다."
  },
  {
    "quizId": "S07_Q10",
    "objectId": "S07_OBJ_10",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "1896년 귀국하여 최초의 민간 신문인 독립신문을 창간하고 독립협회를 결성한 개화 지식인은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "서재필"
      },
      {
        "label": "B",
        "text": "김옥균"
      },
      {
        "label": "C",
        "text": "박영효"
      },
      {
        "label": "D",
        "text": "윤치호"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "서재필은 순한글 독립신문을 발간하여 민중을 계몽하고 만민공동회를 열어 자유민권 운동을 주도했습니다."
  },
  {
    "quizId": "S07_Q11",
    "objectId": "S07_TRAP_01",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "임진왜란 당시 한산도와 명량에서 왜군을 격퇴한 조선 수군의 돌격선은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "거북선"
      },
      {
        "label": "B",
        "text": "전차"
      },
      {
        "label": "C",
        "text": "경인선"
      },
      {
        "label": "D",
        "text": "판옥선"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "거북선은 조선 중기 유물입니다. 개항기 제단에 올릴 수 없습니다!"
  },
  {
    "quizId": "S07_Q12",
    "objectId": "S07_TRAP_02",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "비색 유약과 상감 기법으로 세계를 놀라게 한 고려의 명품 도자기는?",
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
        "text": "토기"
      },
      {
        "label": "D",
        "text": "유리병"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "상감청자는 고려시대 예술품입니다!"
  },
  {
    "quizId": "S07_Q13",
    "objectId": "S07_TRAP_03",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "만주 지안에 서 있는 높이 6.39m의 고구려 제19대 정복 군주를 기리는 거대한 석비는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "광개토대왕릉비"
      },
      {
        "label": "B",
        "text": "진흥왕순수비"
      },
      {
        "label": "C",
        "text": "단양적성비"
      },
      {
        "label": "D",
        "text": "독립문비"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "광개토대왕릉비는 삼국시대 고구려의 비석입니다!"
  },
  {
    "quizId": "S07_Q14",
    "objectId": "S07_TRAP_04",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "만주와 한반도에 걸친 고조선의 세력 범위를 증명하는 대표 청동 칼은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "비파형 동검"
      },
      {
        "label": "B",
        "text": "칠지도"
      },
      {
        "label": "C",
        "text": "환두대도"
      },
      {
        "label": "D",
        "text": "사인검"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "비파형 동검은 고조선 유물입니다!"
  },
  {
    "quizId": "S07_Q15",
    "objectId": "S07_TRAP_05",
    "stageId": "STAGE_07",
    "timeLimitSeconds": 80,
    "questionText": "원형 돌 가운데 구멍을 뚫어 실을 자아내던 신석기시대 방직 도구는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "가락바퀴"
      },
      {
        "label": "B",
        "text": "청진기"
      },
      {
        "label": "C",
        "text": "물레"
      },
      {
        "label": "D",
        "text": "거중기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "가락바퀴는 신석기시대 유물입니다!"
  }
];

export const STAGE_07_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_07",
  "stageId": "STAGE_07",
  "materials": {
    "magnet": {
      "materialId": "S07_MAT_MAGNET",
      "name": "석조전 전신기 전자석 부품",
      "crypticHint": "황실과 세계를 전신으로 잇던 모스 전신기의 전자석 코일 뭉치를 회수하라.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S07_MAT_CORD",
      "name": "황실 외교문서 금빛 매듭끈",
      "crypticHint": "열강과의 조약 문서들을 봉인하던 황금색 비단 꼬임줄을 찾아라.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S07_MAT_ROD",
      "name": "의장대 황동 의장 깃대",
      "crypticHint": "대한제국 근대식 군대 시위대 의장병이 지니던 긴 황동 깃대를 회수하라.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "석조전 자석 갈고리봉",
  "narrowGapKeyDesc": "덕수궁 석조전 라디에이터 철망과 무거운 오크 책장 사이 좁은 바닥 틈에 떨어진 대한제국의 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
