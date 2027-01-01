# 유사나 코리아 쇼핑몰 제품 목록(JSON)을 앱용 src/data/usanaCatalog.ts로 바꾸는 스크립트
# 사용: python3 scripts/make_catalog.py <제품목록.json> src/data/usanaCatalog.ts
import json, sys
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src))
CAT = {'ESS':'필수 영양','OPT':'맞춤 영양','DIET':'체중 관리·식사','CELAVIVE':'셀라비브 스킨케어','H&B':'헤어·바디',
       'ORAL':'구강·생활','CLASSIC':'음료·클래식','ENERGY':'에너지 음료','UNI':'기타','MISC':'기타','USANA':'기타'}
UNIT = {'tablets':'정','capsules':'캡슐','packets':'포','sticks':'스틱','milliliters':'ml','gram':'g','servings':'회분','items':'개','quantity':'개'}
# 이름에 들어간 말 → 관심사 태그 제안 (병명 없음, 나중에 앱에서 고칠 수 있음)
TAGS = [
  (['헬스팩','셀센셜즈'], ['피로·활력','면역','항산화']),
  (['프로바이오틱','화이버지','알로엔즈','곡물 효소','마이크로바이옴'], ['장 건강']),
  (['바이오메가','써큘레이트','혈압 건강'], ['혈행']),
  (['프로후라바놀'], ['항산화','혈행']),
  (['마그네칼','비타민D','프로코사','뼈·관절'], ['뼈·관절']),
  (['비전엑스','눈 건강'], ['눈 건강']),
  (['코퀴논','E-프라임','옵티마이저','항산화'], ['항산화']),
  (['폴리 C','부스터 C'], ['항산화','면역']),
  (['프로글루카뮨','면역 건강'], ['면역']),
  (['뉴트리밀','메타볼리즘','체지방'], ['체중 관리']),
  (['코어 아미노','피지 에너지','액티브 미네랄','에너지 부스터'], ['피로·활력']),
  (['셀라비브','배리어 밤','레스큐 세럼','카밍 클렌저','수딩 모이스처','프로텍티브 데이','엑스폴레이팅','리서페이싱','컨디셔닝 메이크업'], ['피부']),
]
KNOWN_DAYS = {'100': 28}  # 헬스팩: 56포, 1일 2포 (제품 안내서 20쪽)
rows = []
for x in d:
    pc = (x.get('pcPrice') or {}).get('price')
    vol = (x.get('price') or {}).get('volume') or 0
    if not pc or vol <= 0: continue          # 브로셔·굿즈·기부·가격 없는 항목 제외
    if (x.get('warehouse') or {}).get('isDiscontinued'): continue
    name = x['productDescription']['name'].strip()
    uid = x.get('usanaId') or ''
    num = uid.split('.')[0] if uid else ''
    code = (x.get('productCategory') or {}).get('name')
    cat = CAT.get(code, '기타') if code else ('마이헬스팩' if name.startswith('[마이헬스팩]') else '기타')
    cnt = x.get('productQuantityCount'); tag = (x.get('productQuantityCountTranslationTag') or '').split('.')
    unit = UNIT.get(tag[-2] if len(tag) >= 2 else '', '')
    size = ''
    if cnt and unit and not (unit == '개' and cnt <= 1):
        size = f"{int(cnt) if float(cnt).is_integer() else cnt}{unit}"
    tags = []
    for keys, ts in TAGS:
        # [마이헬스팩] 묶음은 이름에 '헬스팩'이 들어가도 헬스팩 태그를 받지 않음
        keys = [k for k in keys if not (k == '헬스팩' and name.startswith('[마이헬스팩]'))]
        if any(k in name for k in keys):
            for t in ts:
                if t not in tags: tags.append(t)
    retail = (x.get('retailPrice') or {}).get('price')
    rows.append({'productNumber': num, 'name': name, 'category': cat, 'price': int(pc),
                 'retailPrice': int(retail) if retail else None, 'points': int(vol), 'unitSize': size,
                 'daysPerUnit': KNOWN_DAYS.get(num, 0), 'interestTags': tags})
rows.sort(key=lambda r: (r['category'], r['name']))
with open(out, 'w') as f:
    f.write('// 유사나 코리아 온라인 쇼핑몰 제품 목록 (2027.01.01 기준 가격). 가격은 멤버십 가격, retailPrice는 소비자가.\n')
    f.write('// 관심사 태그는 제품 이름을 보고 붙인 제안이며, 기능성 문구·1일 섭취량은 비어 있음 (라벨 확인 후 입력).\n')
    f.write('// daysPerUnit 0 = 1통 섭취 기간 미확인 (처음 구매 기록 때 입력)\n')
    f.write('export const USANA_CATALOG_DATE = \'2027.01.01\';\n\n')
    f.write('export interface CatalogItem { productNumber: string; name: string; category: string; price: number; retailPrice: number | null; points: number; unitSize: string; daysPerUnit: number; interestTags: string[] }\n\n')
    f.write('export const USANA_CATALOG: CatalogItem[] = ' + json.dumps(rows, ensure_ascii=False, indent=1) + ';\n')
print(len(rows))
import collections; print(collections.Counter(r['category'] for r in rows))
print(sum(1 for r in rows if not r['interestTags']), 'without tags')
