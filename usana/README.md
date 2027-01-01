# 유사나 고객 관리 (PWA)

폰에서 쓰는 고객 관리 앱. 데이터는 폰 브라우저(IndexedDB) 안에만 저장된다.

## 개발
```bash
npm install
npm run dev
```

## 배포 (GitHub Pages)
```bash
npm run build:site
```
빌드 결과가 저장소의 `crm/` 폴더에 들어간다. main 브랜치에 합치면
https://gkes1211-hash.github.io/kang/crm/ 에서 열린다.

## 유사나 제품 목록 갱신
유사나 코리아 쇼핑몰 제품 목록(JSON)을 받아서:
```bash
python3 scripts/make_catalog.py <제품목록.json> src/data/usanaCatalog.ts
```
