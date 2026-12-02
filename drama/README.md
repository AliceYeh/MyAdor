# 🎬 《雪夜重逢，冷血將軍只對她低頭》AI 短劇專案

YouTube `9:16` 直式現代都市甜寵短劇（10 集 × 60 秒＝10 分鐘合集），全劇採**唯美電影感現代雪夜光影**與**繁體中文（zh-TW）多角色配音**。

---

## 📁 專案目錄結構

```text
drama/
├── drama.code-workspace         # VS Code / Antigravity IDE 專屬工作區設定（酒紅劇院主題色）
├── README.md                    # 專案說明與快速操作指南
├── package.json                 # 一鍵重建中文配音與預覽播放器指令
├── 261201_romance_drama_plan.md # 總製作企劃書、角色設定、配音規格與資產清單
├── ep01_production_pack.md      # 第 1 集開拍素材包（圖生影片 Prompts＋配音表＋YouTube 文案）
├── ep01_subtitles.srt           # 第 1 集繁體中文標準字幕檔（已對齊語音時間碼）
├── ep01_pilot_player.html       # 第 1 集 30 秒中文配音電影預覽器（雙擊即播／可匯出 .webm）
├── ep02_to_ep10_scripts.md      # 第 2～10 集完整 10 分鐘分集劇本與配音總指引
├── ep01_characters/             # 男女主角現代版 9:16 定妝照（臉部一致基準）
├── ep01_storyboard/             # 第 1 集 5 張 9:16 現代雪夜分鏡首幀圖
├── ep01_audio/                  # 第 1 集 5 段繁體中文配音 .wav 音檔
├── scripts/
│   ├── gen_vo.ps1               # Windows 繁體中文三聲線配音合成腳本
│   └── build_player.mjs         # 將分鏡圖＋中文配音封裝進 ep01_pilot_player.html 的建置腳本
└── GEMINI.md                    # Antigravity 專案規則（鎖定角色、純現代畫風與配音規範）
```

---

## 🚀 快速開始

### 1. 在 Antigravity 加入為 Project
在 Antigravity 左側邊欄點 **Projects** → 加入本資料夾 `E:\Alice\MyAdor\drama`，之後在此 Project 下開新對話即可直接讀寫與自動套用 `GEMINI.md` 規則。

### 2. 手動編輯企劃與劇本
雙擊開啟 `drama.code-workspace`（用 VS Code 或 Antigravity IDE），按 `Ctrl+K V` 可開左右即時 Markdown 預覽。

### 3. 預覽與匯出第 1 集 30 秒中文配音成片
用 Chrome 或 Edge 雙擊開啟 `ep01_pilot_player.html`：
- 點擊 **「▶ 播放先導片」** 試看試聽（內含 3 組繁中角色配音＋自動配樂閃避＋即時飄雪特效）。
- 點擊 **「🎬 匯出含配音影片 (.webm)」** 可免額度直接下載 `1080×1920` 影片檔。

### 4. 修改台詞後一鍵重建配音與播放器
修改 `scripts/gen_vo.ps1` 的台詞或 `scripts/build_player.mjs` 的時間碼後，在專案目錄執行：
```powershell
npm run vo            # 重新合成 ep01_audio/*.wav 中文配音
npm run build-player  # 重新封裝 ep01_pilot_player.html
npm run rebuild       # 一次執行配音合成＋重新封裝播放器
```
