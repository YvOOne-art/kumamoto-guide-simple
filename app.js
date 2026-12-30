import {
  TRIP_META,
  HOTELS,
  PARKING_ZONES,
  DAYS,
  HTB_GUIDE,
  TOLLS_AND_KEP,
  CHECKLIST,
} from './data.js';
import { PARK_GUIDES } from './maps.js';

// ===== Helpers =====
const TEAM_ICONS = {
  shiba: 'icons/dog.png',
  monkey: 'icons/monkey.png',
  whale: 'icons/wheel.png',
  bear: 'icons/bear.png',
};

function teamIcon(teamId) {
  const src = TEAM_ICONS[teamId];
  return src ? `<img class="ico-team" src="${src}" alt="" />` : '';
}

function uiIcon(name) {
  return `<img class="ico-sm" src="icons/${name}.png" alt="" />`;
}

function gmapsPlaceUrl(q) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

function gmapsDirUrl(q) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}&travelmode=driving`;
}

function gmapsParkingUrl(q, flatOnly = false) {
  const clean = q.replace(/\s*(駐車場|コインパーキング)\s*$/g, '').trim();
  const suffix = flatOnly ? ' コインパーキング 平面駐車場' : ' 駐車場';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clean + suffix)}`;
}

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===== JST Time Helpers =====
const JST_OFFSET = 9 * 60 * 60 * 1000;

function parseJst(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00+09:00`).getTime();
}

function getJstParts(ms) {
  const d = new Date(ms + JST_OFFSET);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return { dateStr: `${y}-${m}-${day}`, short: `${m}/${day} ${hh}:${mm}`, timeStr: `${hh}:${mm}` };
}

function countdownLabel(diffMs) {
  if (diffMs <= 0) return '進行中';
  const mins = Math.ceil(diffMs / 60000);
  if (mins < 60) return `${mins} 分後`;
  const hrs = Math.floor(mins / 60);
  const rMins = mins % 60;
  if (hrs < 24) return rMins ? `${hrs}h${rMins}m 後` : `${hrs} 小時後`;
  const days = Math.floor(hrs / 24);
  return `${days} 天後`;
}

// ===== State =====
const state = {
  tab: 'itinerary', // itinerary | maps | parking | info
  team: localStorage.getItem('kumamoto_simple_team') || 'all',
  selectedDayNum: null, // auto-selected to today / closest day on boot
  foodOnly: false,
  pastMode: localStorage.getItem('kumamoto_simple_past') || 'hide', // hide | dim
  showPastInDay: false,
  simMs: null,
  parkId: 'htb',
  parkSubTab: 'map', // map | shows | route | miffy
  checked: new Set(JSON.parse(localStorage.getItem('kumamoto_simple_check') || '[]')),
};

function nowMs() {
  return state.simMs !== null ? state.simMs : Date.now();
}

function getVisibleDays() {
  return DAYS.filter((d) => state.team === 'all' || d.teamsActive.includes(state.team)).map((d) => ({
    ...d,
    items: d.items.filter((it) => state.team === 'all' || !it.onlyTeams || it.onlyTeams.includes(state.team)),
  }));
}

function computeStatus(visibleDays) {
  const now = nowMs();
  const todayStr = getJstParts(now).dateStr;
  const dayState = new Map();
  const stopState = new Map();
  let focusDayNum = null;
  let focusStopId = null;

  for (const day of visibleDays) {
    dayState.set(day.dayNumber, day.date < todayStr ? 'past' : day.date === todayStr ? 'today' : 'upcoming');
    for (const item of day.items) {
      const startMs = parseJst(day.date, item.startTime);
      const endMs = parseJst(day.date, item.endTime);
      const status = now >= endMs ? 'past' : now >= startMs ? 'ongoing' : 'upcoming';
      stopState.set(item.id, { status, startMs, endMs });
      if (!focusStopId && (status === 'ongoing' || status === 'upcoming')) {
        focusStopId = item.id;
        focusDayNum = day.dayNumber;
      }
    }
  }

  // If trip completely ended, default to last visible day
  if (!focusDayNum && visibleDays.length > 0) {
    focusDayNum = visibleDays[visibleDays.length - 1].dayNumber;
  }

  return { now, todayStr, dayState, stopState, focusDayNum, focusStopId };
}

function ensureValidSelectedDay(visibleDays, focusDayNum) {
  const exists = visibleDays.some((d) => d.dayNumber === state.selectedDayNum);
  if (!exists) {
    state.selectedDayNum = focusDayNum || visibleDays[0]?.dayNumber || 1;
    state.showPastInDay = false;
  }
}

// ===== Top Header + Date Strip =====
function renderTopChrome(visibleDays, statusInfo) {
  // Team trigger button
  const teamBtn = document.getElementById('teamTriggerBtn');
  const teamObj = TRIP_META.teams.find((t) => t.id === state.team);
  if (teamObj) {
    teamBtn.classList.add('team-active');
    teamBtn.innerHTML = `${teamIcon(teamObj.id)}<span>${esc(teamObj.shortName)}組 ▾</span>`;
  } else {
    teamBtn.classList.remove('team-active');
    teamBtn.innerHTML = `<span>全部 15 人 ▾</span>`;
  }

  // Clock button & sim bar
  const jst = getJstParts(statusInfo.now);
  const clockBtn = document.getElementById('clockBtn');
  const simStrip = document.getElementById('simStrip');
  document.getElementById('clockText').textContent = state.simMs !== null ? `模擬 ${jst.short}` : jst.short;
  clockBtn.classList.toggle('sim', state.simMs !== null);
  simStrip.hidden = state.simMs === null;
  if (state.simMs !== null) {
    document.getElementById('simStripText').textContent = `⏱️ 模擬日本時間：${jst.dateStr} ${jst.timeStr}`;
  }

  // Show Date Strip ONLY on Itinerary tab to keep other tabs ultra clean!
  const stripWrap = document.getElementById('dateStripWrap');
  stripWrap.hidden = state.tab !== 'itinerary';
  if (state.tab !== 'itinerary') return;

  const strip = document.getElementById('dateStrip');
  strip.innerHTML = visibleDays
    .map((d) => {
      const ds = statusInfo.dayState.get(d.dayNumber);
      const cls = [
        'day-tab',
        ds === 'past' ? 'is-past' : ds === 'today' ? 'is-today' : '',
        d.dayNumber === state.selectedDayNum ? 'selected' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<button class="${cls}" data-action="select-day" data-day="${d.dayNumber}">D${d.dayNumber} ${d.shortDate}</button>`;
    })
    .join('');

  // Gently scroll active date pill into view
  const activePill = strip.querySelector('.day-tab.selected');
  if (activePill) {
    activePill.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }
}

// ===== TAB 1: Minimal One-Day Itinerary =====
function renderItinerary() {
  const visibleDays = getVisibleDays();
  const statusInfo = computeStatus(visibleDays);
  ensureValidSelectedDay(visibleDays, statusInfo.focusDayNum);
  renderTopChrome(visibleDays, statusInfo);

  const dayIdx = visibleDays.findIndex((d) => d.dayNumber === state.selectedDayNum);
  const day = visibleDays[dayIdx];
  const root = document.getElementById('itineraryRoot');
  if (!day) {
    root.innerHTML = `<div class="simple-card">查無行程資料。</div>`;
    return;
  }

  const prevDay = visibleDays[dayIdx - 1];
  const nextDay = visibleDays[dayIdx + 1];

  // Hotel bar (handles Day 11 shiba departure)
  const hotelNav =
    day.dayNumber === 11 && state.team === 'shiba'
      ? { label: '阿蘇熊本機場（返台）', mapQuery: '阿蘇くまもと空港', btnText: '導航機場', isAirport: true }
      : day.hotelNav;

  const hotelBarHtml = hotelNav
    ? `<div class="hotel-bar">
         <div class="hotel-bar-info">
           <div class="hotel-bar-label">${hotelNav.isAirport ? '✈️ 回程搭機' : '🏨 今晚住宿'}</div>
           <div class="hotel-bar-name">${esc(hotelNav.label)}</div>
         </div>
         <div class="hotel-bar-btns">
           <a class="btn btn-nav btn-sm" href="${gmapsDirUrl(hotelNav.mapQuery)}" target="_blank" rel="noopener">🧭 導航</a>
           ${
             hotelNav.parkingZoneId
               ? `<button class="btn btn-parking btn-sm" data-action="open-zone-sheet" data-zone="${hotelNav.parkingZoneId}" aria-label="飯店周邊停車">${uiIcon('parking')}</button>`
               : ''
           }
         </div>
       </div>`
    : '';

  // Filter items (food-only toggle)
  const dayItems = state.foodOnly ? day.items.filter((it) => it.type === 'food') : day.items;
  const pastItems = dayItems.filter((it) => statusInfo.stopState.get(it.id)?.status === 'past');
  const activeItems = dayItems.filter((it) => statusInfo.stopState.get(it.id)?.status !== 'past');

  // Hide past stops cleanly when in hide mode & there are still active/upcoming stops today
  const shouldCollapsePast =
    state.pastMode === 'hide' && pastItems.length > 0 && activeItems.length > 0 && !state.showPastInDay;

  const pastToggleHtml =
    state.pastMode === 'hide' && pastItems.length > 0 && activeItems.length > 0
      ? `<button class="past-toggle-bar" data-action="toggle-past-day">
           <span>${state.showPastInDay ? '隱藏' : '查看'}今日已結束的 ${pastItems.length} 個行程</span>
           <span>${state.showPastInDay ? '▴' : '▾'}</span>
         </button>`
      : '';

  const shownItems = shouldCollapsePast ? activeItems : dayItems;

  const cardsHtml = shownItems
    .map((item) => {
      const meta = statusInfo.stopState.get(item.id);
      const isFocus = item.id === statusInfo.focusStopId;
      const isOngoing = meta?.status === 'ongoing';
      const isPast = meta?.status === 'past';
      const isFood = item.type === 'food';

      const cardCls = [
        'stop-card',
        isFood ? 'is-food' : '',
        isOngoing ? 'is-ongoing' : isFocus ? 'is-focus' : '',
        isPast ? 'is-past' : '',
      ]
        .filter(Boolean)
        .join(' ');

      let badgeHtml = '';
      if (isOngoing) {
        badgeHtml = `<span class="focus-pill ongoing">🔴 進行中</span>`;
      } else if (isFocus) {
        badgeHtml = `<span class="focus-pill">✨ ${countdownLabel(meta.startMs - statusInfo.now)}</span>`;
      } else if (isPast) {
        badgeHtml = `<span class="focus-pill past">已結束</span>`;
      }

      const shortSummary = item.openHours || item.highlights?.[0] || '';

      const actionsHtml = item.hideActions
        ? `<div class="card-actions">
             <button class="btn btn-soft" style="flex:1;" data-action="open-stop-sheet" data-stop="${item.id}">查看詳情 ▾</button>
           </div>`
        : `<div class="card-actions">
             <a class="btn btn-nav" href="${gmapsDirUrl(item.mapQuery)}" target="_blank" rel="noopener">🧭 導航</a>
             <button class="btn btn-parking" data-action="open-parking-sheet" data-stop="${item.id}">${uiIcon('parking')} 停車</button>
             ${
               item.parkGuideId
                 ? `<button class="btn btn-map" data-action="jump-park" data-park="${item.parkGuideId}">${uiIcon('map')} 場內圖</button>`
                 : ''
             }
             <button class="btn btn-soft" data-action="open-stop-sheet" data-stop="${item.id}">詳情</button>
           </div>`;

      return `
        <article class="${cardCls}">
          <div class="stop-meta">
            <div class="stop-meta-left">
              <span class="time-chip">${esc(item.startTime)}</span>
              ${isFood ? `<span class="food-badge">🍽️ ${esc(item.mealSlot || '餐廳')}</span>` : ''}
              ${item.driveBubble ? `<span class="drive-text">🚗 ${esc(item.driveBubble)}</span>` : ''}
              ${item.teamRef ? `<span class="team-pill">${teamIcon(item.teamRef)}${esc(item.teamTag)}</span>` : ''}
            </div>
            ${badgeHtml}
          </div>
          <h3 class="stop-name">${esc(item.title)}</h3>
          ${shortSummary ? `<p class="stop-sub">${esc(shortSummary)}</p>` : ''}
          ${item.familyAlert ? `<span class="alert-dot">👶 有親子提醒（點詳情查看）</span>` : ''}
          ${actionsHtml}
        </article>
      `;
    })
    .join('');

  const jumpBackTodayBtn =
    statusInfo.focusDayNum && statusInfo.focusDayNum !== day.dayNumber
      ? `<button class="mini-toggle" data-action="select-day" data-day="${statusInfo.focusDayNum}">回到最近行程</button>`
      : '';

  root.innerHTML = `
    <div class="day-head">
      <div>
        <div class="day-kicker">
          <span>DAY ${day.dayNumber}・${day.shortDate} (${day.weekday})</span>
          ${day.urgentBadge ? `<span style="color:var(--red);font-weight:900;">⏰ ${esc(day.urgentBadge)}</span>` : ''}
        </div>
        <h2 class="day-h2">${esc(day.title)}</h2>
      </div>
      <div class="day-arrows">
        <button class="arrow-btn" data-action="select-day" data-day="${prevDay?.dayNumber || ''}" ${prevDay ? '' : 'disabled'} aria-label="前一天">‹</button>
        <button class="arrow-btn" data-action="select-day" data-day="${nextDay?.dayNumber || ''}" ${nextDay ? '' : 'disabled'} aria-label="後一天">›</button>
      </div>
    </div>

    ${hotelBarHtml}

    <div class="day-tools">
      <button class="mini-toggle ${state.foodOnly ? 'active' : ''}" data-action="toggle-food-only">
        ${state.foodOnly ? '🍽️ 只看餐廳中（點此看全部）' : '🍽️ 只看本日餐廳'}
      </button>
      ${jumpBackTodayBtn}
    </div>

    ${pastToggleHtml}

    <div class="stop-list">
      ${cardsHtml || `<div class="simple-card" style="text-align:center;color:var(--ink-muted);">本日無符合條件的項目。</div>`}
    </div>
  `;
}

// ===== TAB 2: Minimal 5-Park Map Hub (One Focused Sub-Tab at a Time) =====
function renderMaps() {
  const pills = document.getElementById('parkPills');
  pills.innerHTML = PARK_GUIDES.map(
    (p) =>
      `<button class="park-pill ${p.id === state.parkId ? 'active' : ''}" data-action="select-park" data-park="${p.id}">${esc(p.tabLabel)}</button>`
  ).join('');

  const park = PARK_GUIDES.find((p) => p.id === state.parkId) || PARK_GUIDES[0];
  if (!park.hasHtbDetail && state.parkSubTab === 'miffy') state.parkSubTab = 'map';

  let bodyHtml = '';
  if (state.parkSubTab === 'map') {
    bodyHtml = `
      <div class="simple-card" style="padding:8px;">
        ${park.svgMap}
        <div style="font-size:11.5px;color:var(--ink-muted);text-align:center;margin-top:6px;">可雙指縮放細看，或點上方按鈕開官方原圖</div>
      </div>
    `;
  } else if (state.parkSubTab === 'shows') {
    bodyHtml = park.shows
      .map(
        (s) => `
      <div class="simple-card">
        <div style="font-size:12px;font-weight:900;color:var(--orange-deep);margin-bottom:3px;">⏰ ${esc(s.time)}</div>
        <div style="font-size:15px;font-weight:900;margin-bottom:4px;">${esc(s.name)}</div>
        <p style="font-size:13px;color:var(--ink-soft);">${esc(s.note)}</p>
      </div>
    `
      )
      .join('');
    bodyHtml += `<div class="van-note">💡 ${esc(park.tips)}</div>`;
  } else if (state.parkSubTab === 'route') {
    bodyHtml = park.routeSteps
      .map(
        (r) => `
      <div class="simple-card">
        <div style="font-size:14.5px;font-weight:900;color:var(--blue-deep);margin-bottom:3px;">${esc(r.step)} ${esc(r.title)}</div>
        <p style="font-size:13px;color:var(--ink-soft);">${esc(r.desc)}</p>
      </div>
    `
      )
      .join('');
  } else if (state.parkSubTab === 'miffy') {
    bodyHtml = `
      <div class="simple-card">
        <div style="font-size:14px;font-weight:900;color:var(--orange-deep);margin-bottom:8px;">✅ 95cm 四大米飛體驗</div>
        ${HTB_GUIDE.miffyCore
          .map(
            (m) => `
          <div class="lot-row" style="flex-direction:column;align-items:flex-start;gap:2px;">
            <div style="font-weight:900;font-size:14px;">${esc(m.name)} <span style="font-size:11.5px;color:var(--orange-deep);">(${esc(m.badge)})</span></div>
            <div style="font-size:12px;color:var(--blue-deep);font-weight:700;">${esc(m.limit)}</div>
            <div style="font-size:12.5px;color:var(--ink-soft);">${esc(m.tip)}</div>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="simple-card">
        <div style="font-size:14px;font-weight:900;color:var(--red);margin-bottom:6px;">🚫 95cm 避雷（11歲／7歲分組玩）</div>
        ${HTB_GUIDE.skipFor95cm
          .map(
            (s) =>
              `<div style="font-size:13px;padding:4px 0;"><strong>${esc(s.name)}</strong>（${esc(s.limit)}）</div>`
          )
          .join('')}
      </div>
    `;
  }

  document.getElementById('parkRoot').innerHTML = `
    <div class="simple-card">
      <div style="font-size:11.5px;font-weight:800;color:var(--ink-muted);margin-bottom:2px;">${esc(park.dayTag)}</div>
      <div style="font-size:16.5px;font-weight:900;color:var(--blue-deep);margin-bottom:8px;">${esc(park.title)}</div>
      <div class="card-actions" style="margin-top:0;">
        <a class="btn btn-nav" href="${gmapsDirUrl(park.mapQuery)}" target="_blank" rel="noopener">🧭 導航園區</a>
        <a class="btn btn-map" href="${park.officialMapUrl}" target="_blank" rel="noopener">🌐 官方圖</a>
        <a class="btn btn-parking" style="flex:0;" href="${gmapsParkingUrl(park.parkingQuery)}" target="_blank" rel="noopener" aria-label="找附近停車場">${uiIcon('parking')}</a>
      </div>
    </div>

    <div class="seg-bar">
      <button class="seg-tab ${state.parkSubTab === 'map' ? 'active' : ''}" data-action="set-park-sub" data-sub="map">場內圖</button>
      <button class="seg-tab ${state.parkSubTab === 'shows' ? 'active' : ''}" data-action="set-park-sub" data-sub="shows">表演時間</button>
      <button class="seg-tab ${state.parkSubTab === 'route' ? 'active' : ''}" data-action="set-park-sub" data-sub="route">建議路線</button>
      ${
        park.hasHtbDetail
          ? `<button class="seg-tab ${state.parkSubTab === 'miffy' ? 'active' : ''}" data-action="set-park-sub" data-sub="miffy">95cm</button>`
          : ''
      }
    </div>

    ${bodyHtml}
  `;
}

// ===== TAB 3: Minimal Parking Finder =====
function renderParking() {
  document.getElementById('parkingRoot').innerHTML = PARKING_ZONES.map(
    (z) => `
    <details class="acc-card">
      <summary>🏨 ${esc(z.title)}・${esc(z.hotelName)}（${z.lots.length} 處）</summary>
      <div class="acc-body">
        <div class="card-actions" style="margin-top:0;">
          <a class="btn btn-parking btn-sm" href="${gmapsParkingUrl(z.regionQuery, false)}" target="_blank" rel="noopener">${uiIcon('parking')} 搜周邊</a>
          <a class="btn btn-soft btn-sm" style="flex:1;" href="${gmapsParkingUrl(z.regionQuery, true)}" target="_blank" rel="noopener">🚐 搜平面場</a>
        </div>
        ${z.lots
          .map(
            (lot) => `
          <div class="lot-row">
            <div style="min-width:0;flex:1;">
              <div style="font-size:13.5px;font-weight:900;">${esc(lot.name)}</div>
              <div style="font-size:12px;color:var(--ink-soft);">${esc(lot.note)}</div>
            </div>
            <a class="btn btn-nav btn-sm" style="flex:0;" href="${gmapsDirUrl(lot.mapQuery)}" target="_blank" rel="noopener">🧭</a>
          </div>
        `
          )
          .join('')}
      </div>
    </details>
  `
  ).join('');
}

// ===== TAB 4: Minimal Info & Checklist =====
function renderInfo() {
  const teams =
    state.team === 'all' ? TRIP_META.teams : TRIP_META.teams.filter((t) => t.id === state.team);
  const totalCheck = CHECKLIST.reduce((n, g) => n + g.items.length, 0);
  const doneCheck = state.checked.size;

  document.getElementById('infoRoot').innerHTML = `
    <details class="acc-card" open>
      <summary>✈️ 航班與各組日期</summary>
      <div class="acc-body">
        ${TRIP_META.flights
          .map(
            (f) => `
          <div class="lot-row">
            <div>
              <div style="font-size:13.5px;font-weight:900;">${esc(f.code)}｜${esc(f.route)}</div>
              <div style="font-size:12.5px;color:var(--ink-soft);">${esc(f.departTime)} ➔ ${esc(f.arriveTime)}</div>
            </div>
          </div>
        `
          )
          .join('')}
        ${teams
          .map(
            (t) => `
          <div class="lot-row">
            <div style="display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:900;">
              ${teamIcon(t.id)}<span>${esc(t.name)}</span>
            </div>
            <div style="font-size:12.5px;color:var(--ink-soft);">${esc(t.arriveLabel)} – ${esc(t.departLabel)}</div>
          </div>
        `
          )
          .join('')}
      </div>
    </details>

    <details class="acc-card">
      <summary>🏨 全程四間住宿（點此導航）</summary>
      <div class="acc-body">
        ${HOTELS.map(
          (h) => `
          <div class="lot-row">
            <div style="min-width:0;flex:1;">
              <div style="font-size:11.5px;font-weight:800;color:var(--orange-deep);">${esc(h.dates)}（${esc(h.nights)}）</div>
              <div style="font-size:13.5px;font-weight:900;">${esc(h.name)}</div>
              <div style="font-size:12px;color:var(--ink-soft);">${esc(h.parkingNote)}</div>
            </div>
            <a class="btn btn-nav btn-sm" style="flex:0;" href="${gmapsDirUrl(h.mapQuery)}" target="_blank" rel="noopener">🧭</a>
          </div>
        `
        ).join('')}
      </div>
    </details>

    <details class="acc-card">
      <summary>🛣️ 過路費與 KEP 結論</summary>
      <div class="acc-body">
        <div class="van-note" style="margin-bottom:4px;">💡 ${esc(TOLLS_AND_KEP.conclusion)}</div>
        ${TOLLS_AND_KEP.mustDo
          .map((m) => `<div style="font-size:12.5px;color:var(--ink-soft);">• ${esc(m)}</div>`)
          .join('')}
      </div>
    </details>

    <details class="acc-card">
      <summary>✅ 出發前必辦清單（${doneCheck}/${totalCheck}）</summary>
      <div class="acc-body">
        ${CHECKLIST.flatMap((g) => g.items)
          .map((ci) => {
            const checked = state.checked.has(ci.id);
            return `
              <label class="check-row ${checked ? 'done' : ''}">
                <input type="checkbox" data-action="toggle-check" data-id="${ci.id}" ${checked ? 'checked' : ''} />
                <span>${esc(ci.text)}</span>
              </label>
            `;
          })
          .join('')}
      </div>
    </details>
  `;
}

// ===== Universal Bottom Sheet =====
function openSheet(titleHtml, bodyHtml) {
  document.getElementById('sheetTitle').innerHTML = titleHtml;
  document.getElementById('sheetBody').innerHTML = bodyHtml;
  document.getElementById('sheetBackdrop').hidden = false;
}

function closeSheet() {
  document.getElementById('sheetBackdrop').hidden = true;
}

function openTeamSheet() {
  const opts = [
    { id: 'all', html: '<span>🐾 全部 15 人（看全部 12 天）</span>' },
    ...TRIP_META.teams.map((t) => ({
      id: t.id,
      html: `<span style="display:inline-flex;align-items:center;gap:7px;">${teamIcon(t.id)} ${esc(t.name)}（${esc(t.arriveLabel)}–${esc(t.departLabel)}）</span>`,
    })),
  ];

  openSheet(
    '選擇組別（不相關天數將隱藏）',
    opts
      .map(
        (o) =>
          `<button class="sheet-option ${state.team === o.id ? 'active' : ''}" data-action="set-team" data-team="${o.id}">${o.html}${state.team === o.id ? '<span>✓</span>' : ''}</button>`
      )
      .join('')
  );
}

function openTimeSheet() {
  const presets = [
    { label: '⚡ 即時日本時間（預設）', iso: '' },
    { label: '模擬 Day 3 中午（01/14 12:30）', iso: '2027-01-14T12:30:00+09:00' },
    { label: '模擬 Day 6 柳川船（01/17 11:15）', iso: '2027-01-17T11:15:00+09:00' },
    { label: '模擬 Day 8 豪斯登堡（01/19 13:10）', iso: '2027-01-19T13:10:00+09:00' },
    { label: '模擬 Day 12 返台日（01/23 14:00）', iso: '2027-01-23T14:00:00+09:00' },
  ];

  openSheet(
    '⏱️ 時間預覽與過去行程設定',
    `
      <div style="font-size:12.5px;font-weight:800;color:var(--ink-muted);">已結束行程顯示方式</div>
      <div class="seg-bar" style="margin-bottom:4px;">
        <button class="seg-tab ${state.pastMode === 'hide' ? 'active' : ''}" data-action="set-past-mode" data-mode="hide">自動隱藏（可展開）</button>
        <button class="seg-tab ${state.pastMode === 'dim' ? 'active' : ''}" data-action="set-past-mode" data-mode="dim">低亮度顯示</button>
      </div>
      <div style="font-size:12.5px;font-weight:800;color:var(--ink-muted);margin-top:4px;">模擬旅途中時間</div>
      ${presets
        .map((p) => {
          const pMs = p.iso ? new Date(p.iso).getTime() : null;
          const active = state.simMs === pMs;
          return `<button class="sheet-option ${active ? 'active' : ''}" data-action="apply-sim" data-iso="${p.iso}"><span>${esc(p.label)}</span>${active ? '<span>✓</span>' : ''}</button>`;
        })
        .join('')}
    `
  );
}

function findStop(stopId) {
  for (const d of DAYS) {
    const found = d.items.find((it) => it.id === stopId);
    if (found) return { day: d, item: found };
  }
  return null;
}

function openStopSheet(stopId) {
  const res = findStop(stopId);
  if (!res) return;
  const { item } = res;

  const altHtml =
    item.alternatives && item.alternatives.length
      ? `
        <div style="font-size:12.5px;font-weight:900;color:var(--orange-deep);margin-top:4px;">🍴 備案與周邊順遊</div>
        ${item.alternatives
          .map(
            (a) => `
          <div class="simple-card" style="margin-bottom:0;padding:10px 12px;">
            <div style="font-weight:900;font-size:13.5px;">${esc(a.name)}</div>
            <div style="font-size:12px;color:var(--ink-soft);margin-bottom:7px;">${esc(a.note)}</div>
            <div class="card-actions" style="margin-top:0;">
              <a class="btn btn-nav btn-sm" href="${gmapsDirUrl(a.mapQuery)}" target="_blank" rel="noopener">🧭 導航</a>
              <a class="btn btn-parking btn-sm" href="${gmapsParkingUrl(a.parkingQuery || a.mapQuery)}" target="_blank" rel="noopener">${uiIcon('parking')} 停車</a>
            </div>
          </div>
        `
          )
          .join('')}
      `
      : '';

  openSheet(
    esc(item.title),
    `
      ${item.openHours ? `<div style="font-size:13px;color:var(--ink-soft);font-weight:700;">🕒 ${esc(item.openHours)}</div>` : ''}
      ${
        item.highlights?.length
          ? `<div class="simple-card" style="margin-bottom:0;">
               ${item.highlights.map((h) => `<p style="font-size:13.5px;margin-bottom:5px;">• ${esc(h)}</p>`).join('')}
             </div>`
          : ''
      }
      ${item.familyAlert ? `<div class="van-note" style="margin-bottom:0;">👶 ${esc(item.familyAlert)}</div>` : ''}
      ${item.parkingSummary ? `<div style="font-size:13px;color:var(--park-blue);font-weight:800;">${uiIcon('parking')} ${esc(item.parkingSummary)}</div>` : ''}
      ${
        item.hideActions
          ? ''
          : `<div class="card-actions" style="margin-top:2px;">
               <a class="btn btn-nav" href="${gmapsDirUrl(item.mapQuery)}" target="_blank" rel="noopener">🧭 Google 導航</a>
               <a class="btn btn-soft" href="${gmapsPlaceUrl(item.mapQuery)}" target="_blank" rel="noopener">📍 查看地點</a>
             </div>`
      }
      ${altHtml}
    `
  );
}

function openParkingSheetForStop(stopId) {
  const res = findStop(stopId);
  if (!res) return;
  const { item } = res;
  const zone = item.parkingZoneId ? PARKING_ZONES.find((z) => z.id === item.parkingZoneId) : null;
  const baseQ = item.parkingQuery || item.mapQuery;

  openSheet(
    `${uiIcon('parking')} ${esc(item.locationName)} 停車`,
    `
      ${item.parkingSummary ? `<div style="font-size:13.5px;font-weight:800;color:var(--blue-deep);">${esc(item.parkingSummary)}</div>` : ''}
      <div class="van-note" style="margin-bottom:0;">🚐 七／八人座大車限高請確認 2.0m–2.1m 以上，避開 1.55m 機械塔。</div>
      <a class="btn btn-nav" style="background:var(--park-blue);" href="${gmapsParkingUrl(baseQ, false)}" target="_blank" rel="noopener">${uiIcon('parking')} Google Maps 找附近停車場</a>
      <a class="btn btn-parking" href="${gmapsParkingUrl(baseQ, true)}" target="_blank" rel="noopener">🚐 專找平面／投幣停車場</a>
      ${
        zone
          ? `<div style="font-size:13px;font-weight:900;margin-top:4px;">飯店周邊精選（${zone.lots.length} 處）</div>
             ${zone.lots
               .map(
                 (l) => `
               <div class="lot-row">
                 <div style="min-width:0;flex:1;">
                   <div style="font-size:13px;font-weight:900;">${esc(l.name)}</div>
                   <div style="font-size:12px;color:var(--ink-soft);">${esc(l.note)}</div>
                 </div>
                 <a class="btn btn-nav btn-sm" style="flex:0;" href="${gmapsDirUrl(l.mapQuery)}" target="_blank" rel="noopener">🧭</a>
               </div>
             `
               )
               .join('')}`
          : ''
      }
    `
  );
}

function openParkingSheetForZone(zoneId) {
  const zone = PARKING_ZONES.find((z) => z.id === zoneId);
  if (!zone) return;
  openSheet(
    `${uiIcon('parking')} ${esc(zone.title)}停車`,
    `
      <div class="van-note" style="margin-bottom:0;">🚐 建議先在飯店外下客與行李再停車，大車限高 2.0m+。</div>
      <div class="card-actions" style="margin-top:0;">
        <a class="btn btn-parking" href="${gmapsParkingUrl(zone.regionQuery, false)}" target="_blank" rel="noopener">${uiIcon('parking')} 搜周邊</a>
        <a class="btn btn-soft" style="flex:1;" href="${gmapsParkingUrl(zone.regionQuery, true)}" target="_blank" rel="noopener">🚐 搜平面場</a>
      </div>
      ${zone.lots
        .map(
          (l) => `
        <div class="lot-row">
          <div style="min-width:0;flex:1;">
            <div style="font-size:13.5px;font-weight:900;">${esc(l.name)}</div>
            <div style="font-size:12px;color:var(--ink-soft);">${esc(l.note)}</div>
          </div>
          <a class="btn btn-nav btn-sm" style="flex:0;" href="${gmapsDirUrl(l.mapQuery)}" target="_blank" rel="noopener">🧭</a>
        </div>
      `
        )
        .join('')}
    `
  );
}

// ===== Tab Switching & Render All =====
function renderAll() {
  const visibleDays = getVisibleDays();
  const statusInfo = computeStatus(visibleDays);
  ensureValidSelectedDay(visibleDays, statusInfo.focusDayNum);
  renderTopChrome(visibleDays, statusInfo);

  if (state.tab === 'itinerary') renderItinerary();
  else if (state.tab === 'maps') renderMaps();
  else if (state.tab === 'parking') renderParking();
  else if (state.tab === 'info') renderInfo();
}

function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll('.tab-view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  renderAll();
  window.scrollTo(0, 0);
}

// ===== Events =====
function setupEvents() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;

    if (act === 'switch-tab') {
      switchTab(el.dataset.tab);
    } else if (act === 'select-day') {
      const n = Number(el.dataset.day);
      if (!n) return;
      state.selectedDayNum = n;
      state.showPastInDay = false;
      renderItinerary();
      window.scrollTo(0, 0);
    } else if (act === 'toggle-food-only') {
      state.foodOnly = !state.foodOnly;
      renderItinerary();
    } else if (act === 'toggle-past-day') {
      state.showPastInDay = !state.showPastInDay;
      renderItinerary();
    } else if (act === 'open-team-sheet') {
      openTeamSheet();
    } else if (act === 'set-team') {
      state.team = el.dataset.team;
      localStorage.setItem('kumamoto_simple_team', state.team);
      state.selectedDayNum = null; // re-focus nearest day for selected team
      closeSheet();
      renderAll();
    } else if (act === 'open-time-sheet') {
      openTimeSheet();
    } else if (act === 'set-past-mode') {
      state.pastMode = el.dataset.mode;
      localStorage.setItem('kumamoto_simple_past', state.pastMode);
      state.showPastInDay = false;
      openTimeSheet();
      renderItinerary();
    } else if (act === 'apply-sim') {
      state.simMs = el.dataset.iso ? new Date(el.dataset.iso).getTime() : null;
      state.selectedDayNum = null;
      state.showPastInDay = false;
      closeSheet();
      renderAll();
    } else if (act === 'reset-sim') {
      state.simMs = null;
      state.selectedDayNum = null;
      state.showPastInDay = false;
      renderAll();
    } else if (act === 'open-stop-sheet') {
      openStopSheet(el.dataset.stop);
    } else if (act === 'open-parking-sheet') {
      openParkingSheetForStop(el.dataset.stop);
    } else if (act === 'open-zone-sheet') {
      openParkingSheetForZone(el.dataset.zone);
    } else if (act === 'close-sheet') {
      closeSheet();
    } else if (act === 'jump-park') {
      state.parkId = el.dataset.park;
      state.parkSubTab = 'map';
      switchTab('maps');
    } else if (act === 'select-park') {
      state.parkId = el.dataset.park;
      renderMaps();
    } else if (act === 'set-park-sub') {
      state.parkSubTab = el.dataset.sub;
      renderMaps();
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-action="toggle-check"]');
    if (!el) return;
    if (el.checked) state.checked.add(el.dataset.id);
    else state.checked.delete(el.dataset.id);
    localStorage.setItem('kumamoto_simple_check', JSON.stringify([...state.checked]));
    renderInfo();
  });

  document.getElementById('sheetBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'sheetBackdrop') closeSheet();
  });

  document.getElementById('parkingQuickForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = document.getElementById('parkingQuickInput').value.trim();
    if (v) window.open(gmapsParkingUrl(v, false), '_blank', 'noopener');
  });

  document.getElementById('parkingFlatBtn').addEventListener('click', () => {
    const v = document.getElementById('parkingQuickInput').value.trim();
    if (v) window.open(gmapsParkingUrl(v, true), '_blank', 'noopener');
    else document.getElementById('parkingQuickInput').focus();
  });

  setInterval(() => {
    if (state.simMs === null) renderAll();
  }, 30000);
}

setupEvents();
renderAll();
