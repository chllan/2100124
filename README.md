# 🐱在看🦢在鬧｜好友花朵圖鑑

這是一個新的獨立專案，不是舊「花花小世界」的更新檔。
圖卡及花籍資料以原花花小世界 GitHub 最新版本（2026-12-27，commit 3f4a36f）為準，已核對 655 種花：624 張內嵌圖卡＋31 張額外顯示圖卡（另保留 5 張歷史 JPG 檔）。花名更正、品級、近期新增清單與共用辨識修正同步更新。好友名單與所有持有紀錄均已清空，舊網站不會受到影響。

## 第一步：建立新的 GitHub 網站

1. 在 GitHub 登入你的帳號 chllan。
2. 右上角「＋」→ New repository。
3. Repository name 輸入 **cat-goose**（請照這個名稱設定，已預先寫入所有程式）。
4. 選 Public（免費 GitHub Pages 會公開網站及好友收藏資料），Create repository。
5. 解壓本檔案；在新 repository 按 uploading an existing file（或 Add file → Upload files）。
6. 將解壓後的所有檔案與 flower-card-images 資料夾上傳到根目錄，必須保留資料夾結構。不要直接上傳 ZIP，不要再包一層資料夾。
7. Commit changes。
8. Settings → Pages → Build and deployment → Source 選 Deploy from a branch，Branch 選 main，路徑選 /(root)，Save。
9. 等待網站發布，網址預計為 https://chllan.github.io/cat-goose/ 。

## 第二步：啟用直接公開更新及倉庫辨識修正

請使用搭配的「獨立後端」壓縮檔，按照其中的「設定步驟.txt」建立全新的 Worker、D1 資料庫及限定新 repository 的 GitHub Secret。

新站前端已預填 https://cat-goose-garden.chenyilan1202.workers.dev ，對應你的舊 workers.dev 子網域以及新 Worker 名稱 cat-goose-garden。如果 Cloudflare 顯示的網址不同，只要修改 public-corrections-config.js 的 URL 字串再 Commit。網址後面不要附加 /corrections 或 /collection，且不要填成舊站的 Worker。

未完成後端設定前，花名與圖卡仍可瀏覽；公開更新及公開倉庫修正則不能同步。

## 第三步：建立好友

1. 網站左上方「管理與工具」→「管理員登入」。
2. 貼上只授權新 repository 的 GitHub 管理權杖（Contents: Read and write）。
3. 進入「更新好友」→「好友管理」。
4. 使用「新增好友」，或「批次建立新好友」，每行貼上一個遊戲帳號。
5. 新好友會在搜尋好友和更新花冊頁出現。管理員也可沿用 LINE 留言快速更新或匯入備份（請勿把舊站的備份匯入，除非你真的需要複製舊好友）。

## 好友怎麼更新

打開「更新花冊」→ 選擇自己的已建立遊戲帳號 → 搜尋花名、選取近期花花，或一次貼上多個花名 → 發布更新。
不用登入、不用審核碼、不必等管理員通過。每次最多 8 個帳號、100 種花。已經擁有的花會自動略過。
送出成功後直接更新新 repository 的共用資料。其他朋友重新整理或等待網頁下一次同步（通常一分鐘內）即可看到。
匿名使用者只能新增既有好友的已知花種，不能刪除、改名、新增正式花種或建立新的帳號；這些仍由管理員操作。
沒有好友專屬身分驗證，所以任何訪客都可以選擇已建立的帳號新增資料。只應分享給信任的人；誤加的持有紀錄可由管理員刪除。

## 加入 iPhone 主畫面

使用 Safari 開啟新網址 → 分享 → 加入主畫面。預設名稱「🐱在看🦢在鬧」，圖示是你提供的貓與鵝圖片。
如果之前曾把同網址加入主畫面，請移除舊捷徑並重新加入，以更新名稱／圖示。

## 重要

- 不要替換舊 flower-world 專案、舊 Worker 或舊 D1。
- 前端沒有內嵌 GitHub token 或其他秘密。
- 公開收藏提交直接寫入新的 flower-shared-data.json；倉庫辨識修正則使用新 D1。
- 已同步原站 GitHub 圖卡與 500 筆共用辨識修正，並更新圖卡清單索引；舊 Worker D1 獨有的後續紀錄未搬移。
- 程式已做語法及資源完整性檢查，後端已用模擬 GitHub / D1 測試提交、去重、併發及倉庫修正。尚未實際部署到你的 GitHub 或 Cloudflare，也未在真實 iPhone Safari 上驗證。
