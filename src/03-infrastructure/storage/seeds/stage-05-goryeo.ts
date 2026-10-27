import type { HistoricalObject } from '../../../01-domain/entities/HistoricalObject';
import type { Quiz } from '../../../01-domain/entities/Quiz';
import type { CraftingRecipe } from '../../../01-domain/entities/CraftingRecipe';

export const STAGE_05_OBJECTS: HistoricalObject[] = [
  {
    "objectId": "S05_OBJ_01",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "청자 상감운학문 매병",
    "isStageAnswer": true,
    "altarSlotIndex": 1,
    "altarSlotHint": "비색 유약 아래 구름과 학이 흑백 상감으로 하늘을 나는 고려 최고의 도자기",
    "hidingSpotLabel": "청자 가마터 가마 앞 선반",
    "historicalDesc": "국보 청자 상감운학문 매병은 고려 12세기 중엽에 제작된 도자기로, 독창적인 상감 기법과 완벽한 곡선미를 자랑합니다.",
    "spriteAssetKey": "sprite_celadon_vase"
  },
  {
    "objectId": "S05_OBJ_02",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "해인사 대장경판(팔만대장경)",
    "isStageAnswer": true,
    "altarSlotIndex": 2,
    "altarSlotHint": "몽골 침략에 맞서 호국불교의 염원으로 새긴 8만 1,258장의 목판",
    "hidingSpotLabel": "장경판전 판가 최상단",
    "historicalDesc": "팔만대장경은 고려 고종 대 대장도감에서 16년에 걸쳐 완성한 유네스코 세계기록유산으로 오탈자가 거의 없습니다.",
    "spriteAssetKey": "sprite_tripitaka_plate"
  },
  {
    "objectId": "S05_OBJ_03",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "직지심체요절(백운화상초록)",
    "isStageAnswer": true,
    "altarSlotIndex": 3,
    "altarSlotHint": "1377년 청주 흥덕사에서 인쇄된 세계 최고(最古)의 금속활자본",
    "hidingSpotLabel": "활자 주조소 작업대 서랍",
    "historicalDesc": "직지심체요절은 구텐베르크 성서보다 78년 앞선 현존 세계 최고 금속활자 인쇄본으로 유네스코 세계기록유산입니다.",
    "spriteAssetKey": "sprite_jikji"
  },
  {
    "objectId": "S05_OBJ_04",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "태조 왕건 청동상",
    "isStageAnswer": true,
    "altarSlotIndex": 4,
    "altarSlotHint": "개성 현릉에서 출토된 고려를 세운 군주의 실물 청동 좌상",
    "hidingSpotLabel": "장경판전 중앙 감실",
    "historicalDesc": "개성 왕건릉에서 출토된 청동상으로 통천관을 쓰고 도포를 입은 고려 태조의 실제 풍채를 보여주는 진귀한 조각입니다.",
    "spriteAssetKey": "sprite_wanggeon_bronze"
  },
  {
    "objectId": "S05_OBJ_05",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "서희 외교 담판 친필록",
    "isStageAnswer": true,
    "altarSlotIndex": 5,
    "altarSlotHint": "거란 소손녕과의 지혜로운 담판으로 강동 6주를 피 한 방울 없이 획득한 문서",
    "hidingSpotLabel": "서고 외교 문서함",
    "historicalDesc": "서희는 993년 거란 1차 침입 때 장수 소손녕을 논리로 설득하여 고려가 고구려 후계국임을 인정받고 압록강변 강동 6주를 확보했습니다.",
    "spriteAssetKey": "sprite_seohee_doc"
  },
  {
    "objectId": "S05_OBJ_06",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "강감찬 귀주대첩 사인검",
    "isStageAnswer": true,
    "altarSlotIndex": 6,
    "altarSlotHint": "1019년 귀주에서 거란 10만 대군을 수공과 매복으로 섬멸한 명장의 보검",
    "hidingSpotLabel": "무구 보관함",
    "historicalDesc": "강감찬 장군은 흥화진에서 쇠가죽으로 물을 막았다 터뜨리는 수공을 펼친 뒤 귀주에서 소배압의 거란 본군을 전멸시켰습니다.",
    "spriteAssetKey": "sprite_kangkamchan_sword"
  },
  {
    "objectId": "S05_OBJ_07",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "최무선 화통도감 주화포",
    "isStageAnswer": true,
    "altarSlotIndex": 7,
    "altarSlotHint": "중국 염초 채취법을 습득해 화약을 발명하고 진포에서 왜구를 격파한 화포",
    "hidingSpotLabel": "가마터 뒤편 야외 야금장",
    "historicalDesc": "최무선은 1377년 화통도감 설치를 건의하여 화약과 총통을 개발하고 1380년 진포대첩에서 왜선 500척을 소탕했습니다.",
    "spriteAssetKey": "sprite_cannon"
  },
  {
    "objectId": "S05_OBJ_08",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "ARTIFACT",
    "nameKo": "문익점 목화씨와 물레",
    "isStageAnswer": true,
    "altarSlotIndex": 8,
    "altarSlotHint": "원나라 붓두껍에 숨겨 들여와 백성들에게 따뜻한 솜옷을 입힌 씨앗",
    "hidingSpotLabel": "생활 도구 선반",
    "historicalDesc": "문익점은 고려 말 원나라에서 목화씨를 들여와 장인 정천익과 함께 재배에 성공하여 온 백성에게 무명옷을 보급했습니다.",
    "spriteAssetKey": "sprite_cotton_seed"
  },
  {
    "objectId": "S05_OBJ_09",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "FIGURE",
    "nameKo": "공민왕",
    "isStageAnswer": true,
    "altarSlotIndex": 9,
    "altarSlotHint": "기철을 숙청하고 정동행성을 폐지하며 쌍성총관부를 무력 수복한 개혁 군주",
    "hidingSpotLabel": "판전 북벽 왕의 초상 뒤",
    "historicalDesc": "공민왕은 원명 교체기를 틈타 몽골풍 변발과 호복을 금지하고 철령 이북의 영토를 되찾는 반원 자주 개혁을 단행했습니다.",
    "spriteAssetKey": "sprite_gongmin"
  },
  {
    "objectId": "S05_OBJ_10",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_05_GORYEO",
    "category": "FIGURE",
    "nameKo": "일연 선사",
    "isStageAnswer": true,
    "altarSlotIndex": 10,
    "altarSlotHint": "단군신화와 향가, 고대의 설화를 모아 자주적 역사서 삼국유사를 저술한 고승",
    "hidingSpotLabel": "판전 독서대",
    "historicalDesc": "일연(1206~1289)은 몽골 침략기 민족의 자긍심을 고취하고자 단군을 민족 시조로 기록한 삼국유사를 집필했습니다.",
    "spriteAssetKey": "sprite_ilyeon"
  },
  {
    "objectId": "S05_TRAP_01",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_06_JOSEON",
    "category": "ARTIFACT",
    "nameKo": "조선 훈민정음 해례본",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "서고 비밀 수납장",
    "historicalDesc": "훈민정음은 조선 세종 대에 창제된 문자입니다.",
    "spriteAssetKey": "sprite_hunminjeongeum"
  },
  {
    "objectId": "S05_TRAP_02",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_03_THREE_KINGDOMS",
    "category": "ARTIFACT",
    "nameKo": "백제 금동대향로",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "가마터 입구",
    "historicalDesc": "백제 금동대향로는 삼국시대 유물입니다.",
    "spriteAssetKey": "sprite_gold_burner"
  },
  {
    "objectId": "S05_TRAP_03",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_01_STONE",
    "category": "ARTIFACT",
    "nameKo": "신석기 빗살무늬 토기",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "점토 더미 아래",
    "historicalDesc": "빗살무늬 토기는 신석기시대 그릇입니다.",
    "spriteAssetKey": "sprite_comb_pottery"
  },
  {
    "objectId": "S05_TRAP_04",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_08_JAPANESE_OCC",
    "category": "ARTIFACT",
    "nameKo": "기미독립선언서 원본",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "인쇄판 틈새",
    "historicalDesc": "기미독립선언서는 1919년 3.1운동 유물입니다.",
    "spriteAssetKey": "sprite_declaration"
  },
  {
    "objectId": "S05_TRAP_05",
    "stageId": "STAGE_05",
    "actualEraId": "ERA_07_KOREAN_EMPIRE",
    "category": "ARTIFACT",
    "nameKo": "대한제국 대한국새",
    "isStageAnswer": false,
    "altarSlotIndex": null,
    "altarSlotHint": null,
    "hidingSpotLabel": "감실 하단",
    "historicalDesc": "대한국새는 대한제국 고종 황제의 국새입니다.",
    "spriteAssetKey": "sprite_imperial_seal"
  }
];

export const STAGE_05_QUIZZES: Quiz[] = [
  {
    "quizId": "S05_Q01",
    "objectId": "S05_OBJ_01",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "비색 유약에 흑백 상감 기법으로 하늘을 나는 학과 구름을 정교하게 표현한 고려 최고의 국보 도자기는?",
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
        "text": "미송리식 토기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "청자 상감운학문 매병은 고려 청자의 정점으로 상감 기법의 독창성과 비색의 극치를 보여줍니다."
  },
  {
    "quizId": "S05_Q02",
    "objectId": "S05_OBJ_02",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "고려 고종 때 몽골의 침략을 부처의 위신력으로 물리치고자 대장도감에서 16년에 걸쳐 완성한 목판 경전은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "팔만대장경(재조대장경)"
      },
      {
        "label": "B",
        "text": "초조대장경"
      },
      {
        "label": "C",
        "text": "직지심체요절"
      },
      {
        "label": "D",
        "text": "월인천강지곡"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "팔만대장경판은 합천 해인사 장경판전에 완벽하게 보존되어 유네스코 세계기록유산 및 문화유산으로 지정되었습니다."
  },
  {
    "quizId": "S05_Q03",
    "objectId": "S05_OBJ_03",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "1377년 청주 흥덕사에서 인쇄된 현존 세계 최고(最古)의 금속활자본 책의 이름은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "직지심체요절"
      },
      {
        "label": "B",
        "text": "상정고금예문"
      },
      {
        "label": "C",
        "text": "구텐베르크 성서"
      },
      {
        "label": "D",
        "text": "동의보감"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "직지심체요절은 서양보다 무려 78년 앞선 금속활자 인쇄본으로 현재 프랑스 국립도서관에 소장되어 있습니다."
  },
  {
    "quizId": "S05_Q04",
    "objectId": "S05_OBJ_04",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "고려 개성에 있는 현릉에서 출토된, 통천관을 쓴 고려 시조의 실물 청동 좌상은 누구의 모습인가?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "태조 왕건"
      },
      {
        "label": "B",
        "text": "광종"
      },
      {
        "label": "C",
        "text": "공민왕"
      },
      {
        "label": "D",
        "text": "성종"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "왕건 청동상은 황제의 복식을 갖춘 모습으로 고려가 외왕내제의 제국 체제를 지향했음을 보여줍니다."
  },
  {
    "quizId": "S05_Q05",
    "objectId": "S05_OBJ_05",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "993년 거란 장수 소손녕과 외교 담판을 벌여 고구려 계승을 인정받고 강동 6주를 획득한 고려의 명재상은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "서희"
      },
      {
        "label": "B",
        "text": "강감찬"
      },
      {
        "label": "C",
        "text": "윤관"
      },
      {
        "label": "D",
        "text": "김부식"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "서희의 담판은 무력 충돌 없이 적을 외교적 논리로 제압하고 영토를 압록강까지 확장한 최고의 외교 승리입니다."
  },
  {
    "quizId": "S05_Q06",
    "objectId": "S05_OBJ_06",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "1019년 거란의 3차 침입 당시 소배압의 10만 대군을 귀주에서 수공과 포위전으로 섬멸한 명장은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "강감찬"
      },
      {
        "label": "B",
        "text": "을지문덕"
      },
      {
        "label": "C",
        "text": "양규"
      },
      {
        "label": "D",
        "text": "최영"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "강감찬 장군의 귀주대첩은 거란의 침략 야욕을 완전히 꺾어 고려-거란-송의 동북아 세력 균형을 확립했습니다."
  },
  {
    "quizId": "S05_Q07",
    "objectId": "S05_OBJ_07",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "고려 말 왜구의 침략을 막기 위해 화통도감 설치를 건의하고 진포대첩에서 화포로 왜선을 격침시킨 과학자는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "최무선"
      },
      {
        "label": "B",
        "text": "장영실"
      },
      {
        "label": "C",
        "text": "이순지"
      },
      {
        "label": "D",
        "text": "문익점"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "최무선은 중국 상인 이원에게서 염초 제조 비법을 배워 독자적 화약을 국산화하고 세계 최초의 함포 해전을 승리로 이끌었습니다."
  },
  {
    "quizId": "S05_Q08",
    "objectId": "S05_OBJ_08",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "고려 말 원나라 사신으로 갔다가 붓두껍에 목화씨를 숨겨와 온 백성의 의생활을 혁신한 인물은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "문익점"
      },
      {
        "label": "B",
        "text": "정몽주"
      },
      {
        "label": "C",
        "text": "이색"
      },
      {
        "label": "D",
        "text": "정도전"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "문익점과 정천익의 목화 보급은 추위에 떨던 백성들에게 따뜻한 무명옷과 솜이불을 제공한 위대한 혁신이었습니다."
  },
  {
    "quizId": "S05_Q09",
    "objectId": "S05_OBJ_09",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "원나라 기철 일파를 숙청하고 쌍성총관부를 공격해 철령 이북의 영토를 되찾은 고려의 반원 개혁 군주는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "공민왕"
      },
      {
        "label": "B",
        "text": "충선왕"
      },
      {
        "label": "C",
        "text": "우왕"
      },
      {
        "label": "D",
        "text": "광종"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "공민왕은 노국대순공주와의 사랑으로도 유명하며 신돈을 등용해 전민변정도감을 설치하고 권문세족을 개혁하려 했습니다."
  },
  {
    "quizId": "S05_Q10",
    "objectId": "S05_OBJ_10",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "단군신화를 비롯하여 고대의 불교 설화와 향가 14수를 수록하여 민족의 자주성을 드높인 승려 일연의 저서는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "삼국유사"
      },
      {
        "label": "B",
        "text": "삼국사기"
      },
      {
        "label": "C",
        "text": "동국이상국집"
      },
      {
        "label": "D",
        "text": "제왕운기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "일연의 삼국유사는 김부식의 삼국사기와 함께 한국 고대사 연구의 양대 원천 자료입니다."
  },
  {
    "quizId": "S05_Q11",
    "objectId": "S05_TRAP_01",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "1446년 조선 세종 대에 반포된 백성을 가르치는 바른 소리는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "훈민정음"
      },
      {
        "label": "B",
        "text": "직지심체요절"
      },
      {
        "label": "C",
        "text": "용비어천가"
      },
      {
        "label": "D",
        "text": "팔만대장경"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "훈민정음은 조선시대 창제된 글자입니다. 고려 유물이 아닙니다!"
  },
  {
    "quizId": "S05_Q12",
    "objectId": "S05_TRAP_02",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "부여 능산리에서 출토된 봉황과 용 장식의 백제 걸작 금속공예품은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "백제 금동대향로"
      },
      {
        "label": "B",
        "text": "청자 매병"
      },
      {
        "label": "C",
        "text": "상감 분청"
      },
      {
        "label": "D",
        "text": "천마총 금관"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "금동대향로는 삼국시대 백제 유물입니다!"
  },
  {
    "quizId": "S05_Q13",
    "objectId": "S05_TRAP_03",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "신석기시대 모래땅에 꽂아두던 뾰족한 바닥의 그릇은?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "빗살무늬 토기"
      },
      {
        "label": "B",
        "text": "상감청자"
      },
      {
        "label": "C",
        "text": "백자"
      },
      {
        "label": "D",
        "text": "가야토기"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "빗살무늬 토기는 신석기시대 유물입니다!"
  },
  {
    "quizId": "S05_Q14",
    "objectId": "S05_TRAP_04",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "1919년 민족대표 33인이 태화관에서 낭독하고 탑골공원에서 만세를 외친 선언서는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "기미독립선언서"
      },
      {
        "label": "B",
        "text": "훈민정음"
      },
      {
        "label": "C",
        "text": "시무 10조"
      },
      {
        "label": "D",
        "text": "서희 담판서"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "기미독립선언서는 일제강점기 3.1운동의 문서입니다!"
  },
  {
    "quizId": "S05_Q15",
    "objectId": "S05_TRAP_05",
    "stageId": "STAGE_05",
    "timeLimitSeconds": 80,
    "questionText": "1897년 고종이 황제 즉위식을 거행하며 제작한 대한제국의 황제 옥새는?",
    "quizType": "MULTIPLE_CHOICE",
    "options": [
      {
        "label": "A",
        "text": "대한국새"
      },
      {
        "label": "B",
        "text": "고려국새"
      },
      {
        "label": "C",
        "text": "팔만대장경"
      },
      {
        "label": "D",
        "text": "사인검"
      }
    ],
    "correctAnswer": "A",
    "explanationText": "대한국새는 대한제국 시기 유물입니다!"
  }
];

export const STAGE_05_CRAFTING: CraftingRecipe = {
  "gimmickId": "GIMMICK_05",
  "stageId": "STAGE_05",
  "materials": {
    "magnet": {
      "materialId": "S05_MAT_MAGNET",
      "name": "청자 가마터 자철석",
      "crypticHint": "가마 속 고온을 견디며 비색 유약을 빚어내던 점토 더미 아래 검은 자철석 원석을 찾아라.",
      "type": "MAGNET",
      "collected": false
    },
    "cord": {
      "materialId": "S05_MAT_CORD",
      "name": "대장경 결속용 마포줄",
      "crypticHint": "8만 대장경 경판들을 뒤틀리지 않게 묶어 보관하던 질긴 마포 밧줄을 회수하라.",
      "type": "CORD",
      "collected": false
    },
    "rod": {
      "materialId": "S05_MAT_ROD",
      "name": "금속활자 판목 조판 황동대",
      "crypticHint": "직지심체요절을 인쇄하기 위해 활자들을 일렬로 고정하던 긴 황동 막대를 찾아라.",
      "type": "ROD",
      "collected": false
    }
  },
  "craftedToolName": "자석 청동 인양구",
  "narrowGapKeyDesc": "해인사 장경판전 판가 최하단 환기 통풍구 쇠창살 틈에 떨어진 고려시대의 열쇠",
  "isCrafted": false,
  "isKeyRetrieved": false
};
