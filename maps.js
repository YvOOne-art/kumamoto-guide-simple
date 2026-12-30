// 五大場館手繪童趣場內地圖、建議動線與必看表演資料模組

export const PARK_GUIDES = [
  {
    id: 'htb',
    tabLabel: '🏰 豪斯登堡',
    dayTag: 'Day 8｜01/19 (二)',
    title: '豪斯登堡 Huis Ten Bosch 場內地圖與 95cm 米飛兔攻略',
    subtitle: '開放 10:00–21:00｜羅蕾萊酒店步行 5–7 分鐘入園｜冬季星光燈飾節',
    officialMapUrl: 'https://www.huistenbosch.co.jp/map/',
    officialMapLabel: '開啟豪斯登堡官方 PDF 地圖',
    mapQuery: 'ハウステンボス 長崎県佐世保市',
    parkingQuery: 'ハウステンボス 駐車場',
    hasHtbDetail: true,
    shows: [
      { time: '10:00–21:00', name: '🐰 米飛兔迎賓藝廊抱抱合照', note: '建議開園上午優先排隊，等候時間最短！全齡無限制。' },
      { time: '約 11:15', name: '🎺 園區花車遊行', note: '玩完帆船與小飛機後順路觀看，氣氛歡樂超適合拍照。' },
      { time: '18:45–20:00', name: '✨ 冬季光之王國燈海＋水舞秀', note: '必搭夜間點燈版三層樓天空旋轉木馬（90cm+），看完散步回羅蕾萊泡溫泉！' },
    ],
    routeSteps: [
      { step: '①', title: '入國口 ➔ 衝米飛兔夢幻小鎮（10:00–11:30）', desc: '飯前先搭「帆船之旅」（轉速快切忌飯後玩）＋「機長叔叔小飛機」➔ 迎賓藝廊合照 ➔ 11:15 看遊行。' },
      { step: '②', title: '米飛夢幻繪本 ＋ 提早午餐（11:30–13:15）', desc: '全室內立體繪本拍照（9M 嫩嬰 OK）➔ 12:00 前至 Everyday Celebration Kitchen 吃米飛餐（備案：高塔城 1F Pinoccio）。' },
      { step: '③', title: '室內暖氣放電 ／ 回羅蕾萊午睡（13:30–15:30）', desc: '玩「奇幻森林（Kids World）」＋「光之幻想城」（跳過限 6 歲運動幻想）；幼童與嫩嬰可步行 5 分鐘回飯店小睡。' },
      { step: '④', title: '運河遊船 ＋ 下午茶（15:30–17:30）', desc: '搭運河遊船、逛巧克力伯爵館與泰迪熊王國，在 Holiday Picnic Cafe 吃米飛吉拿棒。' },
      { step: '⑤', title: '高塔城夜景晚餐 ＋ 夜間木馬收尾（17:30–20:00）', desc: '高塔城 1F Elmarso 晚餐 ➔ 夜間點燈三層天空旋轉木馬 ＋ 冬季星光燈海。' },
    ],
    tips: '大孩子（11 歲、7 歲）可在下午分組去挑戰限 100cm+ 的「深海任務 XSense Ride」、「新世紀福音戰士 8K」與限 110cm+ 的「天空鐵道雲霄飛車」。',
    svgMap: `
      <svg viewBox="0 0 640 370" class="park-svg" role="img" aria-label="豪斯登堡場內動線示意圖">
        <rect width="640" height="370" rx="20" fill="#FFFDF7" />
        <!-- Canal Water -->
        <path d="M 35 190 Q 170 215 310 185 T 610 195 L 610 232 Q 460 220 310 225 T 35 228 Z" fill="#CBEAF7" />
        <text x="315" y="213" text-anchor="middle" font-size="11" fill="#2E6B8A" font-weight="700">🚤 運河遊船航道（推車＆9M 嫩嬰友善）</text>

        <!-- Dashed Suggested Route -->
        <path d="M 92 315 C 92 250, 155 155, 225 118 C 295 85, 365 92, 415 115 C 470 140, 515 160, 530 278 C 460 322, 345 318, 255 292" fill="none" stroke="#EE6B2F" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/>

        <!-- Hotel Lorelei & Entrance -->
        <g transform="translate(22,282)">
          <rect width="142" height="66" rx="14" fill="#FDECC8" stroke="#D99B26" stroke-width="2"/>
          <text x="71" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#7A4F01">🏨 羅蕾萊酒店 ⇄ 入國口</text>
          <text x="71" y="42" text-anchor="middle" font-size="10.5" fill="#7A4F01">步行 5–7 分鐘入園</text>
          <text x="71" y="56" text-anchor="middle" font-size="10" fill="#9A6700">下午可回房午睡再入園</text>
        </g>

        <!-- 1. Miffy Wonder Square -->
        <g transform="translate(110,24)">
          <rect width="218" height="126" rx="18" fill="#FFF1E6" stroke="#EE6B2F" stroke-width="2.5"/>
          <circle cx="22" cy="22" r="13" fill="#EE6B2F"/><text x="22" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">1</text>
          <text x="42" y="26" font-size="13.5" font-weight="800" fill="#C4410A">🐰 米飛兔夢幻小鎮（主場）</text>
          <text x="16" y="48" font-size="11" fill="#4A3F35">• 帆船之旅（90cm+／飯前先玩！）</text>
          <text x="16" y="65" font-size="11" fill="#4A3F35">• 機長叔叔小飛機（90cm+）</text>
          <text x="16" y="82" font-size="11" fill="#4A3F35">• 迎賓藝廊合照（上午優先排）</text>
          <text x="16" y="99" font-size="11" fill="#4A3F35">• 夢幻繪本（全室內）＋ 米飛餐廳</text>
          <text x="16" y="116" font-size="10.5" font-weight="700" fill="#EE6B2F">★ 10:00–13:00 優先攻略區</text>
        </g>

        <!-- 2. Kids World & Light Fantasia -->
        <g transform="translate(348,28)">
          <rect width="265" height="120" rx="18" fill="#EAF6FF" stroke="#4A89BD" stroke-width="2.5"/>
          <circle cx="22" cy="22" r="13" fill="#4A89BD"/><text x="22" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">2</text>
          <text x="42" y="26" font-size="13" font-weight="800" fill="#1F5985">✨ 光之幻想城＆奇幻森林</text>
          <text x="16" y="48" font-size="11" fill="#4A3F35">• 奇幻森林 Kids World（室內暖氣）</text>
          <text x="16" y="65" font-size="11" fill="#4A3F35">• 光之幻想城（花／海／宇宙／藝術）</text>
          <text x="16" y="82" font-size="11" fill="#4A3F35">• 11歲＆7歲分組：深海任務／天空鐵道</text>
          <text x="16" y="102" font-size="10.5" font-weight="700" fill="#2E6B8A">★ 13:30–15:30 避風暖氣放電</text>
        </g>

        <!-- 3. Tower City (Food & Night View) -->
        <g transform="translate(432,250)">
          <rect width="186" height="98" rx="16" fill="#FFF7DF" stroke="#E0A11B" stroke-width="2.2"/>
          <circle cx="20" cy="21" r="12" fill="#E0A11B"/><text x="20" y="25" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">3</text>
          <text x="38" y="25" font-size="12.5" font-weight="800" fill="#8A5A00">🍽️ 高塔城美食區</text>
          <text x="14" y="46" font-size="11" fill="#4A3F35">• Pinoccio（窯烤披薩）</text>
          <text x="14" y="63" font-size="11" fill="#4A3F35">• Elmarso（17:30運河晚餐）</text>
          <text x="14" y="82" font-size="10.5" font-weight="700" fill="#B57400">★ 運河夜景＋大團分桌首選</text>
        </g>

        <!-- 4. Sky Carousel & Light Kingdom -->
        <g transform="translate(185,250)">
          <rect width="228" height="98" rx="16" fill="#F3ECFF" stroke="#805AD5" stroke-width="2.2"/>
          <circle cx="20" cy="21" r="12" fill="#805AD5"/><text x="20" y="25" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">4</text>
          <text x="38" y="25" font-size="12.5" font-weight="800" fill="#553C9A">🎠 天空木馬＆光之王國</text>
          <text x="14" y="46" font-size="11" fill="#4A3F35">• 三層天空旋轉木馬（晚上超美！）</text>
          <text x="14" y="63" font-size="11" fill="#4A3F35">• 巧克力伯爵館／白色摩天輪</text>
          <text x="14" y="82" font-size="10.5" font-weight="700" fill="#6B46C1">★ 18:45 點燈水舞完美收尾</text>
        </g>
      </svg>
    `,
  },
  {
    id: 'seadonut',
    tabLabel: '🐬 天草水族館',
    dayTag: 'Day 4｜01/15 (五)',
    title: '天草海中水族館 SEA DONUT 地圖、動線與摸海豚攻略',
    subtitle: '冬季 09:00–17:00（最終入場 16:00）｜日本珍貴的海上漂浮甜甜圈水族館',
    officialMapUrl: 'https://amakusapearl.com/seadonut/',
    officialMapLabel: '開啟天草水族館官方網站',
    mapQuery: 'わくわく海中水族館シードーナツ 熊本県上天草市',
    parkingQuery: 'わくわく海中水族館シードーナツ 駐車場',
    shows: [
      { time: '11:00 / 13:00 / 15:00', name: '🐬 摸海豚互動體驗（イルカふれあいタイム）', note: '每日舉辦、約 15 分鐘、¥500（餵食＋¥300）。各場名額約 30 名，現場排隊無法預約，開演前 15 分截止！建議主攻 13:00 場。' },
      { time: '全天自由觀賞', name: '🌊 海上浮台近看海豚游泳', note: '在連結橋旁的天然海面圍池就能近距離看海豚躍水與互動，9M 嫩嬰也能輕鬆欣賞。' },
    ],
    routeSteps: [
      { step: '①', title: '抵達免費停車場 ➔ 提早吃海景午餐（10:45–12:15）', desc: '因多車＋幼童較難趕 11:00 場，建議先逛 L’isola Terrace 天草、11:00 準時吃 Plate Cafe 披薩與海鹽麵包！' },
      { step: '②', title: '提前排隊報名 13:00 摸海豚場次（12:20–12:45）', desc: '各場開演前 15 分鐘截止報名（約 30 名額），12:30 前先到售票處購買體驗券最穩妥。' },
      { step: '③', title: '參加 13:00 摸海豚互動（13:00–13:20）', desc: '近距離摸海豚並下達手勢看海豚跳躍，小孩最難忘的亮點！' },
      { step: '④', title: '走過海上橋 ➔ 甜甜圈展望船環狀巡禮（13:25–14:25）', desc: '下樓梯進入海中船艙，順時針繞甜甜圈一圈：天草有明海／八代海 ➔ 世界七大洲熱帶魚 ➔ 水母＆爬蟲區（約 45–60 分鐘）。' },
    ],
    tips: '⚠️ 重要親子提醒：船型水族館內部需走樓梯進入、沒有電梯與手扶梯！推車建議寄放入口處，帶 9M 嫩嬰與 2 歲幼童務必使用背巾或牽手。',
    svgMap: `
      <svg viewBox="0 0 640 350" class="park-svg" role="img" aria-label="天草海中水族館 SEA DONUT 館內動線圖">
        <rect width="640" height="350" rx="20" fill="#E9F7FE" />
        <!-- Waves -->
        <path d="M 0 115 Q 80 100 160 115 T 320 115 T 480 115 T 640 115 L 640 350 L 0 350 Z" fill="#C7ECFB" />
        <!-- Land pier on left -->
        <rect x="0" y="0" width="205" height="350" rx="16" fill="#FAF4E6" stroke="#DFD2BE" stroke-width="2" />
        <text x="102" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="#5A4A3A">🅿️ 天草珍珠中心陸地區</text>

        <!-- L'isola Terrace -->
        <g transform="translate(18,52)">
          <rect width="168" height="84" rx="14" fill="#FFF3E0" stroke="#EE6B2F" stroke-width="2"/>
          <circle cx="20" cy="20" r="11" fill="#EE6B2F"/><text x="20" y="24" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">1</text>
          <text x="37" y="24" font-size="12" font-weight="800" fill="#B9410A">🍕 L'isola Terrace</text>
          <text x="12" y="45" font-size="10.5" fill="#4A3F35">步行 1 分鐘｜海景披薩</text>
          <text x="12" y="61" font-size="10.5" fill="#4A3F35">超人氣現烤海鹽麵包</text>
          <text x="12" y="76" font-size="10" font-weight="700" fill="#EE6B2F">★ 11:00 先吃午餐再摸海豚</text>
        </g>

        <!-- Ticket & Entrance -->
        <g transform="translate(18,154)">
          <rect width="168" height="72" rx="14" fill="#FFFFFF" stroke="#4A89BD" stroke-width="2"/>
          <circle cx="20" cy="20" r="11" fill="#4A89BD"/><text x="20" y="24" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">2</text>
          <text x="37" y="24" font-size="12" font-weight="800" fill="#1F5985">🎟️ 售票＆海豚報名處</text>
          <text x="12" y="45" font-size="10.5" fill="#4A3F35">12:30 前先搶 13:00 名額</text>
          <text x="12" y="61" font-size="10" font-weight="700" fill="#C43E2F">⚠️ 推車寄放入口、改用背巾</text>
        </g>

        <!-- Bridge -->
        <rect x="186" y="176" width="118" height="28" rx="6" fill="#E8C99B" stroke="#A67C52" stroke-width="2"/>
        <text x="245" y="194" text-anchor="middle" font-size="11" font-weight="700" fill="#5D4023">跨海聯絡橋 ➔</text>

        <!-- Dolphin Pool -->
        <g transform="translate(226,42)">
          <rect width="194" height="106" rx="18" fill="#FFFFFF" stroke="#1496B7" stroke-width="2.5"/>
          <circle cx="22" cy="22" r="12" fill="#1496B7"/><text x="22" y="26" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">3</text>
          <text x="40" y="26" font-size="13" font-weight="800" fill="#0E6B84">🐬 海豚互動海面池</text>
          <text x="14" y="48" font-size="11" font-weight="700" fill="#EE6B2F">場次：11:00 / 13:00 / 15:00</text>
          <text x="14" y="66" font-size="10.5" fill="#4A3F35">• 現場排隊 ¥500（每場約30名）</text>
          <text x="14" y="83" font-size="10.5" fill="#4A3F35">• 摸海豚＋手勢互動（約15分）</text>
          <text x="14" y="98" font-size="10" fill="#0E6B84">★ 推薦主攻 13:00 場最從容！</text>
        </g>

        <!-- Floating Donut Ship -->
        <g transform="translate(455,190)">
          <circle cx="0" cy="0" r="126" fill="#FFFFFF" stroke="#2E6B8A" stroke-width="3.5"/>
          <circle cx="0" cy="0" r="48" fill="#C7ECFB" stroke="#2E6B8A" stroke-width="2" stroke-dasharray="5 4"/>
          <circle cx="0" cy="0" r="88" fill="none" stroke="#EE6B2F" stroke-width="3" stroke-dasharray="7 6"/>
          <text x="0" y="-10" text-anchor="middle" font-size="12" font-weight="800" fill="#1F5985">🚢 海上甜甜圈船</text>
          <text x="0" y="8" text-anchor="middle" font-size="10.5" fill="#2E6B8A">順時針環繞 1 圈</text>
          <text x="0" y="23" text-anchor="middle" font-size="10" fill="#EE6B2F" font-weight="700">約 45–60 分鐘</text>

          <!-- Zone labels around ring -->
          <rect x="-56" y="-114" width="112" height="24" rx="10" fill="#EAF6FF" stroke="#4A89BD"/>
          <text x="0" y="-98" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F5985">④ 天草海域水槽</text>

          <rect x="46" y="-20" width="76" height="38" rx="10" fill="#FFF7DF" stroke="#E0A11B"/>
          <text x="84" y="-3" text-anchor="middle" font-size="10" font-weight="700" fill="#8A5A00">世界熱帶魚</text>
          <text x="84" y="11" text-anchor="middle" font-size="10" font-weight="700" fill="#8A5A00">＆七大洲區</text>

          <rect x="-66" y="86" width="132" height="24" rx="10" fill="#F3ECFF" stroke="#805AD5"/>
          <text x="0" y="102" text-anchor="middle" font-size="10.5" font-weight="700" fill="#553C9A">水母區＆爬蟲類展示</text>
        </g>

        <!-- Note bottom left -->
        <rect x="18" y="248" width="168" height="82" rx="12" fill="#FFF8E6" stroke="#F3D58D" stroke-width="1.5"/>
        <text x="28" y="268" font-size="11" font-weight="800" fill="#855200">👶 嫩嬰＆推車貼心提醒</text>
        <text x="28" y="286" font-size="10" fill="#7A4F01">船艙入口為樓梯（無電梯），</text>
        <text x="28" y="301" font-size="10" fill="#7A4F01">9M 嫩嬰建議用背巾入內，</text>
        <text x="28" y="316" font-size="10" fill="#7A4F01">海風偏冷別忘穿防風外套！</text>
      </svg>
    `,
  },
  {
    id: 'biopark',
    tabLabel: '🦘 長崎動物園',
    dayTag: 'Day 9｜01/20 (三)',
    title: '長崎 BIO PARK 動物園地圖、順路與水豚溫泉時間',
    subtitle: '10:00–17:00（最終入園 16:00）｜免費停車 800 格｜幾乎無柵欄的近距離互動動物園',
    officialMapUrl: 'https://www.biopark.co.jp/map/',
    officialMapLabel: '開啟長崎 BIO PARK 官方地圖',
    mapQuery: '長崎バイオパーク 長崎県西海市',
    parkingQuery: '長崎バイオパーク 駐車場',
    shows: [
      { time: '12:00–15:00（冬季限定）', name: '♨️ 水豚露天溫泉（カピバラの露天風呂）', note: '1 月必看王牌！水豚就在無柵欄的露天池裡泡熱湯發呆，超療癒！⚠️ 注意：未就學幼童不可進入親近圍欄內，可在外圍近看。' },
      { time: '平日 13:00–15:00（假日 12:00–15:00）', name: '🐒 松鼠猴餵食體驗（リスザルの森）', note: '01/20 為週三（平日），松鼠猴餵食時間為 13:00–15:00！可愛小猴有機會跳到肩上。' },
      { time: '全天隨時（投幣買飼料）', name: '🦘 袋鼠・草泥馬・河馬・紅鶴餵食', note: '各區皆有扭蛋飼料機（約 ¥100–¥200），建議多備一些 ¥100 日圓零錢！' },
    ],
    routeSteps: [
      { step: '①', title: '10:00 入園 ➔ 托托拉池＆紅鶴池、安第斯廣場', desc: '全園為單向山坡環狀路線（全長逛完約 2.5–3 小時）。前半段先看紅鶴、草泥馬與羊駝暖身。' },
      { step: '②', title: '11:30 園區食堂輕食午餐（避開中午排隊）', desc: '先補充體力並換尿布，抓準 12:00 一開湯就衝水豚溫泉！' },
      { step: '③', title: '12:00 水豚露天溫泉 ＋ 13:00 松鼠猴之森餵食', desc: '中段最精華！12:00 先看水豚泡湯吃竹葉，接著 13:00 剛好銜接松鼠猴平日餵食時段。' },
      { step: '④', title: '13:45 後半段：長頸鹿坡道 ➔ 河馬池 ➔ 袋鼠之丘 ➔ 花卉巨蛋', desc: '進入大袋鼠區親手餵食袋鼠，最後經溫室花卉巨蛋順坡返回出口（約 15:30 離園）。' },
    ],
    tips: '👶 山坡地形提醒：園區依山而建有上下坡道，9M 嫩嬰與 2 歲幼童建議「推車與背巾併用」，並多準備 ¥100 銅板給小孩買飼料扭蛋！',
    svgMap: `
      <svg viewBox="0 0 640 360" class="park-svg" role="img" aria-label="長崎 BIO PARK 動物園山坡單向動線圖">
        <rect width="640" height="360" rx="20" fill="#F2F9EE" />
        <!-- Soft Hill Contours -->
        <ellipse cx="470" cy="145" rx="180" ry="125" fill="#E3F2DB" />
        <ellipse cx="515" cy="120" rx="105" ry="72" fill="#D4EBC8" />

        <!-- One-way Loop Path -->
        <path d="M 90 295 C 90 220, 110 155, 190 115 C 275 75, 390 68, 495 105 C 585 140, 580 235, 480 278 C 385 315, 250 315, 155 305" fill="none" stroke="#EE6B2F" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"/>

        <!-- Entrance -->
        <g transform="translate(22,268)">
          <rect width="144" height="68" rx="14" fill="#FFFFFF" stroke="#4F9D69" stroke-width="2.5"/>
          <circle cx="20" cy="21" r="11" fill="#4F9D69"/><text x="20" y="25" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">1</text>
          <text x="37" y="25" font-size="12" font-weight="800" fill="#236B3B">🚪 入口＆免費800格</text>
          <text x="12" y="45" font-size="10.5" fill="#4A3F35">托托拉池➔紅鶴池起點</text>
          <text x="12" y="60" font-size="10" font-weight="700" fill="#EE6B2F">備妥 ¥100 買扭蛋飼料</text>
        </g>

        <!-- Andes & Squirrel Monkey -->
        <g transform="translate(36,52)">
          <rect width="210" height="106" rx="16" fill="#FFF7DF" stroke="#E0A11B" stroke-width="2.2"/>
          <circle cx="21" cy="21" r="12" fill="#E0A11B"/><text x="21" y="25" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">2</text>
          <text x="39" y="25" font-size="12.5" font-weight="800" fill="#8A5A00">🐒 安第斯廣場＆松鼠猴之森</text>
          <text x="14" y="47" font-size="11" fill="#4A3F35">• 羊駝／草泥馬超近距離餵食</text>
          <text x="14" y="65" font-size="11" fill="#4A3F35">• 放養松鼠猴會跳上肩膀！</text>
          <text x="14" y="86" font-size="10.5" font-weight="700" fill="#C4410A">⏰ 平日餵食：13:00–15:00</text>
        </g>

        <!-- Capybara Onsen (HIGHLIGHT!) -->
        <g transform="translate(272,22)">
          <rect width="246" height="122" rx="18" fill="#FFF1E6" stroke="#EE6B2F" stroke-width="3"/>
          <circle cx="22" cy="22" r="13" fill="#EE6B2F"/><text x="22" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">3</text>
          <text x="42" y="26" font-size="13.5" font-weight="800" fill="#C4410A">♨️ 水豚露天溫泉（必看！）</text>
          <text x="16" y="48" font-size="11.5" font-weight="800" fill="#EE6B2F">⏰ 冬季每日 12:00 – 15:00</text>
          <text x="16" y="66" font-size="11" fill="#4A3F35">• 無柵欄近看水豚泡熱湯、餵竹葉</text>
          <text x="16" y="84" font-size="10.5" fill="#9A3412">⚠️ 未就學幼童不可入親近圍欄內</text>
          <text x="16" y="100" font-size="10.5" fill="#4A3F35">（仍可在圍欄外超近距離拍照！）</text>
        </g>

        <!-- Giraffe & Hippo & Kangaroo -->
        <g transform="translate(418,176)">
          <rect width="202" height="114" rx="16" fill="#EAF6FF" stroke="#4A89BD" stroke-width="2.2"/>
          <circle cx="21" cy="21" r="12" fill="#4A89BD"/><text x="21" y="25" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">4</text>
          <text x="39" y="25" font-size="12.5" font-weight="800" fill="#1F5985">🦘 後半段山坡精華區</text>
          <text x="14" y="47" font-size="11" fill="#4A3F35">• 長頸鹿坡道 ➔ 河馬池</text>
          <text x="14" y="65" font-size="11" fill="#4A3F35">• 袋鼠之丘（入內親手餵食）</text>
          <text x="14" y="83" font-size="11" fill="#4A3F35">• 花卉巨蛋（室內暖和歇腳）</text>
          <text x="14" y="101" font-size="10" font-weight="700" fill="#1F5985">★ 順坡繞回出口約 2.5–3H</text>
        </g>

        <!-- Slope tip -->
        <g transform="translate(192,248)">
          <rect width="206" height="86" rx="14" fill="#FFFFFF" stroke="#C8BEB0" stroke-width="1.8"/>
          <text x="14" y="24" font-size="11.5" font-weight="800" fill="#4A3F35">🏔️ 園區山坡動線攻略</text>
          <text x="14" y="43" font-size="10.5" fill="#535B62">• 順向繞一圈不走回頭路</text>
          <text x="14" y="60" font-size="10.5" fill="#535B62">• 9M 嫩嬰＆2歲：推車＋背巾併用</text>
          <text x="14" y="76" font-size="10.5" fill="#535B62">• 11:30 吃午餐 ➔ 12:00 準時看水豚</text>
        </g>
      </svg>
    `,
  },
  {
    id: 'yumeginga',
    tabLabel: '🚀 宇宙科學館',
    dayTag: 'Day 10｜01/21 (四)',
    title: '佐賀縣立宇宙科學館「夢銀河」1F–3F 樓層地圖與建議動線',
    subtitle: '平日 09:15–17:15｜全室內暖氣超舒適｜大人 ¥520、中小學生 ¥200、4 歲以上 ¥100',
    officialMapUrl: 'https://www.yumeginga.jp/',
    officialMapLabel: '開啟宇宙科學館官方網站',
    mapQuery: '佐賀県立宇宙科学館 ゆめぎんが 佐賀県武雄市',
    parkingQuery: '佐賀県立宇宙科学館 駐車場',
    shows: [
      { time: '依現場當日場次（入館先劃位！）', name: '🌌 3F 全天周天象儀星空秀（プラネタリウム）', note: '世界少數高精細光學式天象儀＋解說員星空導覽，入館買票時務必第一時間確認場次時間！' },
      { time: '定時科學實驗＆地球劇場', name: '⚡ 2F 地球劇場 ＆ 科學體驗秀', note: '結合聲光互動與趣味實驗，11 歲、7 歲大孩子超愛！' },
    ],
    routeSteps: [
      { step: '①', title: '10:15 入館先看「3F 天象儀」時間表並購票', desc: '全館分 1F～3F，先決定天象儀場次，才不會玩到忘記時間。' },
      { step: '②', title: '直衝最頂樓「3F 宇宙發現區」（2024 全面翻修！）', desc: '趁人少先玩最熱門的「太空腳踏車（高空鋼索騎車）」與「月球漫步（1/6 重力彈跳）」（注意現場身高限制），接著看天象儀！' },
      { step: '③', title: '順逛「2F 地球發現區」', desc: '搭乘磁浮列車體驗、走進巨型泡泡幕、感受零下 20℃ 極地體驗與地球劇場。' },
      { step: '④', title: '回到「1F 佐賀發現區＆幼兒探索區」收尾', desc: '小小孩（3 歲／2 歲）放電玩有明海生物觸摸池與探索區，9M 嫩嬰有完善哺乳室！最後逛 1F 紀念品店，14:30 啟程返熊本。' },
    ],
    tips: '全館 100% 室內暖氣＋電梯推車暢通無阻，1 月寒冬帶 15 人大小孩與嫩嬰最從容的黃金行程！',
    svgMap: `
      <svg viewBox="0 0 640 365" class="park-svg" role="img" aria-label="佐賀縣立宇宙科學館 夢銀河 1F到3F 樓層地圖">
        <rect width="640" height="365" rx="20" fill="#1E2942" />
        <!-- Starry background dots -->
        <circle cx="48" cy="36" r="2" fill="#FAD859"/><circle cx="145" cy="24" r="1.8" fill="#FFF"/>
        <circle cx="520" cy="30" r="2.2" fill="#FAD859"/><circle cx="600" cy="52" r="1.5" fill="#93C5FD"/>
        <circle cx="310" cy="20" r="1.8" fill="#FFF"/>

        <text x="320" y="34" text-anchor="middle" font-size="14" font-weight="800" fill="#FAD859">🚀 建議逆向順遊：入館劃天象儀 ➔ 直衝 3F ➔ 2F ➔ 1F 收尾</text>

        <!-- 3F Floor -->
        <g transform="translate(34,54)">
          <rect width="572" height="86" rx="16" fill="#2E3F6B" stroke="#7CC4FA" stroke-width="2.2"/>
          <rect x="14" y="14" width="66" height="58" rx="12" fill="#4A89BD"/>
          <text x="47" y="40" text-anchor="middle" font-size="17" font-weight="800" fill="#FFF">3F</text>
          <text x="47" y="58" text-anchor="middle" font-size="10.5" font-weight="700" fill="#E0F2FE">先衝這層!</text>
          <text x="96" y="32" font-size="13.5" font-weight="800" fill="#FAD859">① 宇宙發現區（2024 新翻修）＆ 天象儀・天文台</text>
          <text x="96" y="52" font-size="11.5" fill="#E2E8F0">• 熱門必玩：太空鋼索腳踏車（Space Cycling）、月球漫步（1/6重力）</text>
          <text x="96" y="70" font-size="11.5" fill="#BAE6FD">• 🌌 全天周光學天象儀星空秀（入館先確認場次時間）</text>
        </g>

        <!-- Down Arrow 3F -> 2F -->
        <text x="320" y="156" text-anchor="middle" font-size="13" font-weight="800" fill="#FAD859">⬇ 順路搭電梯下樓 ⬇</text>

        <!-- 2F Floor -->
        <g transform="translate(34,164)">
          <rect width="572" height="82" rx="16" fill="#264C59" stroke="#5EEAD4" stroke-width="2.2"/>
          <rect x="14" y="12" width="66" height="58" rx="12" fill="#14B8A6"/>
          <text x="47" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#FFF">2F</text>
          <text x="47" y="56" text-anchor="middle" font-size="10.5" font-weight="700" fill="#CCFBF1">地球科學</text>
          <text x="96" y="31" font-size="13.5" font-weight="800" fill="#99F6E4">② 地球發現區（體感物理＆地球劇場）</text>
          <text x="96" y="51" font-size="11.5" fill="#E2E8F0">• 磁浮列車乘坐體驗、走進巨型泡泡幕、零下 20℃ 極地體驗</text>
          <text x="96" y="69" font-size="11.5" fill="#CCFBF1">• 🎬 地球劇場（Earth Theater）＆ 大小孩最愛互動實驗裝置</text>
        </g>

        <!-- Down Arrow 2F -> 1F -->
        <text x="320" y="262" text-anchor="middle" font-size="13" font-weight="800" fill="#FAD859">⬇ 下樓放電＆哺乳室 ⬇</text>

        <!-- 1F Floor -->
        <g transform="translate(34,270)">
          <rect width="572" height="80" rx="16" fill="#3B4938" stroke="#86EFAC" stroke-width="2.2"/>
          <rect x="14" y="11" width="66" height="58" rx="12" fill="#4F9D69"/>
          <text x="47" y="37" text-anchor="middle" font-size="17" font-weight="800" fill="#FFF">1F</text>
          <text x="47" y="55" text-anchor="middle" font-size="10.5" font-weight="700" fill="#DCFCE7">入口＆幼兒</text>
          <text x="96" y="30" font-size="13.5" font-weight="800" fill="#BBF7D0">③ 佐賀發現區・幼兒探索區・哺乳室＆紀念品店</text>
          <text x="96" y="49" font-size="11.5" fill="#E2E8F0">• 有明海生物觸摸池、佐賀化石展示、3歲＆2歲小小孩探索遊戲區</text>
          <text x="96" y="67" font-size="11.5" fill="#DCFCE7">• 👶 完善哺乳室＆館內輕食區（14:30 準時啟程返回熊本）</text>
        </g>
      </svg>
    `,
  },
  {
    id: 'kumamoto-zoo',
    tabLabel: '🦒 熊本動植物園',
    dayTag: 'Day 12｜01/23 (六)',
    title: '熊本市動植物園地圖、半日動線與餵食互動時間',
    subtitle: '09:00–17:00｜大人 ¥500、中小學生 ¥100、幼兒免費｜週六停車 ¥200（1,225 格）',
    officialMapUrl: 'https://www.ezooko.jp/',
    officialMapLabel: '開啟熊本市動植物園官方網站',
    mapQuery: '熊本市動植物園 熊本市東区',
    parkingQuery: '熊本市動植物園 駐車場',
    shows: [
      { time: '13:15 / 13:35 / 13:55 / 14:15', name: '🐹 天竺鼠餵食教室（モルモットのもぐもぐ教室）', note: '地點：動物親近廣場。每場約 15 分鐘；⚠️ 須於當日早上 09:00 起在動物親近廣場前領取整理券！' },
      { time: '約 14:00～', name: '🐾 動物餵食解說（水豚等，依當日現場公告）', note: '週末限定人氣導覽，入園時先拍下入口看板確認當日主角動物。' },
      { time: '14:30–15:30', name: '🐐 山羊親近互動時間（ヤギとのふれあい）', note: '地點：動物親近廣場（每梯 5 分鐘輪替），玩完剛好準備 15:30 離園去機場！' },
    ],
    routeSteps: [
      { step: '①', title: '09:30 入園（西門或南門）➔ 先領天竺鼠整理券！', desc: '先至「動物親近廣場」領取下午 13:15 或 13:35 的天竺鼠餵食教室整理券，並拍下當日活動表。' },
      { step: '②', title: '10:00 動物區順遊（非洲草原 ➔ 水豚・獅子・猴山）', desc: '園區平緩推車極好推！欣賞長頸鹿、大象、獅子、水豚與可愛動物群。' },
      { step: '③', title: '11:45 午餐（園內草皮野餐 ／ 外出吃壽司郎或 Joyfull）', desc: '天氣好可在植物區草地野餐，或開車 10 分鐘內至江津湖／健軍周邊吃壽司郎、Joyfull。' },
      { step: '④', title: '13:15 天竺鼠餵食教室 ➔ 兒童遊樂園放電 ➔ 15:30 準時出發往機場！', desc: '參加天竺鼠教室與 14:00 動物解說，剩餘時間帶孩子搭復古小火車、旋轉木馬，15:30 準時離開趕 19:15 JX317 班機！' },
    ],
    tips: '⚠️ 整修避雷：花之休憩所「仙人掌室」與「大溫室」整修封閉至 2027 年 1 月底，完全不影響動物區與兒童遊樂區！記得 15:30 準時離開預留 1 小時加油還車。',
    svgMap: `
      <svg viewBox="0 0 640 360" class="park-svg" role="img" aria-label="熊本市動植物園分區與半日路線圖">
        <rect width="640" height="360" rx="20" fill="#FBF8EE" />
        <!-- Lake Ezu edge on bottom -->
        <path d="M 0 312 Q 160 296 340 314 T 640 306 L 640 360 L 0 360 Z" fill="#CBEAF7" />
        <text x="320" y="344" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2E6B8A">🌊 江津湖畔（15:30 準時出發往阿蘇熊本機場，車程約 25–30 分）</text>

        <!-- Suggested Route -->
        <path d="M 92 268 C 95 190, 145 120, 240 105 C 335 90, 415 110, 485 168 C 520 200, 450 260, 320 258" fill="none" stroke="#EE6B2F" stroke-width="3.8" stroke-dasharray="7 6" stroke-linecap="round"/>

        <!-- West / South Gate -->
        <g transform="translate(22,226)">
          <rect width="144" height="72" rx="14" fill="#FFFFFF" stroke="#4F9D69" stroke-width="2.5"/>
          <circle cx="20" cy="21" r="11" fill="#4F9D69"/><text x="20" y="25" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">1</text>
          <text x="37" y="25" font-size="12" font-weight="800" fill="#236B3B">🚪 西門／南門</text>
          <text x="12" y="45" font-size="10.5" fill="#4A3F35">停車 ¥200（1,225格）</text>
          <text x="12" y="61" font-size="10" font-weight="700" fill="#EE6B2F">09:30 抵達拍活動看板</text>
        </g>

        <!-- Animal Zone -->
        <g transform="translate(54,26)">
          <rect width="262" height="128" rx="18" fill="#FFF1E6" stroke="#EE6B2F" stroke-width="2.5"/>
          <circle cx="22" cy="22" r="12" fill="#EE6B2F"/><text x="22" y="26" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">2</text>
          <text x="40" y="26" font-size="13.5" font-weight="800" fill="#C4410A">🦁 動物區＆親近廣場（重點）</text>
          <text x="16" y="49" font-size="11" fill="#4A3F35">• 非洲草原（長頸鹿・大象）、獅子、水豚</text>
          <text x="16" y="67" font-size="11" font-weight="700" fill="#EE6B2F">🐹 13:15起 天竺鼠教室（09:00起抽整理券！）</text>
          <text x="16" y="85" font-size="11" fill="#4A3F35">🐾 約 14:00 動物餵食解說</text>
          <text x="16" y="103" font-size="11" fill="#4A3F35">🐐 14:30–15:30 山羊親近互動</text>
        </g>

        <!-- Kids Amusement Zone -->
        <g transform="translate(342,26)">
          <rect width="274" height="128" rx="18" fill="#FFF7DF" stroke="#E0A11B" stroke-width="2.5"/>
          <circle cx="22" cy="22" r="12" fill="#E0A11B"/><text x="22" y="26" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">3</text>
          <text x="40" y="26" font-size="13.5" font-weight="800" fill="#8A5A00">🎡 復古兒童遊樂園</text>
          <text x="16" y="50" font-size="11" fill="#4A3F35">• 摩天輪、旋轉木馬、小小火車、單軌車</text>
          <text x="16" y="69" font-size="11" fill="#4A3F35">• 銅板價單項購票，3歲／7歲／11歲都愛</text>
          <text x="16" y="89" font-size="11" fill="#4A3F35">• 推車平坦好走、返台前最後輕鬆放電！</text>
          <text x="16" y="110" font-size="10.5" font-weight="700" fill="#B57400">★ 玩到 15:15 集合準備出發機場</text>
        </g>

        <!-- Botanical Zone + Closure Warning -->
        <g transform="translate(216,184)">
          <rect width="388" height="106" rx="16" fill="#EAF7EE" stroke="#4F9D69" stroke-width="2"/>
          <circle cx="21" cy="21" r="12" fill="#4F9D69"/><text x="21" y="25" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">4</text>
          <text x="39" y="25" font-size="13" font-weight="800" fill="#236B3B">🌿 植物與草皮野餐區（含整修提醒）</text>
          <text x="14" y="48" font-size="11" fill="#4A3F35">• 寬敞草坪區可散步野餐，亦可短程開車 10 分吃壽司郎／Joyfull。</text>
          <rect x="14" y="60" width="360" height="32" rx="8" fill="#FEF3C7" stroke="#F59E0B"/>
          <text x="24" y="80" font-size="11" font-weight="700" fill="#92400E">⚠️ 花之休憩所「仙人掌室」與「大溫室」整修封閉至 2027/01 底</text>
        </g>
      </svg>
    `,
  },
];
