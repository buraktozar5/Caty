// quick analysis of hand-made maps: node tools/try.js file.json
const E=require('../www/js/engine.js');
const defs=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));
for(const d of defs){const L=E.parse(d);const a=E.analyze(L);const s=E.solve(L,E.initialState(L));
console.log(d.id, d.map[0].length+'x'+d.map.length,'kits',L.kittens,'opt',a&&a.opt,'states',a&&a.total,'dead',a&&a.dead,'stuck',a&&a.stuck,'path',s&&s.path.map(x=>'URDL'[x]).join(''));}
