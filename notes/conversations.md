# R34 開發紀錄 · Design conversations

[成品](https://banban1601.github.io/skyline-r34/) · [互動比較](https://banban1601.github.io/skyline-r34/process.html?lang=zh) · [English case study](https://banban1601.github.io/skyline-r34/process.html?lang=en)

我最初想做一個可以慢慢欣賞 R34 嘅網站。一路試用，我開始留意幾件更具體嘅事。第一下碌落去架車有冇跳位？車身反射嘅光係咪跟住鈑件走？坐入駕駛席，見到嘅仲係咪相入面嗰架車？

以下係我同 ChatGPT 討論網站時嘅節錄。引文來自我嘅要求，整理過標點、空格同少量口語重複。回應部分按實際改動重述，保留技術取捨同檢查方法。英文版可以喺互動頁切換。

## 01　由車型鑑賞到產品體驗

> 我想將呢個網站改成一個，like 賣車或者一個 product 嘅網站啦。

**方向**　我提到 Porsche 嘅車款頁面，想訪客睇完架車之後可以做選擇。

**回應**　首頁帶人由尾燈行到駕駛席。配置器用同一個車色選擇連接展廳、公路畫面同購車查詢。查詢只會產生草稿，收件人由訪客自己填。

**點驗證**　揀 Midnight Purple，轉去公路畫面再打開查詢，睇吓三個位置有冇保留同一隻顏色。用「儲存配置」後重新載入，可以再次檢查選擇。

[配置器](../src/studio.js) · [車色與查詢草稿](../src/purchase.js)

## 02　想要產品感，亦想睇得明副引擎

> 啱啱嗰啲 technical 同埋 informational 嘅細節你都仲係可以保留嘅。

**回應**　保留完整規格，另外將兩組數字變成一個可以親手試嘅問題。最大扭力同最大馬力係咪同時出現？

**點驗證**　用滑桿由 4,400 rpm 拉到 6,800 rpm，睇扭力由峰值回落，馬力繼續上升。中間嘅曲線用三次 Hermite 插值，實測數據只可以由真車測試取得。網站亦有標明模擬性質。

[引擎模型](../src/rb26.js) · [峰值測試](../tests/motion.mjs)

## 03　「時代感」點樣試得出？

> 我覺得佢唔夠時代感，你覺得點樣先叫有時代感？
>
> The animation of the move of camara is not smooth.

**回應**　將主觀感覺拆成幾個可以重複試嘅動作。慢慢碌，突然停，再向上碌。相機要跟手，轉向時唔跳位。程式按經過時間計算臨界阻尼反應，另用連續嘅路徑控制環繞角度同推近速度。

**點驗證**　自動測試以 30、60、90、120、144 Hz 模擬時間步長，核對收斂、反向移動同接點兩邊嘅速度。呢個係數值測試，實際播放速度會受裝置影響。

[鏡頭運動](../src/camera/motion.js) · [路徑](../src/camera/path.js) · [互動曲線](https://banban1601.github.io/skyline-r34/process.html?lang=zh#motion)

## 04　文字幾時入場？

> 我想我向下碌嘅時候，啲字會有 animation 咁樣 show 出嚟。

**回應**　由標籤、標題到內文分批出現。標題按實際排版切行，因為中英文同一個意思未必佔相同行數。支援系統「減少動態效果」設定。

**點驗證**　將畫面收窄再切換語言，留意長標題嘅換行。開啟減少動態效果，再睇一次文字有冇保留。

[文字動畫](../src/type-motion.js)

## 05　封面同 3D 之間有一個斷位

> the transition from the first image to the 3D model not smooth enough and the reflection of lights in 3D model not good as in the image.

**回應**　由同一個取景開始，再等鏡頭轉動。重設車身肩線嘅長條高光、尾燈同地面反射。裝置無法使用 WebGL 時，用同一路徑渲染嘅圖片接手。

**點驗證**　拖動對比圖，睇尾翼、車門肩線同泵把下面嘅地面。由頁頂慢碌嗰陣，留意後輪位置有冇突然改變。

[舊版與新版光影](https://banban1601.github.io/skyline-r34/process.html?lang=zh#light) · [車身著色器](../src/camera/body.frag) · [後備畫面](../src/camera/samples.js)

## 06　同一個座艙，兩種樣？

> 我想你將條片嗰個內部整到好似嗰幅相咁 detail 咁靚。

**回應**　對照圖集同原片後，搵到白底錶、MOMO 軚盤同藍色波棍三處差異。新版用圖集中嘅座艙、波棍同座椅做材質，再加入獨立活動嘅紅針、錶圈、玻璃反光同景深。先修正波棍背後嘅重影同錶面數字間距，再更新十秒短片、六秒循環預覽同主片。

**點驗證**　主片每秒 24 格。替換第 14 至 20 秒共 144 格，核對其餘 624 格同兩段配樂。下圖係同一時間點嘅前後版本。

| 初版 | 完成版 |
| --- | --- |
| ![初版座艙](../public/process/before-wide.webp) | ![完成版座艙](../public/process/after-wide.webp) |

[逐鏡比較](https://banban1601.github.io/skyline-r34/process.html?lang=zh#cabin) · [渲染程式](../tools/cabin/scene.cpp) · [音畫核對程式](../tools/cabin/verify.mjs)

## 發佈前整理

> 裏面除咗個網站之外，再加埋記錄低我點樣寫成呢個網站嘅。

將過程放入獨立雙語頁，保留成品原有嘅瀏覽節奏。將素材路徑改為支援 GitHub Pages 子目錄，再用測試檢查頁面、影片同後備畫面。公開版只收錄同設計同開發直接有關嘅對話。

主片剪接完成後，GitHub 網頁版再用兩次編碼壓縮到 9.44 MB。全片保留 768 格、1920 × 816 解像度同 24 fps，AAC 配樂直接沿用。上面第 06 節嘅逐格比較係剪接母版嘅結果。

我提出方向、參考、試用意見同驗收重點。ChatGPT 協助設計、編程、製作圖像、渲染同測試。三維車模由 Ddiaz Design 製作，完整署名見[素材紀錄](../public/models/CREDITS.txt)。
