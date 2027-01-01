const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const core=require('../assets/fuel-journey-core.js');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('output/map.html'),webSource=html.match(/function getNaverMapWebUrl\(station\) \{[\s\S]*?\n\}/)[0];
const naverWeb=new Function(webSource+';return getNaverMapWebUrl;')();
const station={name:'주식회사 A&B 장수주유소',address:'전남광주통합특별시 광산구 고봉로 239,(장수동)',lat:35.185168333813,lng:126.784489526959,route_eligible:true};
test('Naver web opens the station coordinates instead of searching its name and address',()=>{
 const url=new URL(naverWeb(station));
 assert.equal(url.hostname,'map.naver.com');assert.ok(!url.pathname.includes('search'));
 assert.equal(url.searchParams.get('lat'),'35.185168');assert.equal(url.searchParams.get('lng'),'126.784490');
 assert.equal(url.searchParams.get('title'),station.name);assert.ok(!decodeURIComponent(url.href).includes('고봉로'));
});
test('Kakao opens a pin at the station, not an empty directions form',()=>{
 assert.equal(core.links(station,'https://example.test').kakao,'https://map.kakao.com/link/map/'+encodeURIComponent(station.name)+',35.185168333813,126.784489526959');
});
test('Naver app shows the station place; Android falls back to the same coordinates',()=>{
 const web=naverWeb(station),ios=core.naverPlaceUrl(station,'https://example.test'),android=core.naverPlaceUrl(station,'https://example.test',web);
 assert.match(ios,/^nmap:\/\/place\?/);const q=new URLSearchParams(ios.split('?')[1]);
 assert.deepEqual([q.get('lat'),q.get('lng'),q.get('name'),q.get('appname')],['35.185168333813','126.784489526959',station.name,'https://example.test']);
 assert.ok(!ios.includes('+'),'앱은 +를 공백으로 읽지 않을 수 있다');
 assert.match(android,/^intent:\/\/place\?.*#Intent;scheme=nmap;.*package=com\.nhn\.android\.nmap;/);
 assert.ok(android.includes('S.browser_fallback_url='+encodeURIComponent(web)+';end'));
 assert.throws(()=>core.naverPlaceUrl({...station,lat:0},'x'));
});
for(const file of ['assets/fuel-ui/journey.js','design/onnuri-fuel-v2/journey.js'])test(file+' opens the selected station on phone and desktop',()=>{
 const source=read(file).match(/function openNaver\(selected\)\{[\s\S]*?\n  \}/)[0];
 const run=(mobile,userAgent)=>{const calls=[];
  new Function('core','location','navigator','window','isMobileDevice','openExternalUrl','getNaverMapWebUrl',source+';return openNaver;')(core,{origin:'https://example.test'},{userAgent},{open:(...a)=>calls.push(['open',...a])},()=>mobile,(...a)=>calls.push(['external',...a]),naverWeb)(station);return calls[0];};
 const web=naverWeb(station);
 assert.deepEqual(run(false,'Mac'),['open',web,'_blank','noopener']);
 const ios=run(true,'iPhone');assert.match(ios[1],/^nmap:/);assert.equal(ios[2],web);
 const android=run(true,'Android');assert.match(android[1],/^intent:/);assert.equal(android[2],null);
});
test('the list shown when the map fails links to the position, or the name alone without coordinates',()=>{
 const expression=read('assets/nationwide-ui.js').match(/node\.href=(.*?);node\.target/)[1],href=new Function('station','return '+expression);
 assert.equal(href(station),'https://map.kakao.com/link/map/'+encodeURIComponent(station.name)+',35.185168333813,126.784489526959');
 assert.equal(href({...station,lat:null,lng:null}),'https://map.kakao.com/link/search/'+encodeURIComponent(station.name));
});
test('a stop on the way is sent as a waypoint, with spaces kept readable in both apps',()=>{
 const route=require('../assets/route-core.js'),from={lat:35.16,lng:126.85,name:'광주 시청'},to={lat:34.79,lng:126.38,name:'목포역'};
 const naver=route.naverUrl(from,station,to,false,'example.test'),q=new URLSearchParams(naver.split('?')[1]);
 assert.ok(!naver.includes('+'));assert.equal(q.get('sname'),'광주 시청');assert.equal(q.get('v1name'),station.name);assert.equal(q.get('v1lat'),String(station.lat));assert.equal(q.get('dname'),'목포역');
 assert.equal(route.kakaoUrl(from,station,to).split('/').length,9);assert.ok(route.kakaoUrl(from,station,to).includes(encodeURIComponent(station.name)+',35.185168333813'));
});
test('the public web shows the on-the-way search',()=>{
 const css=read('assets/fuel-ui/web.css'),hidden=css.split('}').filter(rule=>rule.includes('display:none!important')).join('');
 for(const id of ['#routeModeBtn','#tripPanel','#tripLauncher','.station-via'])assert.ok(!hidden.includes(id),id);
});
