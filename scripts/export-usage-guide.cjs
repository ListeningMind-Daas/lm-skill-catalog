// 직무별 활용 안내(lib/usage-guide.ts)를 메일에 첨부할 수 있는 단독 HTML 한 장으로 내보낸다.
// 화면 페이지(/skills/usage-guide)와 같은 편집 데이터를 읽는다. 외부 스크립트 · 글꼴을 불러오지 않는다.
//   npm run catalog                      # data/library.json · data/data-api.json 이 있어야 한다
//   npm run guide:export -- <출력 파일> [공개 주소]
// 공개 주소 기본값은 스킬 · 데이터 API 문서가 열리는 카탈로그 주소다(스킬 · API 링크가 여기로 간다).
const fs=require("fs"),path=require("path");
const W=path.join(__dirname,"..");
const [OUT,BASE="https://lm-skill-catalog.vercel.app/ko/daas"]=process.argv.slice(2);
if(!OUT){console.error("쓰는 법: npm run guide:export -- <출력 파일> [공개 주소]");process.exit(2);}
const ts=require(path.join(W,"node_modules/typescript"));
const js=ts.transpileModule(fs.readFileSync(path.join(W,"lib/usage-guide.ts"),"utf8"),{compilerOptions:{module:"commonjs",target:"es2019"}}).outputText;
const m={exports:{}}; new Function("module","exports",js)(m,m.exports); const G=m.exports;
const lib=JSON.parse(fs.readFileSync(path.join(W,"data/library.json"),"utf8")).skills;
const nav=JSON.parse(fs.readFileSync(path.join(W,"data/data-api.json"),"utf8")).nav;
const label=new Map(nav.map(a=>[a.path,a.label]));
const anchor=ep=>`${BASE}/api/${ep.replace(/^\//,"").replace(/[\/_]/g,"-")}`;
const tasks={};
for(const [id,t] of Object.entries(G.GUIDE_TASKS)){
  tasks[id]={...t,
    skills:t.skills.map(f=>{if(!lib[f])throw new Error("스킬 없음 "+f);return{folder:f,title:lib[f].title,url:`${BASE}/skills/${f}`}}),
    endpoints:t.endpoints.map(p=>{if(!label.get(p))throw new Error("엔드포인트 없음 "+p);return{path:p,label:label.get(p),url:anchor(p)}}),
    apps:t.apps.map(n=>{if(!G.GUIDE_APPS[n])throw new Error("앱 없음 "+n);return{name:n,...G.GUIDE_APPS[n]}})};
}
const DATA={roles:G.GUIDE_ROLES,tasks,title:G.GUIDE_TITLE,summary:G.GUIDE_SUMMARY};
const tpl=fs.readFileSync(path.join(__dirname,"usage-guide-standalone.html"),"utf8");
if(!tpl.includes("__DATA__"))throw new Error("자리 표시 없음");
fs.writeFileSync(OUT,tpl.replace("__DATA__",()=>JSON.stringify(DATA).replace(/</g,"\\u003c")).replace(/__LIB__/g,`${BASE}/skills`));
console.log("roles",DATA.roles.length,"tasks",Object.keys(tasks).length,"→",OUT);
