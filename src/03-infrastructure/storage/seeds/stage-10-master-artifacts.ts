import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_10_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S10_OBJ_01",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_01_STONE",
    "category": "ARTIFACT",
    "nameKo": "연천 전곡리 아슐리안 주먹도끼",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "슬롯 1 (석기시대): 동아시아 구석기 문화의 지형도를 바꾼 인류 최초의 만능 뗀석기",
    "hidingSpotLabel": "수장고 최심부 석기 진열대",
    "historicalDesc": "연천 전곡리 아슐리안형 주먹도끼는 양면 가공 기술이 적용된 인류 초기의 걸작 도구입니다.",
    "spriteAssetKey": "sprite_handaxe"
  },
  {
    "objectId": "S10_OBJ_02",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "고조선 비파형 동검",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "슬롯 2 (고조선): 만주와 한반도를 아우르는 고조선의 강역을 증명하는 청동 무기",
    "hidingSpotLabel": "수장고 최심부 청동기 진열대",
    "historicalDesc": "악기 비파 형태의 날과 슴베를 분리 결합하는 독창적 제작 방식을 지닌 고조선의 상징 유물입니다.",
    "spriteAssetKey": "sprite_lute_dagger"
  },
  {
    "objectId": "S10_OBJ_03",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "백제 금동대향로",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "슬롯 3 (삼국 백제): 용과 연꽃, 5인의 악사와 봉황이 조화를 이룬 삼국시대 최고 금속공예 국보",
    "hidingSpotLabel": "수장고 최심부 삼국 진열대",
    "historicalDesc": "부여 능산리 절터에서 기적적으로 온전하게 출토된 백제 공예 기술과 종교 사상의 정화입니다.",
    "spriteAssetKey": "sprite_gold_burner_baekje"
  },
  {
    "objectId": "S10_OBJ_04",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "신라 천마총 금관",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "슬롯 4 (삼국 신라): 출(出)자 모양 나뭇가지와 곡옥이 찬란하게 빛나는 황금의 나라 신라의 왕관",
    "hidingSpotLabel": "수장고 최심부 황금 보물관",
    "historicalDesc": "신라 마립간의 신성한 지배력과 북방 유목민 문화의 수목 신앙이 응축된 순금제 왕관입니다.",
    "spriteAssetKey": "sprite_gold_crown"
  },
  {
    "objectId": "S10_OBJ_05",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "청자 상감운학문 매병",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "슬롯 5 (고려 전반): 비색 유약 바탕에 학과 구름을 흑백 상감으로 수놓은 고려 도예의 절정",
    "hidingSpotLabel": "수장고 최심부 도예 진열대",
    "historicalDesc": "천하제일 비색이라 불리며 중국 송나라조차 감탄했던 고려 상감청자의 대표 명품입니다.",
    "spriteAssetKey": "sprite_celadon_vase"
  },
  {
    "objectId": "S10_OBJ_06",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "해인사 팔만대장경판",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "슬롯 6 (고려 후반): 몽골 침략에 맞서 16년간 글자마다 절을 올리며 새긴 8만 1,258장의 호국 목판",
    "hidingSpotLabel": "수장고 최심부 목판 서가",
    "historicalDesc": "한 글자 새길 때마다 삼배를 올리며 새겨 5천만 자 전체에 한 글자의 오탈자도 없는 기록유산입니다.",
    "spriteAssetKey": "sprite_tripitaka_plate"
  },
  {
    "objectId": "S10_OBJ_07",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "훈민정음 해례본",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "슬롯 7 (조선 전기): 글자의 창제 원리와 음양오행 철학을 밝혀 유네스코 기록유산에 등재된 책",
    "hidingSpotLabel": "수장고 최심부 집현전 서궤",
    "historicalDesc": "세종대왕이 인간의 발음기관을 본떠 창제한 한글의 제자 원리를 상세히 기록한 인류 최고의 문자 해설서입니다.",
    "spriteAssetKey": "sprite_hunminjeongeum"
  },
  {
    "objectId": "S10_OBJ_08",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "자격루와 측우기",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "슬롯 8 (조선 과학): 장영실이 완성한 자동 시보 물시계와 세계 최초의 강우량 측정 우량계",
    "hidingSpotLabel": "수장고 최심부 과학기기대",
    "historicalDesc": "조선의 독창적인 천문과 기상 관측 기술을 세계 최고 수준으로 끌어올린 과학 문화재입니다.",
    "spriteAssetKey": "sprite_jagyeongru"
  },
  {
    "objectId": "S10_OBJ_09",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "대한국새 (황제 옥새)",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "슬롯 9 (대한제국): 1897년 고종이 황제에 오르며 자주독립의 기치로 제작한 최고 국가 국새",
    "hidingSpotLabel": "수장고 최심부 황실 어보궤",
    "historicalDesc": "외세의 침략 속에서 황제국의 자주성을 지키고자 제작되었던 대한제국의 공식 어보입니다.",
    "spriteAssetKey": "sprite_imperial_seal"
  },
  {
    "objectId": "S10_OBJ_10",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "기미독립선언서",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "슬롯 10 (일제강점기): 1919년 조선이 자주독립국임을 천명하고 전 세계에 평화를 알린 선언서",
    "hidingSpotLabel": "수장고 최심부 독립운동관",
    "historicalDesc": "민족대표 33인이 서명하고 온 겨레가 대한독립만세로 화답한 민족 독립 투쟁의 횃불입니다.",
    "spriteAssetKey": "sprite_declaration"
  },
  {
    "objectId": "S10_TRAP_01",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "모조 위조 청자 (가짜 유물)",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "바닥 깨진 항아리 틈",
    "historicalDesc": "화학 유약으로 가짜 비색을 흉내 낸 조악한 현대 위조 도자기입니다. 국보 제단에 올릴 수 없습니다!",
    "spriteAssetKey": "sprite_fake_celadon"
  },
  {
    "objectId": "S10_TRAP_02",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_02_GOJOSEON",
    "category": "ARTIFACT",
    "nameKo": "녹슨 가짜 청동검",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "무기 진열대 하단",
    "historicalDesc": "거푸집 형태를 대충 흉내 낸 가짜 녹색 칠을 한 모조품입니다.",
    "spriteAssetKey": "sprite_fake_sword"
  },
  {
    "objectId": "S10_TRAP_03",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "변색된 가짜 불경 목판",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "판가 구석 곰팡이 틈",
    "historicalDesc": "기계로 파내고 그을음을 입힌 가짜 목판입니다.",
    "spriteAssetKey": "sprite_fake_woodblock"
  },
  {
    "objectId": "S10_TRAP_04",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "모조 황금 관식",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "금관 쇼케이스 뒤",
    "historicalDesc": "도금된 얇은 황동판을 오려 붙인 가짜 관 장식입니다.",
    "spriteAssetKey": "sprite_fake_crown"
  },
  {
    "objectId": "S10_TRAP_05",
    "stageId": "STAGE_10",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "위조 청화백자 조각",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "서랍 아래 흙무더기",
    "historicalDesc": "코발트 안료를 흉내 낸 가짜 백자 파편입니다.",
    "spriteAssetKey": "sprite_fake_porcelain"
  }
];

export const STAGE_10_QUIZZES: Quiz[] = [
  {
    "quizId": "S10_Q01",
    "objectId": "S10_OBJ_01",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "연천 전곡리에서 발견되어 동아시아에도 아슐리안형 구석기 문화가 존재했음을 입증한 뗀석기는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "주먹도끼"
      },
      {
        "label": "B",
        "text": "비파형 동검"
      },
      {
        "label": "C",
        "text": "반달돌칼"
      },
      {
        "label": "D",
        "text": "간석기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "주먹도끼는 구석기 인류의 지혜가 담긴 만능 도구입니다."
  },
  {
    "quizId": "S10_Q02",
    "objectId": "S10_OBJ_02",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "악기 비파 모양의 몸체를 지닌 고조선의 세력 범위를 보여주는 대표 청동기 유물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "비파형 동검"
      },
      {
        "label": "B",
        "text": "세형 동검"
      },
      {
        "label": "C",
        "text": "환두대도"
      },
      {
        "label": "D",
        "text": "칠지도"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "비파형 동검은 만주와 한반도를 아우르는 고조선 문화권의 지표 유물입니다."
  },
  {
    "quizId": "S10_Q03",
    "objectId": "S10_OBJ_03",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "용과 연꽃, 5인의 악사와 봉황이 어우러져 도교와 불교가 융합된 백제 최고의 금속공예 국보는?",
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
        "text": "팔주령"
      },
      {
        "label": "D",
        "text": "상감청자"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "백제 금동대향로는 삼국시대 공예 기술의 절정을 보여주는 불후의 명작입니다."
  },
  {
    "quizId": "S10_Q04",
    "objectId": "S10_OBJ_04",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "출(出)자 형태의 나뭇가지와 사슴뿔 모양 장식에 곡옥이 달린 황금의 나라 신라의 왕관은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "천마총 금관"
      },
      {
        "label": "B",
        "text": "무령왕릉 관식"
      },
      {
        "label": "C",
        "text": "가야 판갑옷"
      },
      {
        "label": "D",
        "text": "백제 금관"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "천마총 금관은 순금 세공 기술과 지배자의 신성함을 보여주는 국보입니다."
  },
  {
    "quizId": "S10_Q05",
    "objectId": "S10_OBJ_05",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "비색 유약 바탕에 구름과 학을 흑백 상감으로 표현한 고려 도자기의 최고봉은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "청자 상감운학문 매병"
      },
      {
        "label": "B",
        "text": "백자 달항아리"
      },
      {
        "label": "C",
        "text": "분청사기"
      },
      {
        "label": "D",
        "text": "빗살무늬 토기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "상감운학문 매병은 고려의 독창적인 상감 기술과 아름다운 선을 자랑합니다."
  },
  {
    "quizId": "S10_Q06",
    "objectId": "S10_OBJ_06",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "몽골 침략을 막아내기 위해 16년간 판각하여 해인사에 보관 중인 8만여 장의 목판 경전은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "팔만대장경판"
      },
      {
        "label": "B",
        "text": "직지심체요절"
      },
      {
        "label": "C",
        "text": "훈민정음 해례본"
      },
      {
        "label": "D",
        "text": "삼국사기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "팔만대장경판은 유네스코 세계기록유산이자 호국불교의 결정체입니다."
  },
  {
    "quizId": "S10_Q07",
    "objectId": "S10_OBJ_07",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "1446년 세종대왕이 창제한 한글의 원리와 음양오행의 철학을 설명해 유네스코에 등재된 책은?",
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
        "text": "조선왕조실록"
      },
      {
        "label": "D",
        "text": "동의보감"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "훈민정음 해례본은 창제 원리가 밝혀진 세계 유일의 문자 해설서입니다."
  },
  {
    "quizId": "S10_Q08",
    "objectId": "S10_OBJ_08",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "세종 대에 장영실 등이 발명한 자동 물시계와 세계 최초의 강우량 측정 기구 세트는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "자격루와 측우기"
      },
      {
        "label": "B",
        "text": "거중기와 녹로"
      },
      {
        "label": "C",
        "text": "앙부일구와 규표"
      },
      {
        "label": "D",
        "text": "혼천의와 간의"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "자격루와 측우기는 조선 전기의 눈부신 과학 문화를 대표합니다."
  },
  {
    "quizId": "S10_Q09",
    "objectId": "S10_OBJ_09",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "1897년 고종 황제가 환구단에서 황제 즉위식을 올리며 제작한 대한제국의 국가 상징 옥새는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "대한국새"
      },
      {
        "label": "B",
        "text": "조선국왕지인"
      },
      {
        "label": "C",
        "text": "고려어보"
      },
      {
        "label": "D",
        "text": "독립국새"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "대한국새는 대한제국이 자주적인 황제국임을 대내외에 선포한 최고 어보입니다."
  },
  {
    "quizId": "S10_Q10",
    "objectId": "S10_OBJ_10",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "1919년 3.1운동 때 민족대표 33인이 조선의 자주독립과 세계 평화를 천명한 불멸의 선언서는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "기미독립선언서"
      },
      {
        "label": "B",
        "text": "2.8독립선언서"
      },
      {
        "label": "C",
        "text": "대한독립선언서"
      },
      {
        "label": "D",
        "text": "조선혁명선언"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "기미독립선언서는 비폭력 평화와 민족 자결주의의 숭고한 정신을 담고 있습니다."
  },
  {
    "quizId": "S10_Q11",
    "objectId": "S10_TRAP_01",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "화학 유약으로 비색을 흉내 낸 가짜 도자기를 감별하는 가장 핵심적인 역사적 근거는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "고려 비색은 인공 화학물질이 아닌 천연 철분과 환원염으로 소성되었다"
      },
      {
        "label": "B",
        "text": "플라스틱으로 만들었기 때문"
      },
      {
        "label": "C",
        "text": "한글이 적혀 있기 때문"
      },
      {
        "label": "D",
        "text": "색상이 빨간색이기 때문"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "고려 청자의 오묘한 비색은 천연 유약과 1,200도 이상의 정밀한 환원염 소성 기술에서 나옵니다. 가짜 모조품은 오답입니다!"
  },
  {
    "quizId": "S10_Q12",
    "objectId": "S10_TRAP_02",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "현대 페인트로 녹을 칠한 모조 청동검을 판별할 때 진품 비파형 동검의 고유 특징은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "날과 자루(슴베)를 따로 만들어 결합하는 조립식 구조"
      },
      {
        "label": "B",
        "text": "칼날이 일직선인 구조"
      },
      {
        "label": "C",
        "text": "손잡이에 십자가가 있는 구조"
      },
      {
        "label": "D",
        "text": "자석에 강하게 붙는 구조"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "비파형 동검은 중국 동검과 달리 날과 자루를 따로 주조해 결합하는 독창적 형태입니다!"
  },
  {
    "quizId": "S10_Q13",
    "objectId": "S10_TRAP_03",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "합천 해인사 장경판전의 팔만대장경판이 수백 년간 썩거나 뒤틀리지 않은 과학적 비결은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "자연 환기창의 크기 차이와 소금·숯·모래 바닥의 습도 조절"
      },
      {
        "label": "B",
        "text": "현대식 에어컨 설치"
      },
      {
        "label": "C",
        "text": "방부제 약품 주입"
      },
      {
        "label": "D",
        "text": "밀폐된 유리관 보관"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "장경판전은 앞뒤 살창의 크기를 달리하여 대류 현상을 유도하고 바닥에 숯과 소금을 묻어 습도를 조절했습니다."
  },
  {
    "quizId": "S10_Q14",
    "objectId": "S10_TRAP_04",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "모조 도금 관식과 구별되는 신라 천마총 금관의 순금 함량과 장식적 특징은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "순도 높은 금판에 굽은 비취 곡옥과 달개(수식)를 금실로 매단 형태"
      },
      {
        "label": "B",
        "text": "다이아몬드를 박은 형태"
      },
      {
        "label": "C",
        "text": "은으로 만든 형태"
      },
      {
        "label": "D",
        "text": "청동에 금박만 입힌 형태"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "신라 금관은 바람이 불면 달개들이 찰랑거리며 황금빛을 반사하는 정교한 세공 기술을 지녔습니다."
  },
  {
    "quizId": "S10_Q15",
    "objectId": "S10_TRAP_05",
    "stageId": "STAGE_10",
    "timeLimitSeconds": 80,
    "questionText": "조선 백자의 담백하고 순수한 백색 미학을 가장 잘 보여주는 대표 도자기는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "백자 달항아리"
      },
      {
        "label": "B",
        "text": "빗살무늬 토기"
      },
      {
        "label": "C",
        "text": "미송리식 토기"
      },
      {
        "label": "D",
        "text": "흑요석 석기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "백자 달항아리는 조선 후기 선비 정신과 자연스러운 조형미의 극치입니다."
  }
];

export const STAGE_10_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_10",
  "stageId": "STAGE_10",
  "materials": {
    "magnet": {
      "materialId": "S10_MAT_MAGNET",
      "name": "수장고 최심부 영구자석",
      "crypticHint": "황실 수장고 천장에 조각된 천상열차분야지도 북극성 자리에 박힌 최고의 영구자석을 찾아라.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S10_MAT_CORD",
      "name": "황실 비단 꼰사 밧줄",
      "crypticHint": "황제만이 어루만지던 용상 뒤편 일월오봉도 병풍을 결속한 순금 비단 꼰사를 회수하라.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S10_MAT_ROD",
      "name": "순금 황실 어좌 장대",
      "crypticHint": "수장고 최심부 봉인문을 여는 열쇠를 낚아채기 위해 어좌 팔걸이의 단단한 금속 축을 분리하라.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "천제 지보 황금 인양구",
  "narrowGapKeyDesc": "황실 수장고 최후의 거대한 철문 아래 이중 석관 틈새에 숨겨진 전설의 황실 마스터 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
