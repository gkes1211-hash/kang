// 유사나 코리아 온라인 쇼핑몰 제품 목록 (2027.01.01 기준 가격). 가격은 멤버십 가격, retailPrice는 소비자가.
// 관심사 태그는 제품 이름을 보고 붙인 제안이며, 기능성 문구·1일 섭취량은 비어 있음 (라벨 확인 후 입력).
// daysPerUnit 0 = 1통 섭취 기간 미확인 (처음 구매 기록 때 입력)
export const USANA_CATALOG_DATE = '2027.01.01';

export interface CatalogItem { productNumber: string; name: string; category: string; price: number; retailPrice: number | null; points: number; unitSize: string; daysPerUnit: number; interestTags: string[] }

export const USANA_CATALOG: CatalogItem[] = [
 {
  "productNumber": "476",
  "name": "바이오 화이트 프레시 치약 선물세트",
  "category": "구강·생활",
  "price": 39200,
  "retailPrice": 43100,
  "points": 8,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "398",
  "name": "유사나 바이오 화이트 프레시 치약",
  "category": "구강·생활",
  "price": 7300,
  "retailPrice": 8000,
  "points": 2,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "476",
  "name": "유사나 바이오 화이트 프레시 치약 (5개)",
  "category": "구강·생활",
  "price": 36500,
  "retailPrice": 40200,
  "points": 10,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "318",
  "name": "유사나 포밍 핸드 워시 (펌프 제외)",
  "category": "구강·생활",
  "price": 8500,
  "retailPrice": 9400,
  "points": 3,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "318",
  "name": "유사나 포밍핸드 워시 (펌프 포함)",
  "category": "구강·생활",
  "price": 9600,
  "retailPrice": 10600,
  "points": 3,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "",
  "name": "[마이헬스팩] 간 건강 팩",
  "category": "마이헬스팩",
  "price": 273000,
  "retailPrice": 300600,
  "points": 102,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "",
  "name": "[마이헬스팩] 눈 건강 팩",
  "category": "마이헬스팩",
  "price": 260700,
  "retailPrice": 287100,
  "points": 98,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "눈 건강"
  ]
 },
 {
  "productNumber": "",
  "name": "[마이헬스팩] 면역 건강 팩",
  "category": "마이헬스팩",
  "price": 283500,
  "retailPrice": 311800,
  "points": 114,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "면역"
  ]
 },
 {
  "productNumber": "",
  "name": "[마이헬스팩] 베스트 옵티마이저 팩",
  "category": "마이헬스팩",
  "price": 278500,
  "retailPrice": 306500,
  "points": 111,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "항산화"
  ]
 },
 {
  "productNumber": "",
  "name": "[마이헬스팩] 뼈·관절 건강 팩",
  "category": "마이헬스팩",
  "price": 143000,
  "retailPrice": 157600,
  "points": 51,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "뼈·관절"
  ]
 },
 {
  "productNumber": "",
  "name": "[마이헬스팩] 에너지 부스터 팩",
  "category": "마이헬스팩",
  "price": 267000,
  "retailPrice": 294000,
  "points": 101,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피로·활력"
  ]
 },
 {
  "productNumber": "",
  "name": "[마이헬스팩] 체지방 클린 팩",
  "category": "마이헬스팩",
  "price": 251500,
  "retailPrice": 276500,
  "points": 99,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "",
  "name": "[마이헬스팩] 혈압 건강 팩",
  "category": "마이헬스팩",
  "price": 295000,
  "retailPrice": 324900,
  "points": 109,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "혈행"
  ]
 },
 {
  "productNumber": "124",
  "name": "E-프라임",
  "category": "맞춤 영양",
  "price": 57000,
  "retailPrice": 62700,
  "points": 19,
  "unitSize": "112캡슐",
  "daysPerUnit": 0,
  "interestTags": [
   "항산화"
  ]
 },
 {
  "productNumber": "120",
  "name": "마그네칼 D",
  "category": "맞춤 영양",
  "price": 36000,
  "retailPrice": 39600,
  "points": 14,
  "unitSize": "112정",
  "daysPerUnit": 0,
  "interestTags": [
   "뼈·관절"
  ]
 },
 {
  "productNumber": "143",
  "name": "부스터 C 600",
  "category": "맞춤 영양",
  "price": 45000,
  "retailPrice": 49500,
  "points": 15,
  "unitSize": "28스틱",
  "daysPerUnit": 0,
  "interestTags": [
   "항산화",
   "면역"
  ]
 },
 {
  "productNumber": "113",
  "name": "비전엑스 디에스",
  "category": "맞춤 영양",
  "price": 47200,
  "retailPrice": 51900,
  "points": 21,
  "unitSize": "28정",
  "daysPerUnit": 0,
  "interestTags": [
   "눈 건강"
  ]
 },
 {
  "productNumber": "109",
  "name": "비타민D",
  "category": "맞춤 영양",
  "price": 22000,
  "retailPrice": 24200,
  "points": 10,
  "unitSize": "56정",
  "daysPerUnit": 0,
  "interestTags": [
   "뼈·관절"
  ]
 },
 {
  "productNumber": "186",
  "name": "써큘레이트 플러스",
  "category": "맞춤 영양",
  "price": 97000,
  "retailPrice": 106700,
  "points": 39,
  "unitSize": "28회분",
  "daysPerUnit": 0,
  "interestTags": [
   "혈행"
  ]
 },
 {
  "productNumber": "111",
  "name": "알로엔즈 플러스",
  "category": "맞춤 영양",
  "price": 68000,
  "retailPrice": 74800,
  "points": 26,
  "unitSize": "56정",
  "daysPerUnit": 0,
  "interestTags": [
   "장 건강"
  ]
 },
 {
  "productNumber": "116",
  "name": "유기농 곡물 효소",
  "category": "맞춤 영양",
  "price": 57000,
  "retailPrice": 62700,
  "points": 22,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "장 건강"
  ]
 },
 {
  "productNumber": "129",
  "name": "이소플라본 플러스",
  "category": "맞춤 영양",
  "price": 38500,
  "retailPrice": 42400,
  "points": 15,
  "unitSize": "56정",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "123",
  "name": "코퀴논 30",
  "category": "맞춤 영양",
  "price": 54500,
  "retailPrice": 60000,
  "points": 21,
  "unitSize": "56캡슐",
  "daysPerUnit": 0,
  "interestTags": [
   "항산화"
  ]
 },
 {
  "productNumber": "130",
  "name": "폴리 C",
  "category": "맞춤 영양",
  "price": 31500,
  "retailPrice": 34700,
  "points": 12,
  "unitSize": "112정",
  "daysPerUnit": 0,
  "interestTags": [
   "항산화",
   "면역"
  ]
 },
 {
  "productNumber": "146",
  "name": "프로글루카뮨",
  "category": "맞춤 영양",
  "price": 65500,
  "retailPrice": 72100,
  "points": 25,
  "unitSize": "56정",
  "daysPerUnit": 0,
  "interestTags": [
   "면역"
  ]
 },
 {
  "productNumber": "108",
  "name": "프로바이오틱",
  "category": "맞춤 영양",
  "price": 36500,
  "retailPrice": 40200,
  "points": 15,
  "unitSize": "14스틱",
  "daysPerUnit": 0,
  "interestTags": [
   "장 건강"
  ]
 },
 {
  "productNumber": "131",
  "name": "프로코사 글루코사민",
  "category": "맞춤 영양",
  "price": 58500,
  "retailPrice": 64400,
  "points": 22,
  "unitSize": "84정",
  "daysPerUnit": 0,
  "interestTags": [
   "뼈·관절"
  ]
 },
 {
  "productNumber": "110",
  "name": "프로후라바놀 C300",
  "category": "맞춤 영양",
  "price": 53500,
  "retailPrice": 58900,
  "points": 24,
  "unitSize": "56정",
  "daysPerUnit": 0,
  "interestTags": [
   "항산화",
   "혈행"
  ]
 },
 {
  "productNumber": "137",
  "name": "프로후라바놀 C300 플러스",
  "category": "맞춤 영양",
  "price": 82000,
  "retailPrice": 90200,
  "points": 37,
  "unitSize": "56정",
  "daysPerUnit": 0,
  "interestTags": [
   "항산화",
   "혈행"
  ]
 },
 {
  "productNumber": "135",
  "name": "헤파실 플러스",
  "category": "맞춤 영양",
  "price": 59500,
  "retailPrice": 65500,
  "points": 25,
  "unitSize": "56정",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "367",
  "name": "레스큐 세럼",
  "category": "셀라비브 스킨케어",
  "price": 64000,
  "retailPrice": 70400,
  "points": 29,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "355",
  "name": "리서페이싱 앰플 세럼",
  "category": "셀라비브 스킨케어",
  "price": 120000,
  "retailPrice": 132000,
  "points": 55,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "366",
  "name": "배리어 밤",
  "category": "셀라비브 스킨케어",
  "price": 48000,
  "retailPrice": 52800,
  "points": 22,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "345",
  "name": "셀라비브 래디언트 페이셜 오일",
  "category": "셀라비브 스킨케어",
  "price": 72000,
  "retailPrice": 79200,
  "points": 31,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "951",
  "name": "셀라비브 리서페이싱 앰플 세럼 프리미엄 팩 (한정판매)",
  "category": "셀라비브 스킨케어",
  "price": 240000,
  "retailPrice": 264000,
  "points": 108,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "348",
  "name": "셀라비브 바이 페이즈 메이크업 리무버",
  "category": "셀라비브 스킨케어",
  "price": 63500,
  "retailPrice": 69900,
  "points": 31,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "339",
  "name": "셀라비브 바이탈라이징 세럼",
  "category": "셀라비브 스킨케어",
  "price": 110000,
  "retailPrice": 121000,
  "points": 57,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "467",
  "name": "셀라비브 스타터 팩",
  "category": "셀라비브 스킨케어",
  "price": 441500,
  "retailPrice": 485700,
  "points": 220,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "358",
  "name": "셀라비브 컨투어링 페이스 앤 넥 크림",
  "category": "셀라비브 스킨케어",
  "price": 102000,
  "retailPrice": 112200,
  "points": 53,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "333",
  "name": "셀라비브 크리미 폼 클렌저",
  "category": "셀라비브 스킨케어",
  "price": 41000,
  "retailPrice": 45100,
  "points": 18,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "347",
  "name": "셀라비브 트리플 액션 아이 크림",
  "category": "셀라비브 스킨케어",
  "price": 90000,
  "retailPrice": 99000,
  "points": 50,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "331",
  "name": "셀라비브 퍼펙팅 토너",
  "category": "셀라비브 스킨케어",
  "price": 65500,
  "retailPrice": 72100,
  "points": 32,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "958",
  "name": "셀라비브 풀 팩 (7종)",
  "category": "셀라비브 스킨케어",
  "price": 531500,
  "retailPrice": 584700,
  "points": 270,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "342",
  "name": "셀라비브 하이드레이팅 시트 마스크",
  "category": "셀라비브 스킨케어",
  "price": 33000,
  "retailPrice": 36300,
  "points": 12,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "369",
  "name": "수딩 모이스처라이저",
  "category": "셀라비브 스킨케어",
  "price": 64000,
  "retailPrice": 70400,
  "points": 29,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "341",
  "name": "엑스폴레이팅 스크럽 마스크",
  "category": "셀라비브 스킨케어",
  "price": 51000,
  "retailPrice": 56100,
  "points": 23,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "368",
  "name": "카밍 클렌저",
  "category": "셀라비브 스킨케어",
  "price": 55000,
  "retailPrice": 60500,
  "points": 22,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "330",
  "name": "컨디셔닝 메이크업 리무버",
  "category": "셀라비브 스킨케어",
  "price": 59500,
  "retailPrice": 65500,
  "points": 29,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "334",
  "name": "프로텍티브 데이 로션",
  "category": "셀라비브 스킨케어",
  "price": 55000,
  "retailPrice": 60500,
  "points": 24,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피부"
  ]
 },
 {
  "productNumber": "242",
  "name": "액티브 미네랄 드링크 믹스",
  "category": "에너지 음료",
  "price": 54500,
  "retailPrice": 60000,
  "points": 16,
  "unitSize": "28스틱",
  "daysPerUnit": 0,
  "interestTags": [
   "피로·활력"
  ]
 },
 {
  "productNumber": "158",
  "name": "피지 에너지 드링크",
  "category": "에너지 음료",
  "price": 63000,
  "retailPrice": 69300,
  "points": 22,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피로·활력"
  ]
 },
 {
  "productNumber": "909",
  "name": "마이크로바이옴 나혼자 팩 (1인 기준)",
  "category": "음료·클래식",
  "price": 353500,
  "retailPrice": 388900,
  "points": 141,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "장 건강"
  ]
 },
 {
  "productNumber": "909",
  "name": "마이크로바이옴 온가족 팩 (3인 기준)",
  "category": "음료·클래식",
  "price": 969000,
  "retailPrice": 1065900,
  "points": 378,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "장 건강"
  ]
 },
 {
  "productNumber": "909",
  "name": "마이크로바이옴 우리둘 팩 (2인 기준)",
  "category": "음료·클래식",
  "price": 725000,
  "retailPrice": 797500,
  "points": 282,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "장 건강"
  ]
 },
 {
  "productNumber": "224",
  "name": "에프오에스 액티브",
  "category": "음료·클래식",
  "price": 43500,
  "retailPrice": 47900,
  "points": 14,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "178",
  "name": "코어 아미노 드링크",
  "category": "음료·클래식",
  "price": 88000,
  "retailPrice": 96800,
  "points": 35,
  "unitSize": "28회분",
  "daysPerUnit": 0,
  "interestTags": [
   "피로·활력"
  ]
 },
 {
  "productNumber": "201",
  "name": "허브 티 믹스(페퍼민트)",
  "category": "음료·클래식",
  "price": 38000,
  "retailPrice": 41800,
  "points": 12,
  "unitSize": "28스틱",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "210",
  "name": "뉴트리밀 더치 초콜릿 맛",
  "category": "체중 관리·식사",
  "price": 53500,
  "retailPrice": 58900,
  "points": 17,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "211",
  "name": "뉴트리밀 바닐라 맛",
  "category": "체중 관리·식사",
  "price": 53500,
  "retailPrice": 58900,
  "points": 17,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "212",
  "name": "뉴트리밀 스트로베리 맛",
  "category": "체중 관리·식사",
  "price": 53500,
  "retailPrice": 58900,
  "points": 17,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "271",
  "name": "뉴트리밀 액티브 바닐라",
  "category": "체중 관리·식사",
  "price": 83000,
  "retailPrice": 91300,
  "points": 25,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "255",
  "name": "뉴트리밀 액티브 바닐라(14개입, 개별포장)",
  "category": "체중 관리·식사",
  "price": 88000,
  "retailPrice": 96800,
  "points": 22,
  "unitSize": "14포",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "260",
  "name": "뉴트리밀 액티브 웨이 초코렛맛",
  "category": "체중 관리·식사",
  "price": 83000,
  "retailPrice": 91300,
  "points": 25,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "270",
  "name": "뉴트리밀 액티브 초코렛",
  "category": "체중 관리·식사",
  "price": 83000,
  "retailPrice": 91300,
  "points": 25,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "259",
  "name": "뉴트리밀 액티브 초코렛(14개입, 개별포장)",
  "category": "체중 관리·식사",
  "price": 88000,
  "retailPrice": 96800,
  "points": 22,
  "unitSize": "14포",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "218",
  "name": "뉴트리밀 카푸치노 맛",
  "category": "체중 관리·식사",
  "price": 53500,
  "retailPrice": 58900,
  "points": 17,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "147",
  "name": "메타볼리즘 플러스 (Metabolism+)",
  "category": "체중 관리·식사",
  "price": 56000,
  "retailPrice": 61600,
  "points": 22,
  "unitSize": "84정",
  "daysPerUnit": 0,
  "interestTags": [
   "체중 관리"
  ]
 },
 {
  "productNumber": "226",
  "name": "화이버지 플러스",
  "category": "체중 관리·식사",
  "price": 51000,
  "retailPrice": 56100,
  "points": 17,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "장 건강"
  ]
 },
 {
  "productNumber": "122",
  "name": "바이오메가",
  "category": "필수 영양",
  "price": 55500,
  "retailPrice": 61100,
  "points": 17,
  "unitSize": "112캡슐",
  "daysPerUnit": 0,
  "interestTags": [
   "혈행"
  ]
 },
 {
  "productNumber": "101",
  "name": "셀센셜즈 (CellSentials)",
  "category": "필수 영양",
  "price": 109000,
  "retailPrice": 119900,
  "points": 42,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "피로·활력",
   "면역",
   "항산화"
  ]
 },
 {
  "productNumber": "953",
  "name": "유사나 어린이 세트",
  "category": "필수 영양",
  "price": 75500,
  "retailPrice": 83100,
  "points": 25,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "442",
  "name": "유사나 항산화 선물세트",
  "category": "필수 영양",
  "price": 108000,
  "retailPrice": 118800,
  "points": 43,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": [
   "항산화"
  ]
 },
 {
  "productNumber": "105",
  "name": "유사니멀즈",
  "category": "필수 영양",
  "price": 39000,
  "retailPrice": 42900,
  "points": 13,
  "unitSize": "56정",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "100",
  "name": "헬스팩",
  "category": "필수 영양",
  "price": 158000,
  "retailPrice": 173800,
  "points": 60,
  "unitSize": "56포",
  "daysPerUnit": 28,
  "interestTags": [
   "피로·활력",
   "면역",
   "항산화"
  ]
 },
 {
  "productNumber": "313",
  "name": "너리싱 컨디셔너",
  "category": "헤어·바디",
  "price": 23000,
  "retailPrice": 25300,
  "points": 7,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "312",
  "name": "리바이탈라이징 샴푸",
  "category": "헤어·바디",
  "price": 23000,
  "retailPrice": 25300,
  "points": 7,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "311",
  "name": "에너자이징 샤워 젤",
  "category": "헤어·바디",
  "price": 23000,
  "retailPrice": 25300,
  "points": 7,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "950",
  "name": "유사나 바디 세트",
  "category": "헤어·바디",
  "price": 58000,
  "retailPrice": 63800,
  "points": 24,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 },
 {
  "productNumber": "314",
  "name": "퍼밍 바디 너리셔",
  "category": "헤어·바디",
  "price": 35000,
  "retailPrice": 38500,
  "points": 18,
  "unitSize": "",
  "daysPerUnit": 0,
  "interestTags": []
 }
];
