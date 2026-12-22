// Texte agrandi : les mêmes contrôles de mise en page que miseenpage.js, avec le texte du téléphone réglé à 130 % (accessibilité Android),
// sur un téléphone de 360 px de large. Aucun texte ne doit déborder, sortir de sa carte ou être coupé.
const { spawnSync } = require('child_process'); const path=require('path'), os=require('os');
const r=spawnSync(process.execPath,[path.join(__dirname,'miseenpage.js'),'tests/fixture-export.json',path.join(os.tmpdir(),'hs-agrandi'),'360'],{env:{...process.env,TEXTE:'130'},stdio:'inherit'});
process.exit(r.status==null?1:r.status);
