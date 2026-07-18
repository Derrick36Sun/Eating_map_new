# 食物地圖 Food Map

輸入想吃的食物(例如「義大利麵」),依你目前的瀏覽器定位搜尋附近店家,並在地圖上標註、依 Google 評分與評論數排序,附上簡易統計摘要(評分、評論數、價位、營業狀態、地址、熱門評論摘錄)。

## 技術架構

- **前端**:Next.js (App Router) + React + Tailwind CSS,地圖使用 [`@vis.gl/react-google-maps`](https://github.com/visgl/react-google-maps)。
- **後端**:Next.js API route (`src/app/api/search/route.ts`),伺服器端呼叫 Google Places API (New) 的 Text Search,避免把敏感金鑰暴露在瀏覽器。
- **定位**:僅使用瀏覽器 Geolocation API,不需使用者手動輸入地址。
- **排序**:`src/lib/scoring.ts` 用類似 IMDB Top 250 的貝氏加權平均,綜合評分與評論數,評論數太少的店家分數會被拉向整體平均,避免「5 顆星但只有 2 則評論」蓋過「4.6 顆星、400 則評論」的店家。使用者也可切換純評分 / 純評論數排序。

## 事前準備:Google API 金鑰

需要一組 Google Cloud 專案,啟用以下兩個 API:

1. **Maps JavaScript API**(前端顯示地圖用)
2. **Places API (New)**(後端搜尋店家用)

建議申請兩把金鑰並分別限制:

| 金鑰 | 用途 | 建議限制 |
| --- | --- | --- |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | 瀏覽器載入地圖 | HTTP referrer 限制為你的網域 / `localhost:3000` |
| `GOOGLE_PLACES_API_KEY` | 伺服器呼叫 Places API | API 限制為「Places API (New)」,可再加 IP 限制 |

## 本機開發

```bash
npm install
cp .env.local.example .env.local
# 編輯 .env.local,填入上面兩把金鑰
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000),輸入食物名稱、按下「搜尋附近店家」,瀏覽器會請求定位權限,接著顯示地圖標註與排序後的店家列表。

## 部署

此專案是標準 Next.js App Router 專案,可直接部署到 [Vercel](https://vercel.com/new):

1. 將專案推上 GitHub,於 Vercel 匯入該 repo。
2. 在 Vercel 專案設定的 Environment Variables 中新增 `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` 與 `GOOGLE_PLACES_API_KEY`。
3. 記得把 Maps JavaScript API 金鑰的 HTTP referrer 限制加上正式網域(例如 `https://your-app.vercel.app/*`)。
