// Starts the desktop app, saves, restarts, and checks a damaged diary is never overwritten.
// Run: node scripts/desktop-check.cjs <empty folder> [path to the built .exe]
const { _electron } = require("playwright"); const fs=require("fs"),assert=require("assert"),S=process.argv[2],exe=process.argv[3];
(async()=>{ fs.rmSync(S+"/ud",{recursive:true,force:true});
 const run=()=>_electron.launch({executablePath:exe||require("electron"),args:[...(exe?[]:["."]),"--no-sandbox","--user-data-dir="+S+"/ud"]});
 let a=await run(),w=await a.firstWindow(); w.setDefaultTimeout(8000);
 const errs=[];w.on("console",m=>m.type()==="error"&&errs.push(m.text()));
 await w.getByLabel(/Emergency number/).fill("112"); await w.getByRole("button",{name:/I understand/}).click();
 await w.getByRole("button",{name:/Daily check-in/}).click(); await w.getByRole("button",{name:"None of these"}).click(); await w.getByRole("button",{name:/Everything is as usual/}).click(); await w.getByRole("heading",{name:"Your usual day"}).waitFor();
 await w.waitForTimeout(300); await a.close(); assert(fs.existsSync(S+"/ud/diary.json"));
 a=await run(); w=await a.firstWindow(); await w.getByRole("heading",{name:"Your usual day"}).waitFor(); await w.screenshot({path:S+"/desktop.png"});
 console.log("lock available:",await w.evaluate(()=>!!crypto.subtle),"node leaked:",await w.evaluate(()=>typeof require),"errors:",errs); await a.close();
 fs.writeFileSync(S+"/ud/diary.json","{broken"); a=await run(); w=await a.firstWindow(); await w.getByText("could not be read").waitFor(); await a.close(); assert.equal(fs.readFileSync(S+"/ud/diary.json","utf8"),"{broken"); console.log("desktop ok");
})().catch(e=>{console.error(e);process.exit(1)})
