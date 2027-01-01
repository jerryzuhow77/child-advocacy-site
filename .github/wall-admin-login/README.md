# 全球守護留言牆 · 管理員自訂登入名稱

此目錄供留言牆原專案整合。官網發布流程排除 .github，合併此目錄無法啟用原站登入。原站保管密碼、會員 ID、公開暱稱、留言及角色。此模組只新增登入名稱，不會授予管理權限。

## 已測範圍

在本目錄執行 `node --test tests/*.mjs`。測試使用 Node 24、記憶體 SQLite、合成帳號與隨機測試密碼，未連線至原站。D1 正式執行環境與原站資料表仍須核對。

## 如何接入原站

1. 先核對資料庫類型、既有登入名稱的正規化規則、名稱空間、會員主鍵、密碼登入條件、身分與角色來源。資料層針對 SQLite 語法及 D1 的 prepare / bind / first / run 介面。若原站使用其他資料庫，請依相同交易條件轉接，勿建立分離身分或另一份會員名單。
2. 建立即時檢視 gpw_principals，僅回傳 id（不可重用的字串主鍵）、can_alias（已啟用且允許設定登入名稱的管理員為 1）、password_ready（可使用站內密碼為 1）。測試範例的 members 與角色欄位僅供展示。使用與正式登入相同的識別碼型別與大小寫規則。
3. 在既有交易式遷移工具中依序套用 server/schema.mjs 的 statements({accountTable,loginColumn})。兩個參數來自伺服器的固定設定，指既有會員表及其自訂帳號欄位。只在已備份並驗證還原的測試副本操作，遷移只執行一次。與原帳號不得重名，新註冊或改名時也不可搶占別名。若存在多張登入名稱表或其他名稱正規化規則，需對所有來源延伸約束。原帳號不可重用 ID，刪除帳號時同步執行原站的資料清理規則。
4. 透過 server/install.mjs 掛載 handleSelf 至回傳的 path。origin 為正式 HTTPS 原站，db 是既有資料庫連線，schema 傳入第三步的設定。identity(request) 只信任伺服器目前登入狀態，傳回 id、active、canModerate、canSetOwnAlias。authorizeChange(request, actor) 僅在原站驗證重新認證、CSRF、限流後回傳 true。模組將 JSON 限制在 1 KiB 內，並沿用帳號異動通知、稽核、工作階段撤銷及防快取規則。
5. 原密碼登入入口在限流後使用 lookupForPassword(輸入名稱)。resolveOriginal 由原登入服務提供，回傳 {id} 或 null。原名稱與 Email 優先。候選 ID 只用來找原帳號，登入仍必須驗原密碼、停權、角色、多因素驗證及共用的帳號限流，採一致登入失敗提示。簽發工作階段之前須再次 await candidate.stillValid()，結果不為 true 則中止。查無帳號時仍沿用原站的失敗處理。不能把別名查詢當成登入或對外公開的帳號查找 API。
6. 在審核中心的「我的帳號」區呼叫 client/install.mjs 的 install(panel,{verifyOwner,requestHeaders})。verifyOwner 啟動原站本人驗證流程，完成才回傳 true。requestHeaders(method) 由原站提供當次防偽及重新驗證用的標頭。勿將任何密碼或金鑰交給外掛或放入前端程式。
7. 在隔離的原站測試帳號驗收改名、新名稱登入、舊名稱失效、Email 登入、密碼錯誤、搶名、撤權、角色與待審清單不變，再啟用正式版本。回退時先停用表單及變更端點，恢復原登入查找，保留原 Email 登入及稽核資料，不清空帳號。

本版預設登入名稱為 4 至 32 字元，英文字母開頭，可用英數、點、底線及連字號，英文字母大小寫視為相同。這是可調整的模組設定，尚未確認原站的規則。
