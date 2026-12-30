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

const DAY_THEMES = {
  1: '✈️',
  2: '🏨',
  3: '🎢',
  4: '🐬',
  5: '🚣',
  6: '🛍️',
  7: '♨️',
  8: '🐰',
  9: '🦘',
  10: '🚀',
  11: '🛍️',
  12: '🦒',
};

function teamIcon(teamId, small = false) {
  const src = TEAM_ICONS[teamId];
  return src ? `<img class="${small ? 'ico-team-sm' : 'ico-team'}" src="${src}" alt="" />` : '';
}

function uiIcon(name) {
  return `<img class="ico-16" src="icons/${name}.png" alt="" />`;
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
  return { dateStr: `${y}-${m}-${day}`, short: `${Number(m)}/${Number(day)} ${hh}:${mm}`, timeStr: `${hh}:${mm}` };
}

function shortDateNoZero(shortDate) {
  const [m, d] = shortDate.split('/');
  return `${Number(m)}/${Number(d)}`;
}

function durationText(start, end) {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  if (diff <= 0) return '';
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h && m) return `約 ${h} 小時 ${m} 分`;
  if (h) return `約 ${h} 小時`;
  return `約 ${m} 分`;
}

function countdownLabel(diffMs) {
  if (diffMs <= 0) return '進行中';
  const mins = Math.ceil(diffMs / 60000);
  if (mins < 60) return `${mins} 分後`;
  const hrs = Math.floor(mins / 60);
  const rMins = mins % 60;
  if (hrs < 24) return rMins ? `${hrs}h${rMins}m 後` : `${hrs} 小時後`;
  return `${Math.floor(hrs / 24)} 天後`;
}

// ===== State =====
const state = {
  tab: 'itinerary',
  team: localStorage.getItem('kumamoto_simple_team') || 'all',
  selectedDayNum: null,
  foodOnly: false,
  searchQuery: '',
  pastMode: localStorage.getItem('kumamoto_simple_past') || 'hide', // hide | dim
  showPastInDay: false,
  simMs: null,
  parkId: 'htb',
  parkSubTab: 'map',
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

  if (!focusDayNum && visibleDays.length > 0) {
    focusDayNum = visibleDays[visibleDays.length - 1].dayNumber;
  }

  return { now, todayStr, dayState, stopState, focusDayNum, focusStopId };
}

function ensureValidDay(visibleDays, focusDayNum) {
  if (!visibleDays.some((d) => d.dayNumber === state.selectedDayNum)) {
    state.selectedDayNum = focusDayNum || visibleDays[0]?.dayNumber || 1;
    state.showPastInDay = false;
  }
}

// ===== Render Top Chrome =====
function renderHeader(statusInfo) {
  const teamObj = TRIP_META.teams.find((t) => t.id === state.team);
  document.getElementById('teamBtnInner').innerHTML = teamObj ? teamIcon(teamObj.id) : '🐾';

  const activeTag = document.getElementById('activeTeamTag');
  if (teamObj) {
    activeTag.hidden = false;
    activeTag.innerHTML = `${teamIcon(teamObj.id, true)} ${esc(teamObj.name)}`;
  } else {
    activeTag.hidden = true;
  }

  const jst = getJstParts(statusInfo.now);
  const clockBtn = document.getElementById('clockBtn');
  const simBanner = document.getElementById('simBanner');
  clockBtn.classList.toggle('sim', state.simMs !== null);
  document.getElementById('clockLabel').textContent = state.simMs !== null ? jst.timeStr : jst.short.split(' ')[0];
  simBanner.hidden = state.simMs === null;
  if (state.simMs !== null) {
    document.getElementById('simBannerText').textContent = `⏱️ 模擬日本時間：${jst.dateStr} ${jst.timeStr}`;
  }

  const foodBtn = document.getElementById('foodToggleBtn');
  foodBtn.classList.toggle('active', state.foodOnly);
}

// ===== TAB 1: Horizontal Date Timeline + Taped Card + Vertical Dotted Timeline =====
function renderItinerary() {
  const visibleDays = getVisibleDays();
  const statusInfo = computeStatus(visibleDays);
  ensureValidDay(visibleDays, statusInfo.focusDayNum);
  renderHeader(statusInfo);

  // 1. Horizontal Connected Circle Date Timeline
  const track = document.getElementById('dateTimelineTrack');
  track.innerHTML = visibleDays
    .map((d) => {
      const ds = statusInfo.dayState.get(d.dayNumber);
      const cls = [
        'dt-node',
        ds === 'past' ? 'is-past' : '',
        ds === 'today' ? 'is-today' : '',
        d.dayNumber === state.selectedDayNum ? 'selected' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `
        <button type="button" class="${cls}" data-action="select-day" data-day="${d.dayNumber}" role="tab" aria-selected="${d.dayNumber === state.selectedDayNum}">
          <span class="dt-circle"></span>
          <span class="dt-date">${shortDateNoZero(d.shortDate)}</span>
          <span class="dt-week">週${d.weekday}</span>
        </button>
      `;
    })
    .join('');

  const selNode = track.querySelector('.dt-node.selected');
  if (selNode) selNode.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });

  // 2. Taped Day Summary Card
  const day = visibleDays.find((d) => d.dayNumber === state.selectedDayNum);
  if (!day) return;

  const hotelNav =
    day.dayNumber === 11 && state.team === 'shiba'
      ? { label: '阿蘇熊本機場（返台搭機）', mapQuery: '阿蘇くまもと空港', btnText: '導航機場', isAirport: true }
      : day.hotelNav;

  const jumpFocusBtn = document.getElementById('jumpFocusBtn');
  if (statusInfo.focusDayNum && statusInfo.focusDayNum !== day.dayNumber) {
    jumpFocusBtn.hidden = false;
    jumpFocusBtn.dataset.day = statusInfo.focusDayNum;
  } else {
    jumpFocusBtn.hidden = true;
  }

  document.getElementById('tapedDayCard').innerHTML = `
    <div class="taped-card-wrap">
      <div class="washi-tape" aria-hidden="true"></div>
      <div class="taped-card">
        <div class="taped-top">
          <div class="day-icon-tile" aria-hidden="true">${DAY_THEMES[day.dayNumber] || '🚗'}</div>
          <div class="taped-info">
            <div class="taped-kicker">
              <span>Day ${day.dayNumber} · ${esc(day.area)}</span>
              ${day.urgentBadge ? `<span class="tl-pill live">⏰ ${esc(day.urgentBadge)}</span>` : ''}
            </div>
            <h3 class="taped-title">${esc(day.title)}</h3>
          </div>
        </div>
        ${
          hotelNav
            ? `<div class="taped-hotel-row">
                 <span class="taped-hotel-text">${hotelNav.isAirport ? '✈️' : '🏨'} ${esc(hotelNav.label)}</span>
                 <div class="taped-hotel-btns">
                   <a class="hotel-mini-btn nav" href="${gmapsDirUrl(hotelNav.mapQuery)}" target="_blank" rel="noopener">🧭 導航</a>
                   ${
                     hotelNav.parkingZoneId
                       ? `<button type="button" class="hotel-mini-btn" data-action="open-zone-sheet" data-zone="${hotelNav.parkingZoneId}" aria-label="飯店周邊停車">${uiIcon('parking')}</button>`
                       : ''
                   }
                 </div>
               </div>`
            : ''
        }
      </div>
    </div>
  `;

  // 3. Filter items by food toggle + search query
  const q = state.searchQuery.trim().toLowerCase();
  let items = state.foodOnly ? day.items.filter((it) => it.type === 'food') : day.items;
  if (q) {
    items = items.filter(
      (it) =>
        it.title.toLowerCase().includes(q) ||
        it.locationName.toLowerCase().includes(q) ||
        (it.highlights || []).some((h) => h.toLowerCase().includes(q)) ||
        (it.mealSlot || '').toLowerCase().includes(q)
    );
  }

  document.getElementById('stopCountBadge').textContent = `${items.length} 站`;

  const pastItems = items.filter((it) => statusInfo.stopState.get(it.id)?.status === 'past');
  const activeItems = items.filter((it) => statusInfo.stopState.get(it.id)?.status !== 'past');
  const shouldHidePast =
    state.pastMode === 'hide' && pastItems.length > 0 && activeItems.length > 0 && !state.showPastInDay;

  document.getElementById('pastStopsBar').innerHTML =
    state.pastMode === 'hide' && pastItems.length > 0 && activeItems.length > 0
      ? `<button type="button" class="past-pill-btn" data-action="toggle-past-day">
           <span>🕰️ ${state.showPastInDay ? '隱藏' : '展開查看'}今日已結束的 ${pastItems.length} 個行程</span>
           <span>${state.showPastInDay ? '▴' : '▾'}</span>
         </button>`
      : '';

  const shown = shouldHidePast ? activeItems : items;

  // 4. Render Vertical Dotted Timeline + Transit Connectors Between Cards
  const timeline = document.getElementById('vTimeline');
  if (shown.length === 0) {
    timeline.innerHTML = `<div class="nb-card" style="text-align:center;color:var(--ink-muted);">今日無符合篩選條件的行程。</div>`;
    return;
  }

  timeline.innerHTML = shown
    .map((item, idx) => {
      const meta = statusInfo.stopState.get(item.id);
      const isFocus = item.id === statusInfo.focusStopId;
      const isOngoing = meta?.status === 'ongoing';
      const isPast = meta?.status === 'past';
      const isFood = item.type === 'food';

      // Insert transit connector BEFORE card when driveBubble exists (and not first item or if driving out)
      let transitHtml = '';
      if (item.driveBubble && idx > 0) {
        const modeLabel = item.type === 'flight' ? '✈️ 機場移動' : '🚗 自駕';
        transitHtml = `
          <div class="tl-transit">
            <span class="tl-transit-dot" aria-hidden="true"></span>
            <div class="tl-transit-content">
              <span class="transit-badge">${modeLabel}</span>
              <span>${esc(item.driveBubble)}</span>
            </div>
          </div>
        `;
      }

      const rowCls = [
        'tl-row',
        isFood ? 'is-food' : '',
        isOngoing ? 'is-ongoing' : isFocus ? 'is-focus' : '',
        isPast ? 'is-past' : '',
      ]
        .filter(Boolean)
        .join(' ');

      const dur = durationText(item.startTime, item.endTime);
      const brief = item.highlights?.[0] || item.openHours || '';

      const cornerBtns = item.hideActions
        ? ''
        : `<div class="tl-corner-btns">
             <a class="corner-ico-btn nav" href="${gmapsDirUrl(item.mapQuery)}" target="_blank" rel="noopener" data-stop-bubble="1" aria-label="Google 導航 ${esc(item.locationName)}" title="Google Maps 導航">🧭</a>
             <button type="button" class="corner-ico-btn park" data-action="open-parking-sheet" data-stop="${item.id}" data-stop-bubble="1" aria-label="附近停車場" title="附近停車場"><img src="icons/parking.png" alt="" /></button>
             ${
               item.parkGuideId
                 ? `<button type="button" class="corner-ico-btn map" data-action="jump-park" data-park="${item.parkGuideId}" data-stop-bubble="1" aria-label="場內地圖" title="場內地圖"><img src="icons/map.png" alt="" /></button>`
                 : ''
             }
           </div>`;

      return `
        ${transitHtml}
        <div class="${rowCls}">
          <div class="tl-rail">
            <span class="tl-time">${esc(item.startTime)}</span>
            <span class="tl-dot" aria-hidden="true"></span>
          </div>
          <article class="tl-card" data-action="open-stop-sheet" data-stop="${item.id}">
            <div class="tl-card-head">
              <div class="tl-card-title-wrap">
                <span class="tl-title">${esc(item.title)}</span>
              </div>
              ${cornerBtns}
            </div>
            <div class="tl-meta-line">
              ${dur ? `<span>🕒 ${dur}</span>` : ''}
              ${idx === 0 && item.driveBubble ? `<span>🚗 ${esc(item.driveBubble)}</span>` : ''}
              ${isFood ? `<span class="tl-pill food">🍽️ ${esc(item.mealSlot || '餐廳')}</span>` : ''}
              ${item.teamRef ? `<span class="tl-pill">${teamIcon(item.teamRef, true)} ${esc(item.teamTag)}</span>` : ''}
              ${isOngoing ? `<span class="tl-pill live">🔴 進行中</span>` : isFocus ? `<span class="tl-pill next">✨ ${countdownLabel(meta.startMs - statusInfo.now)}</span>` : ''}
              ${item.familyAlert ? `<span class="tl-pill baby">👶 親子提醒</span>` : ''}
            </div>
            ${brief ? `<p class="tl-brief">${esc(brief)}</p>` : ''}
          </article>
        </div>
      `;
    })
    .join('');
}

// ===== TAB 2: Five Park Maps =====
function renderMaps() {
  document.getElementById('parkPillRow').innerHTML = PARK_GUIDES.map(
    (p) => `<button type="button" class="park-pill ${p.id === state.parkId ? 'active' : ''}" data-action="select-park" data-park="${p.id}">${esc(p.tabLabel)}</button>`
  ).join('');

  const park = PARK_GUIDES.find((p) => p.id === state.parkId) || PARK_GUIDES[0];
  if (!park.hasHtbDetail && state.parkSubTab === 'miffy') state.parkSubTab = 'map';

  let panelHtml = '';
  if (state.parkSubTab === 'map') {
    panelHtml = `<div class="nb-card" style="padding:8px;">${park.svgMap}<div style="font-size:11.5px;color:var(--ink-muted);text-align:center;margin-top:6px;">雙指可縮放細看，或點上方開官方原圖</div></div>`;
  } else if (state.parkSubTab === 'shows') {
    panelHtml =
      park.shows
        .map(
          (s) => `
      <div class="nb-card">
        <span class="tl-pill next" style="margin-bottom:5px;">⏰ ${esc(s.time)}</span>
        <div style="font-size:14.5px;font-weight:900;margin-bottom:3px;">${esc(s.name)}</div>
        <p style="font-size:12.5px;color:var(--ink-soft);">${esc(s.note)}</p>
      </div>
    `
        )
        .join('') + `<div class="nb-note-box">💡 ${esc(park.tips)}</div>`;
  } else if (state.parkSubTab === 'route') {
    panelHtml = park.routeSteps
      .map(
        (r) => `
      <div class="nb-card">
        <div style="font-size:14.5px;font-weight:900;margin-bottom:3px;">${esc(r.step)} ${esc(r.title)}</div>
        <p style="font-size:12.5px;color:var(--ink-soft);">${esc(r.desc)}</p>
      </div>
    `
      )
      .join('');
  } else if (state.parkSubTab === 'miffy') {
    panelHtml = `
      <div class="nb-card">
        <div style="font-weight:900;font-size:14px;margin-bottom:6px;">✅ 95cm 四大米飛體驗</div>
        ${HTB_GUIDE.miffyCore
          .map(
            (m) => `
          <div class="row-item" style="flex-direction:column;align-items:flex-start;gap:2px;">
            <div style="font-weight:900;font-size:13.5px;">${esc(m.name)} <span class="tl-pill next">${esc(m.badge)}</span></div>
            <div style="font-size:12px;font-weight:700;color:var(--yellow-deep);">${esc(m.limit)}</div>
            <div style="font-size:12.5px;color:var(--ink-soft);">${esc(m.tip)}</div>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="nb-card">
        <div style="font-weight:900;font-size:14px;color:var(--coral-live);margin-bottom:6px;">🚫 95cm 避雷（大孩子分組）</div>
        ${HTB_GUIDE.skipFor95cm.map((s) => `<div style="font-size:12.5px;padding:3px 0;"><strong>${esc(s.name)}</strong>（${esc(s.limit)}）</div>`).join('')}
      </div>
    `;
  }

  document.getElementById('parkRoot').innerHTML = `
    <div class="nb-card" style="background:var(--yellow-pale);">
      <div style="font-size:11.5px;font-weight:800;color:var(--ink-muted);">${esc(park.dayTag)}</div>
      <div style="font-size:16px;font-weight:900;margin:2px 0 10px;">${esc(park.title)}</div>
      <div class="nb-btn-row">
        <a class="nb-pill-btn yellow" href="${gmapsDirUrl(park.mapQuery)}" target="_blank" rel="noopener">🧭 導航園區</a>
        <a class="nb-pill-btn" href="${park.officialMapUrl}" target="_blank" rel="noopener">🌐 官方地圖</a>
        <a class="nb-pill-btn blue" style="flex:0;" href="${gmapsParkingUrl(park.parkingQuery)}" target="_blank" rel="noopener" aria-label="找附近停車場">${uiIcon('parking')}</a>
      </div>
    </div>

    <div class="sub-seg">
      <button type="button" class="sub-seg-btn ${state.parkSubTab === 'map' ? 'active' : ''}" data-action="set-park-sub" data-sub="map">場內圖</button>
      <button type="button" class="sub-seg-btn ${state.parkSubTab === 'shows' ? 'active' : ''}" data-action="set-park-sub" data-sub="shows">表演時間</button>
      <button type="button" class="sub-seg-btn ${state.parkSubTab === 'route' ? 'active' : ''}" data-action="set-park-sub" data-sub="route">建議路線</button>
      ${park.hasHtbDetail ? `<button type="button" class="sub-seg-btn ${state.parkSubTab === 'miffy' ? 'active' : ''}" data-action="set-park-sub" data-sub="miffy">95cm</button>` : ''}
    </div>

    ${panelHtml}
  `;
}

// ===== TAB 3: Parking Finder =====
function renderParking() {
  document.getElementById('parkingRoot').innerHTML = PARKING_ZONES.map(
    (z) => `
    <details class="nb-acc">
      <summary>🏨 ${esc(z.title)}・${esc(z.hotelName)}（${z.lots.length} 處）</summary>
      <div class="nb-acc-body">
        <div class="nb-btn-row">
          <a class="nb-pill-btn blue" href="${gmapsParkingUrl(z.regionQuery, false)}" target="_blank" rel="noopener">${uiIcon('parking')} 搜周邊</a>
          <a class="nb-pill-btn" href="${gmapsParkingUrl(z.regionQuery, true)}" target="_blank" rel="noopener">🚐 搜平面場</a>
        </div>
        ${z.lots
          .map(
            (l) => `
          <div class="row-item">
            <div style="min-width:0;flex:1;">
              <div style="font-size:13.5px;font-weight:900;">${esc(l.name)}</div>
              <div style="font-size:12px;color:var(--ink-soft);">${esc(l.note)}</div>
            </div>
            <a class="corner-ico-btn nav" href="${gmapsDirUrl(l.mapQuery)}" target="_blank" rel="noopener" aria-label="導航至 ${esc(l.name)}">🧭</a>
          </div>
        `
          )
          .join('')}
      </div>
    </details>
  `
  ).join('');
}

// ===== TAB 4: Flights, Hotels, Tolls & Checklist =====
function renderInfo() {
  const teams = state.team === 'all' ? TRIP_META.teams : TRIP_META.teams.filter((t) => t.id === state.team);
  const totalCheck = CHECKLIST.reduce((n, g) => n + g.items.length, 0);

  document.getElementById('infoRoot').innerHTML = `
    <details class="nb-acc" open>
      <summary>✈️ 星宇航班與各組日期</summary>
      <div class="nb-acc-body">
        ${TRIP_META.flights
          .map(
            (f) => `
          <div class="row-item">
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
          <div class="row-item">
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

    <details class="nb-acc">
      <summary>🏨 四間住宿總覽（點擊導航）</summary>
      <div class="nb-acc-body">
        ${HOTELS.map(
          (h) => `
          <div class="row-item">
            <div style="min-width:0;flex:1;">
              <div style="font-size:11.5px;font-weight:800;color:var(--yellow-deep);">${esc(h.dates)}（${esc(h.nights)}）</div>
              <div style="font-size:13.5px;font-weight:900;">${esc(h.name)}</div>
              <div style="font-size:12px;color:var(--ink-soft);">${esc(h.parkingNote)}</div>
            </div>
            <a class="corner-ico-btn nav" href="${gmapsDirUrl(h.mapQuery)}" target="_blank" rel="noopener" aria-label="導航至 ${esc(h.name)}">🧭</a>
          </div>
        `
        ).join('')}
      </div>
    </details>

    <details class="nb-acc">
      <summary>🛣️ 過路費與 KEP 結論</summary>
      <div class="nb-acc-body">
        <div class="nb-note-box" style="margin-bottom:4px;">💡 ${esc(TOLLS_AND_KEP.conclusion)}</div>
        ${TOLLS_AND_KEP.mustDo.map((m) => `<div style="font-size:12.5px;color:var(--ink-soft);">• ${esc(m)}</div>`).join('')}
      </div>
    </details>

    <details class="nb-acc">
      <summary>✅ 出發前必辦清單（${state.checked.size}/${totalCheck}）</summary>
      <div class="nb-acc-body">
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
    { id: 'all', html: '<span>🐾 全部 15 人（顯示全部 12 天）</span>' },
    ...TRIP_META.teams.map((t) => ({
      id: t.id,
      html: `<span style="display:inline-flex;align-items:center;gap:7px;">${teamIcon(t.id)} ${esc(t.name)}（${esc(t.arriveLabel)}–${esc(t.departLabel)}）</span>`,
    })),
  ];

  openSheet(
    '選擇組別（隱藏不相關日期）',
    opts
      .map(
        (o) =>
          `<button type="button" class="sheet-opt ${state.team === o.id ? 'active' : ''}" data-action="set-team" data-team="${o.id}">${o.html}${state.team === o.id ? '<span>✓</span>' : ''}</button>`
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
    '⏱️ 時間與過去行程顯示',
    `
      <div style="font-size:12px;font-weight:800;color:var(--ink-muted);">已結束行程顯示方式</div>
      <div class="sub-seg" style="margin-bottom:4px;">
        <button type="button" class="sub-seg-btn ${state.pastMode === 'hide' ? 'active' : ''}" data-action="set-past-mode" data-mode="hide">自動隱藏（可展開）</button>
        <button type="button" class="sub-seg-btn ${state.pastMode === 'dim' ? 'active' : ''}" data-action="set-past-mode" data-mode="dim">低亮度保留</button>
      </div>
      <div style="font-size:12px;font-weight:800;color:var(--ink-muted);">模擬旅途中時間</div>
      ${presets
        .map((p) => {
          const pMs = p.iso ? new Date(p.iso).getTime() : null;
          const active = state.simMs === pMs;
          return `<button type="button" class="sheet-opt ${active ? 'active' : ''}" data-action="apply-sim" data-iso="${p.iso}"><span>${esc(p.label)}</span>${active ? '<span>✓</span>' : ''}</button>`;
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
    item.alternatives?.length
      ? `
        <div style="font-size:12.5px;font-weight:900;color:var(--food-ink);margin-top:4px;">🍴 備案與周邊順遊</div>
        ${item.alternatives
          .map(
            (a) => `
          <div class="nb-card" style="margin-bottom:0;padding:10px 12px;">
            <div style="font-weight:900;font-size:13.5px;">${esc(a.name)}</div>
            <div style="font-size:12px;color:var(--ink-soft);margin-bottom:7px;">${esc(a.note)}</div>
            <div class="nb-btn-row">
              <a class="nb-pill-btn yellow" href="${gmapsDirUrl(a.mapQuery)}" target="_blank" rel="noopener">🧭 導航</a>
              <a class="nb-pill-btn blue" href="${gmapsParkingUrl(a.parkingQuery || a.mapQuery)}" target="_blank" rel="noopener">${uiIcon('parking')} 停車</a>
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
      ${item.openHours ? `<div style="font-size:12.5px;font-weight:800;color:var(--ink-soft);">🕒 ${esc(item.openHours)}</div>` : ''}
      ${
        item.highlights?.length
          ? `<div class="nb-card" style="margin-bottom:0;">
               ${item.highlights.map((h) => `<p style="font-size:13.5px;margin-bottom:5px;">• ${esc(h)}</p>`).join('')}
             </div>`
          : ''
      }
      ${item.familyAlert ? `<div class="nb-note-box" style="margin-bottom:0;">👶 ${esc(item.familyAlert)}</div>` : ''}
      ${item.parkingSummary ? `<div style="font-size:13px;font-weight:800;color:var(--park-blue);">${uiIcon('parking')} ${esc(item.parkingSummary)}</div>` : ''}
      ${
        item.hideActions
          ? ''
          : `<div class="nb-btn-row">
               <a class="nb-pill-btn yellow" href="${gmapsDirUrl(item.mapQuery)}" target="_blank" rel="noopener">🧭 Google 導航</a>
               <a class="nb-pill-btn" href="${gmapsPlaceUrl(item.mapQuery)}" target="_blank" rel="noopener">📍 查看地點</a>
               <button type="button" class="nb-pill-btn blue" data-action="open-parking-sheet" data-stop="${item.id}">${uiIcon('parking')} 停車場</button>
             </div>`
      }
      ${
        item.parkGuideId
          ? `<button type="button" class="nb-pill-btn yellow" data-action="jump-park" data-park="${item.parkGuideId}">${uiIcon('map')} 查看此園區場內地圖與表演</button>`
          : ''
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
      ${item.parkingSummary ? `<div style="font-size:13px;font-weight:800;">${esc(item.parkingSummary)}</div>` : ''}
      <div class="nb-note-box" style="margin-bottom:0;">🚐 大車限高請確認 2.0m–2.1m 以上，避開 1.55m 機械塔。</div>
      <a class="nb-pill-btn yellow" href="${gmapsParkingUrl(baseQ, false)}" target="_blank" rel="noopener">${uiIcon('parking')} Google Maps 找附近停車場</a>
      <a class="nb-pill-btn blue" href="${gmapsParkingUrl(baseQ, true)}" target="_blank" rel="noopener">🚐 專找平面／投幣停車場</a>
      ${
        zone
          ? `<div style="font-size:13px;font-weight:900;margin-top:4px;">飯店周邊精選（${zone.lots.length} 處）</div>
             ${zone.lots
               .map(
                 (l) => `
               <div class="row-item">
                 <div style="min-width:0;flex:1;">
                   <div style="font-size:13px;font-weight:900;">${esc(l.name)}</div>
                   <div style="font-size:12px;color:var(--ink-soft);">${esc(l.note)}</div>
                 </div>
                 <a class="corner-ico-btn nav" href="${gmapsDirUrl(l.mapQuery)}" target="_blank" rel="noopener" aria-label="導航至 ${esc(l.name)}">🧭</a>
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
      <div class="nb-note-box" style="margin-bottom:0;">🚐 建議先在飯店外下客與行李再停車，大車限高 2.0m+。</div>
      <div class="nb-btn-row">
        <a class="nb-pill-btn yellow" href="${gmapsParkingUrl(zone.regionQuery, false)}" target="_blank" rel="noopener">${uiIcon('parking')} 搜周邊</a>
        <a class="nb-pill-btn blue" href="${gmapsParkingUrl(zone.regionQuery, true)}" target="_blank" rel="noopener">🚐 搜平面場</a>
      </div>
      ${zone.lots
        .map(
          (l) => `
        <div class="row-item">
          <div style="min-width:0;flex:1;">
            <div style="font-size:13.5px;font-weight:900;">${esc(l.name)}</div>
            <div style="font-size:12px;color:var(--ink-soft);">${esc(l.note)}</div>
          </div>
          <a class="corner-ico-btn nav" href="${gmapsDirUrl(l.mapQuery)}" target="_blank" rel="noopener" aria-label="導航至 ${esc(l.name)}">🧭</a>
        </div>
      `
        )
        .join('')}
    `
  );
}

// ===== Render All & Tab Switching =====
function renderAll() {
  const visibleDays = getVisibleDays();
  const statusInfo = computeStatus(visibleDays);
  ensureValidDay(visibleDays, statusInfo.focusDayNum);
  renderHeader(statusInfo);

  if (state.tab === 'itinerary') renderItinerary();
  else if (state.tab === 'maps') renderMaps();
  else if (state.tab === 'parking') renderParking();
  else if (state.tab === 'info') renderInfo();
}

function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll('.nb-view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
  document.querySelectorAll('.nb-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  closeSheet();
  renderAll();
  window.scrollTo(0, 0);
}

// ===== Events =====
function setupEvents() {
  document.addEventListener('click', (e) => {
    // Allow direct external links inside cards without opening the detail sheet
    if (e.target.closest('a[data-stop-bubble="1"]')) return;
    const stopBubbleBtn = e.target.closest('button[data-stop-bubble="1"]');
    const el = stopBubbleBtn || e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;

    if (act === 'switch-tab') {
      switchTab(el.dataset.tab);
    } else if (act === 'select-day') {
      const n = Number(el.dataset.day);
      if (!n) return;
      state.selectedDayNum = n;
      state.showPastInDay = false;
      state.searchQuery = '';
      document.getElementById('daySearchInput').value = '';
      renderItinerary();
    } else if (act === 'toggle-food') {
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
      state.selectedDayNum = null;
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

  document.getElementById('daySearchInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderItinerary();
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

  document.getElementById('parkingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = document.getElementById('parkingInput').value.trim();
    if (v) window.open(gmapsParkingUrl(v, false), '_blank', 'noopener');
  });

  document.getElementById('parkingFlatBtn').addEventListener('click', () => {
    const v = document.getElementById('parkingInput').value.trim();
    if (v) window.open(gmapsParkingUrl(v, true), '_blank', 'noopener');
    else document.getElementById('parkingInput').focus();
  });

  setInterval(() => {
    if (state.simMs === null) renderAll();
  }, 30000);
}

setupEvents();
renderAll();
