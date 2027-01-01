const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const core = require('../assets/route-core.js');

function setup(options={}) {
  const html = fs.readFileSync('output/map.html','utf8');
  class Element {
    constructor() {this.value='';this.textContent='';this.children=[];this.listeners={};this.classList={add(){},remove(){}};}
    addEventListener(type,fn) {(this.listeners[type] ||= []).push(fn);}
    async emit(type,extra={}) {for(const fn of this.listeners[type]||[]) await fn({preventDefault(){},...extra});}
    replaceChildren(...nodes) {this.children=nodes;}
    append(node) {this.children.push(node);}
    focus() {}
    blur() {}
    setAttribute() {}
  }
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
  const el = id => {assert.ok(elements[id],`Missing HTML element: ${id}`);return elements[id];};
  for (const match of html.matchAll(/<select id="([^"]+)"[^>]*>\s*<option value="([^"]+)"/g)) el(match[1]).value=match[2];
  const lookups=[], gps=[],roads=[],draws=[];
  let now=10000;
  const sandbox={GasRouteCore:core,GasRegionalCurrency:require('../assets/regional-currency.js'), document:{getElementById:el,querySelector:()=>({dataset:{filter:'all'}}),createElement:()=>new Element()},
    window:{GasRouteMap:{clear(){draws.push(null);},show(...args){draws.push(args);},fit(){}}}, MERCHANT_STATUS:{}, STATIONS:options.stations||[], PRICES:{},
    GasMerchantDisplay:require('../assets/merchant-display.js'),
    navigator:{userAgent:''},location:{hostname:'example.test'},Date:{now:()=>now+=2000},setTimeout,clearTimeout,AbortController,DOMException,
    fetch:async url=>{roads.push(url);if(options.down?.(url))return {ok:false,status:503};return {ok:true,json:async()=>options.road?options.road(url):{code:'Error'}};},
    kakao:{maps:{services:{Status:{OK:'OK'},Places:class{keywordSearch(q,cb){lookups.push({q,cb});}}}}},
    locateUser:()=>new Promise((resolve,reject)=>gps.push({resolve,reject}))};
  vm.runInNewContext(fs.readFileSync('assets/route-planner.js','utf8'),sandbox);
  async function selectDestination() {
    el('tripDestination').value='목포역';await el('tripForm').emit('submit');
    lookups.at(-1).cb([{place_name:'목포역',y:'34.791',x:'126.386',address_name:'전남 목포시'}],'OK');
    await el('tripChoices').children[0].emit('click');
  }
  async function selectStart() {
    el('tripStart').value='광주송정역';await el('tripSearchStart').emit('click');
    lookups.at(-1).cb([{place_name:'광주송정역',y:'35.138',x:'126.791',address_name:'광주'}],'OK');
    await el('tripChoices').children[0].emit('click');
  }
  return {el,lookups,gps,roads,draws,selectDestination,selectStart,chooseStation:sandbox.window.GasRoutePlanner.chooseStation};
}

test('destination search and selection never request GPS; button advances and editing invalidates it',async()=>{
  const {el,gps,selectDestination}=setup();
  await selectDestination();
  assert.equal(gps.length,0);
  assert.equal(el('tripRecommend').textContent,'가는 길 주유소 찾기');
  el('tripDestination').value='다른 장소';await el('tripDestination').emit('input');
  assert.equal(el('tripRecommend').textContent,'목적지 검색');
});
test('Korean composition Enter never submits a place search',async()=>{
  const {el,lookups}=setup();el('tripDestination').value='목포';
  await el('tripDestination').emit('keydown',{key:'Enter',isComposing:true});
  await el('tripDestination').emit('keydown',{key:'Enter',keyCode:229});
  assert.equal(lookups.length,0);
});
test('route defaults include all payment methods; first-open filters are retained on reopen',async()=>{
  const {el}=setup();
  el('tripPanel').open=true;await el('tripPanel').emit('toggle');
  assert.equal(el('tripPayment').value,'all');assert.equal(el('tripMethod').value,'any');
  assert.equal(el('tripMethod').disabled,true);
  el('tripPayment').value='onnuri';await el('tripPayment').emit('change');
  el('tripMethod').value='paper';await el('tripMethod').emit('change');
  await el('tripPanel').emit('toggle');
  assert.equal(el('tripMethod').value,'paper');
  assert.match(el('tripSettingsSummary').textContent,/온누리 · 지류/);
});
test('location denial reveals manual start entry without losing the selected destination',async()=>{
  const {el,gps,selectDestination}=setup();await selectDestination();
  const pending=el('tripForm').emit('submit');
  assert.equal(gps.length,1);gps[0].reject(new Error('위치 권한을 허용하거나 출발지를 직접 검색하세요.'));
  await pending;
  assert.equal(el('tripSettings').open,true);assert.equal(el('tripRecommend').disabled,false);
  assert.equal(el('tripRecommend').textContent,'가는 길 주유소 찾기');
});
test('editing destination while GPS is pending cancels the old request',async()=>{
  const {el,gps,selectDestination}=setup();await selectDestination();
  const pending=el('tripForm').emit('submit');
  el('tripDestination').value='다른 목적지';await el('tripDestination').emit('input');
  gps[0].resolve({lat:35.16,lng:126.85});await pending;
  assert.equal(el('tripStart').value,'');
  assert.equal(el('tripRecommend').textContent,'목적지 검색');
  assert.match(el('tripStatus').textContent,/취소/);
});

test('selected endpoints automatically draw the road and list only stations strictly below 5-minute detour',async()=>{
 const s={id:'one',name:'경로 주유소',lat:35,lng:126.6,payment_types:['onnuri'],fuel_kind:'liquid',route_eligible:true};
 const f=setup({stations:[s],road:url=>url.includes('/route/')?{code:'Ok',routes:[{duration:600,distance:5000,geometry:{type:'LineString',coordinates:[[126.791,35.138],[126.6,35],[126.386,34.791]]}}]}:{code:'Ok',durations:[[0,600,300],[600,0,300],[300,400,0]],distances:[[0,5000,3000],[5000,0,3000],[3000,3000,0]],sources:[{distance:0},{distance:0},{distance:2}]}});
 await f.selectStart();assert.equal(f.roads.length,0);await f.selectDestination();
 assert.equal(f.gps.length,0);assert.equal(f.roads.length,2);assert.ok(f.roads[0].includes('/route/'));
 assert.equal(f.draws.filter(Boolean).at(-1)[3][0].id,'one');
 assert.deepEqual(f.el('tripResults').children.map(c=>c.className),['trip-zone','trip-result','trip-note trip-basis']);assert.equal(f.el('tripResults').children[0].textContent,'가는 길 1곳');assert.match(f.el('tripStatus').textContent,/추천 1곳 · 가장 적게 돌아가는 곳은 1번 경로 주유소/);
 assert.match(f.el('tripRouteSummary').textContent,/광주송정역.*목포역[^]*5.0km/);
 const detour=f.el('tripResults').children[1].children.find(c=>c.className==='trip-travel').textContent;assert.match(detour,/^(약 \d+분 더 걸려요 · [\d.]+km 추가|거의 돌아가지 않아요)$/);
 await f.el('tripClear').emit('click');assert.equal(f.draws.at(-1),null);assert.equal(f.el('tripResults').children.length,0);
});

test('no matching stations still leaves the actual road visible and changeable',async()=>{
 const f=setup({road:()=>({code:'Ok',routes:[{duration:600,distance:5000,geometry:{type:'LineString',coordinates:[[126.791,35.138],[126.386,34.791]]}}]})});
 await f.selectStart();await f.selectDestination();
 assert.ok(f.draws.some(Boolean));assert.equal(f.el('tripShowMap').hidden,false);assert.match(f.el('tripStatus').textContent,/조건에 맞는 주유소가 없습니다/);
 assert.equal(f.el('tripRefresh').disabled,false);
});
test('a late start-place response cannot replace newer destination choices',async()=>{
 const f=setup();f.el('tripStart').value='광주송정역';await f.el('tripSearchStart').emit('click');const old=f.lookups.at(-1);
 f.el('tripDestination').value='목포역';await f.el('tripForm').emit('submit');const latest=f.lookups.at(-1);
 latest.cb([{place_name:'목포역',y:'34.791',x:'126.386',address_name:'전남'}],'OK');
 old.cb([{place_name:'광주송정역',y:'35.138',x:'126.791',address_name:'광주'}],'OK');
 assert.match(f.el('tripChoices').children[0].textContent,/목포역/);
});
test('manual start edits while location is pending cannot be overwritten by the old GPS',async()=>{
 const f=setup();const pending=f.el('tripLocation').emit('click');assert.equal(f.el('tripLocation').disabled,true);
 f.el('tripStart').value='직접 고른 출발지';await f.el('tripStart').emit('input');
 f.gps[0].resolve({lat:35.16,lng:126.85});await pending;
 assert.equal(f.el('tripStart').value,'직접 고른 출발지');assert.equal(f.el('tripLocation').disabled,false);
});
test('repeated compare submissions while waiting for a start make only one location request',async()=>{
 const f=setup();await f.selectDestination();const pending=f.el('tripForm').emit('submit');await f.el('tripForm').emit('submit');assert.equal(f.gps.length,1);
 f.gps[0].reject(new Error('denied'));await pending;assert.equal(f.el('tripRecommend').disabled,false);
});
test('a station chosen before the destination is remembered through manual endpoint selection',async()=>{
 const f=setup(),station={id:'chosen',name:'선택한 주유소',address:'주소',lat:35,lng:126.6,payment_types:['onnuri'],route_eligible:true};
 await f.chooseStation(station);assert.equal(f.gps.length,0);assert.match(f.el('tripStatus').textContent,/선택한 주유소/);
 await f.selectDestination();assert.equal(f.el('tripRecommend').textContent,'이 주유소에 들렀다 가기');
 await f.selectStart();assert.equal(f.roads.length,0);assert.equal(f.el('tripResults').children.length,1);assert.match(f.el('tripStatus').textContent,/선택한 주유소/);
 await f.el('tripClear').emit('click');assert.equal(f.el('tripRecommend').textContent,'가는 길 주유소 찾기');
});

const zoneStations=[['way','가는 길 주유소',34.97,126.59],['end','목적지 주유소',34.795,126.39],['start','출발 주유소',35.135,126.787]]
 .map(([id,name,lat,lng])=>({id,name,lat,lng,payment_types:['onnuri'],fuel_kind:'liquid',route_eligible:true}));
const headings=f=>f.el('tripResults').children.filter(c=>c.className==='trip-zone').map(c=>c.textContent);
test('road service outage falls back to labelled straight-line picks in three groups without invented times',async()=>{
 const f=setup({stations:zoneStations,down:()=>true});await f.selectStart();await f.selectDestination();
 assert.equal(f.roads.length,1);
 assert.deepEqual(headings(f),['출발지 근처 1곳','가는 길 1곳','목적지 근처 1곳']);
 const drawn=f.draws.filter(Boolean).at(-1);
 assert.equal(drawn[0].straight,true);assert.deepEqual(Array.from(drawn[3],s=>s.id),['start','way','end']);assert.equal(drawn[4].length,3);
 assert.match(f.el('tripStatus').textContent,/직선거리 기준/);assert.doesNotMatch(f.el('tripRouteSummary').textContent,/분/);
 const travel=f.el('tripResults').children[1].children.find(c=>c.className==='trip-travel').textContent;
 assert.match(travel,/직선거리 기준/);assert.doesNotMatch(travel,/NaN|초/);
 assert.equal(f.el('tripRefresh').hidden,false);assert.equal(f.el('tripRecommend').disabled,false);
});
test('when only the comparison fails, the real road stays and picks are labelled as straight-line',async()=>{
 const road={code:'Ok',routes:[{duration:3600,distance:60000,geometry:{type:'LineString',coordinates:[[126.791,35.138],[126.59,34.97],[126.386,34.791]]}}]};
 const f=setup({stations:zoneStations,road:()=>road,down:url=>url.includes('/table/')});await f.selectStart();await f.selectDestination();
 assert.equal(f.draws.filter(Boolean).at(-1)[0].straight,undefined);assert.equal(headings(f).length,3);
 assert.match(f.el('tripStatus').textContent,/직선거리 기준/);assert.match(f.el('tripRouteSummary').textContent,/약 60분/);
});
test('an answer of "no road" is reported, not replaced by a straight line',async()=>{
 const f=setup({stations:zoneStations,road:()=>({code:'NoRoute'})});await f.selectStart();await f.selectDestination();
 assert.equal(f.draws.filter(Boolean).length,0);assert.match(f.el('tripStatus').textContent,/자동차 경로를 찾지 못했습니다/);
});
test('results show the map-data credit and one clearly best stop; the note says how picks were made',async()=>{
 const html=fs.readFileSync('output/map.html','utf8'),css=fs.readFileSync('assets/fuel-ui/web.css','utf8');
 assert.match(html,/class="trip-note trip-attribution">[^\n]*© OpenStreetMap/);
 assert.match(css,/\.has-results \.trip-disclosure\{display:block\}/);
 const f=setup({stations:zoneStations,down:()=>true});await f.selectStart();await f.selectDestination();
 const cards=f.el('tripResults').children.filter(c=>c.className==='trip-result');
 assert.equal(cards.filter(c=>c.children.some(x=>x.className==='trip-best')).length,1);
 assert.match(f.el('tripResults').children.at(-1).textContent,/곳 비교.*실시간 교통과 주유시간은 빠져/);
});
test('경유 is only ever the fuel name; route stops use 가는 길 and 들렀다 가기',()=>{
 const sources=['assets/route-planner.js','assets/route-window.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
 assert.doesNotMatch(sources.replaceAll('휘발유·경유',''),/경유/);
 const html=fs.readFileSync('output/map.html','utf8'),panel=html.slice(html.indexOf('id="tripLauncher"'),html.indexOf('<div id="map">'));
 assert.doesNotMatch(panel.replaceAll('휘발유·경유',''),/경유/);
 assert.doesNotMatch(html,/네이버지도|지도앱/);
});
