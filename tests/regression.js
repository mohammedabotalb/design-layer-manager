// Run with Node.js 18+: node tests/regression.js
// These are mocks, not Photoshop runtime tests.
const fs = require("node:fs");
const path = require("node:path");
function regression(scripts) {
    const results=[];
    function check(name, condition) { if(!condition) throw new Error(name); results.push(name); }
    const strip=s=>s.replace(/^#target photoshop\r?\n/,"");
    for(const p of Object.keys(scripts)) {
        new Function(strip(scripts[p]));
        results.push("syntax: "+p);
    }
    function exportMock(cfg={}) {
        const alerts=[], written={}, pngs=[], closes=[];
        const layers=[
            {name:"=Title",visible:true,typename:"ArtLayer"},
            {name:"Hidden",visible:false,typename:"ArtLayer"},
            {name:"Group",visible:true,typename:"LayerSet"},
            {name:"Background",visible:true,typename:"ArtLayer",isBackgroundLayer:true}
        ];
        const before=JSON.stringify(layers);
        let folders=0, ticks=0, stop, drop=0, checks=0, duplicateCount=0;
        const src={mode:1,bitsPerChannel:8,layers,duplicate(){
            duplicateCount++;
            const ls=layers.map(x=>({...x}));
            return {layers:ls,saveAs(out){
                const visible=ls.map((l,i)=>l.visible?i:-1).filter(i=>i>=0);
                if(visible.length!==1)throw Error("isolation error");
                if(cfg.fail===visible[0]){written[out.fsName]="partial";throw Error("save failed");}
                written[out.fsName]="png";pngs.push(out.fsName.split("/").pop());
            },close(){closes.push(1);if(cfg.cleanup&&closes.length===1)throw Error("close failed");}};
        }};
        const app={documents:cfg.noDoc?[]:[src],activeDocument:src,displayDialogs:"original"};
        if(cfg.cmyk)src.mode=2;
        function control(type){
            return {type,items:[],add(t,a,b){
                const x=control(t);
                if(t==="item"){x.index=this.items.length;this.items.push(x);}
                if(t==="dropdownlist"){const n=drop++;Object.defineProperty(x,"selection",{get(){return {index:n===0?(cfg.custom?1:0):(cfg.generic?1:0)}},set(v){}});}
                if(t==="checkbox"){const n=checks++;Object.defineProperty(x,"value",{get(){return n===0?!!cfg.hidden:!cfg.noGroups},set(v){}});}
                if(t==="listbox")x.selection=cfg.selected===undefined?null:(Array.isArray(cfg.selected)?cfg.selected.map(index=>({index})):{index:cfg.selected});
                if(t==="button"&&b==="Cancel after current layer")stop=x;
                return x;
            },show(){if(type==="palette"&&cfg.noPalette)throw Error("palette unavailable");return cfg.cancelSettings?0:1;},
            update(){if(type==="palette"&&cfg.cancelProgress&&++ticks===3)stop.onClick();},
            close(){if(this.onClose)this.onClose();}};
        }
        function W(type){return control(type);}
        function Folder(p){this.fsName=p;this.exists=false;this.create=()=>{folders++;return true;};}
        Folder.selectDialog=()=>cfg.cancelFolder?null:{fsName:"/tmp"};
        function F(p){this.fsName=p;Object.defineProperty(this,"exists",{get:()=>p in written});this.open=()=>!(cfg.markerFail&&p.endsWith(".txt"));this.write=s=>{written[p]=s;return !(cfg.manifestFail&&p.endsWith(".csv"));};this.close=()=>true;this.remove=()=>((cfg.markerRemoveFail&&p.endsWith(".txt"))||(cfg.partialRemoveFail&&p.endsWith(".png")))?false:delete written[p];}
        new Function("app","Window","Folder","File","DocumentMode","BitsPerChannelType","DialogModes","PNGSaveOptions","Extension","SaveOptions","alert",strip(scripts["scripts/export-layers.jsx"]))(app,W,Folder,F,{RGB:1},{EIGHT:8},{NO:0},function(){},{LOWERCASE:1},{DONOTSAVECHANGES:1},x=>alerts.push(x));
        return {pngs,folders,alerts,duplicateCount,marker:Object.keys(written).some(p=>p.endsWith("DLM-export-incomplete.txt")),manifest:Object.entries(written).find(([k])=>k.endsWith(".csv"))?.[1]||"",partial:Object.values(written).includes("partial"),restored:app.activeDocument===src&&app.displayDialogs==="original"&&JSON.stringify(layers)===before};
    }
    const a=exportMock(), b=exportMock({custom:true,selected:[1,3],hidden:true,generic:true}), c=exportMock({custom:true,selected:2,noGroups:true}), d=exportMock({fail:2}), e=exportMock({cancelProgress:true}), f=exportMock({cleanup:true}), g=exportMock({noPalette:true}), h=exportMock({manifestFail:true}), i=exportMock({cancelSettings:true}), j=exportMock({cancelFolder:true}), k=exportMock({cmyk:true}), l=exportMock({noDoc:true}), m=exportMock({custom:true,selected:0});
    check("default visible export and original indices",a.pngs.join()==="0001-=Title.png,0003-Group.png,0004-Background.png");
    check("CSV formula escape",a.manifest.includes("\"'=Title\""));
    check("hidden skip",a.manifest.includes("hidden; skipped"));
    check("selective hidden export and generic filenames",b.pngs.join()==="0002-layer.png,0004-layer.png");
    check("not-selected status",b.manifest.includes("not selected"));
    check("empty eligible selection creates no output",c.folders===0);
    check("failed save cleans partial output",d.manifest.includes("save failed")&&!d.partial);
    check("cooperative cancellation retains completed PNG",e.pngs.length===1&&e.manifest.includes("cancelled; not processed"));
    check("cleanup failure stops subsequent exports",f.pngs.length===1&&f.manifest.includes("stopped after cleanup failure"));
    check("palette fallback",g.pngs.length===3);
    check("manifest failure reported",h.alerts[0].includes("Manifest: failed"));
    check("settings cancel creates no folder",i.folders===0);
    check("folder cancel creates no folder",j.folders===0);
    check("unsupported mode refused",k.folders===0&&k.alerts[0].includes("8-bit RGB"));
    check("no document refused",l.folders===0&&l.alerts[0].includes("Open a document"));
    check("single selection",m.pngs.join()==="0001-=Title.png");
    check("mock source and dialog state restored",[a,b,c,d,e,f,g,h,i,j,k,l,m].every(x=>x.restored));
    check("export safety marker cleared on completion and cancellation",!a.marker&&!e.marker);
    check("export safety marker retained on manifest failure",h.marker&&h.alerts[0].includes("rebuild is blocked"));
    check("export safety marker retained on cleanup failure",f.marker);
    const markerFail=exportMock({markerFail:true}), markerRemoveFail=exportMock({markerRemoveFail:true});
    check("marker creation failure stops before PNG writes",markerFail.pngs.length===0&&markerFail.duplicateCount===0&&markerFail.alerts[0].includes("Cannot create export safety marker"));
    check("marker removal failure blocks rebuild and reports warning",markerRemoveFail.marker&&markerRemoveFail.alerts[0].includes("rebuild is blocked"));
    const partialFailure=exportMock({fail:0,partialRemoveFail:true});
    check("unremovable partial PNG stops further exports",partialFailure.duplicateCount===1&&partialFailure.partial&&partialFailure.marker&&partialFailure.alerts[0].includes("Incomplete PNG could not be removed"));
    function rebuildMock(cfg={}) {
        const alerts=[], opened=[], closed=[], confirms=[];
        function pngBytes(name){
            const w=cfg.headerMismatch&&name==="0001-Top.png"?10:cfg.zeroSize?0:800, h=600;
            const bytes=[137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82];
            function put(n){bytes.push((n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255);}
            put(w);put(h);bytes.push(8,6,0,0,0);
            let crc=-1;
            for(let k=12;k<29;k++){crc^=bytes[k];for(let b=0;b<8;b++)crc=(crc>>>1)^((crc&1)?0xEDB88320:0);}
            put((crc^-1)>>>0);
            if(cfg.badSignature)bytes[0]=0;
            if(cfg.badCrc)bytes[29]^=1;
            if(cfg.badIhdr)bytes[12]=0;
            return String.fromCharCode(...(cfg.shortHeader?bytes.slice(0,20):bytes));
        }
        function F(name){this.name=name.split("/").pop();this.fsName="/tmp/"+this.name;this.exists=(this.name==="manifest.csv"&&cfg.manifest!==undefined)||(this.name==="DLM-export-incomplete.txt"&&!!cfg.marker);this.open=()=>this.name==="manifest.csv"?!cfg.readFail:!cfg.pngReadFail;this.read=()=>this.name==="manifest.csv"?cfg.manifest:pngBytes(this.name);this.close=()=>true;}F.decode=s=>s;
        const files=(cfg.names||["0001-Top.png","0003-Bottom.png","manifest.csv"]).map(n=>new F(n));
        const unit=n=>({as:()=>n});
        const original={fullName:new F("original.psd")};
        if(cfg.alreadyOpen)original.fullName=new F("0001-Top.png");
        const app={documents:[original],activeDocument:original,displayDialogs:"original",open(f){
            opened.push(f.name); const doc={mode:1,bitsPerChannel:8,width:unit(cfg.mismatch&&f.name==="0001-Top.png"?10:800),height:unit(600),activeLayer:{isBackgroundLayer:true},close(){closed.push(f.name);if(cfg.inputCloseFail&&f.name==="0001-Top.png")throw Error("input close failed");},duplicate(){
                const base={isBackgroundLayer:true},o={activeLayer:base,layers:[base],close(){closed.push("output");if(cfg.outputCloseFail)throw Error("output close failed");}};return o;
            }};
            doc.activeLayer.duplicate=(target)=>{const layer={};target.layers.unshift(layer);return layer;};
            this.activeDocument=doc;return doc;
        }};
        const folder={fsName:"/tmp",getFiles:fn=>files.filter(fn)};
        new Function("app","Folder","File","$","confirm","alert","DocumentMode","BitsPerChannelType","DialogModes","ElementPlacement","SaveOptions",strip(scripts["scripts/rebuild-layers.jsx"]))(app,{selectDialog:()=>cfg.cancelFolder?null:folder},F,{os:"Windows"},s=>{confirms.push(s);return !cfg.cancel;},x=>alerts.push(x),{RGB:1},{EIGHT:8},{NO:0},{PLACEATBEGINNING:1},{DONOTSAVECHANGES:1});
        return {alerts,opened,closed,confirms,active:app.activeDocument,original,restored:app.displayDialogs==="original"};
    }
    const n=rebuildMock(), o=rebuildMock({names:["0001-A.png","1-B.png"]}), p=rebuildMock({mismatch:true}), q=rebuildMock({alreadyOpen:true}), r=rebuildMock({cancel:true}), t=rebuildMock({names:["manifest.csv"]});
    check("rebuild imports bottom first",n.opened.join()==="0003-Bottom.png,0001-Top.png");
    check("rebuild mock stack order and names",n.active.layers.map(x=>x.name).join()==="Top,Bottom");
    check("duplicate index rejected",o.opened.length===0&&o.alerts[0].includes("Duplicate"));
    check("incompatible size discards output",p.closed.includes("output")&&p.active===p.original);
    check("already-open file refused",q.opened.length===0&&q.alerts[0].includes("already-open"));
    check("rebuild cancellation",r.opened.length===0);
    check("no numbered PNG rejected",t.opened.length===0&&t.alerts[0].includes("No numbered"));
    check("rebuild restores mock dialog mode",[n,o,p,q,r,t].every(x=>x.restored));


    const header="index,name,file,status\r\n";
    const valid=header+'1,"Top, ""quoted""\nname","0001-Top.png","exported"\r\n2,"Hidden","","hidden; skipped"\r\n3,"Bottom","0003-Bottom.png","exported"';
    const mv=rebuildMock({manifest:"\uFEFF"+valid}), mm=rebuildMock({manifest:valid.replace("0003-Bottom.png","0003-Missing.png")}), mx=rebuildMock({manifest:valid,names:["0001-Top.png","0003-Bottom.png","0004-Orphan.png"]}), mf=rebuildMock({manifest:valid.replace("hidden; skipped","error: save failed")}), mt=rebuildMock({manifest:valid.replace('"exported"','"exported')}), mg=rebuildMock({manifest:valid.replace('2,"Hidden"','4,"Hidden"')}), mr=rebuildMock({manifest:valid,readFail:true});
    check("manifest validates BOM, quoted comma, escaped quote and multiline name",mv.opened.length===2&&mv.confirms[0].includes("Manifest matched: 2 PNGs; 1 omitted"));
    check("missing manifest PNG blocks before import",mm.opened.length===0&&mm.alerts[0].includes("Missing PNG"));
    check("unexpected numbered PNG blocks before import",mx.opened.length===0&&mx.alerts[0].includes("Unexpected numbered PNG"));
    check("failed export rows warned before import",mf.confirms[0].includes("WARNING: 1 rows failed"));
    check("malformed manifest blocked",mt.opened.length===0&&mt.alerts[0].includes("Manifest check failed"));
    check("manifest index gap blocked",mg.opened.length===0&&mg.alerts[0].includes("Invalid or missing manifest row"));
    check("unreadable manifest blocked",mr.opened.length===0&&mr.alerts[0].includes("Cannot read manifest"));
    check("manual PNG folder still supported with warning",n.confirms[0].includes("No manifest found")&&n.opened.length===2);

    check("PNG header reports canvas size",n.confirms[0].includes("800 x 600 px"));
    const badSig=rebuildMock({badSignature:true}),short=rebuildMock({shortHeader:true}),crc=rebuildMock({badCrc:true}),hdr=rebuildMock({badIhdr:true}),dim=rebuildMock({headerMismatch:true}),zero=rebuildMock({zeroSize:true}),unread=rebuildMock({pngReadFail:true});
    check("bad PNG signature blocks before open",badSig.opened.length===0&&badSig.alerts[0].includes("signature/header"));
    check("truncated PNG header blocks",short.opened.length===0&&short.alerts[0].includes("signature/header"));
    check("PNG header CRC mismatch blocks",crc.opened.length===0&&crc.alerts[0].includes("CRC mismatch"));
    check("invalid IHDR blocks",hdr.opened.length===0&&hdr.alerts[0].includes("Invalid PNG IHDR"));
    check("mismatched PNG header dimensions block before open",dim.opened.length===0&&dim.alerts[0].includes("dimensions differ"));
    check("zero PNG dimension blocked",zero.opened.length===0&&zero.alerts[0].includes("Invalid PNG dimensions"));
    check("PNG read failure blocked",unread.opened.length===0&&unread.alerts[0].includes("Cannot read PNG"));
    const zeroIndex=rebuildMock({names:["0000-Zero.png"]}), hugeIndex=rebuildMock({names:["99999999999999999999999999999-Huge.png"]});
    check("zero layer index rejected",zeroIndex.opened.length===0&&zeroIndex.alerts[0].includes("Invalid layer index"));
    check("out-of-range layer index rejected",hugeIndex.opened.length===0&&hugeIndex.alerts[0].includes("Invalid layer index"));
    const cleanupFail=rebuildMock({mismatch:true,inputCloseFail:true,outputCloseFail:true});
    check("rebuild reports both cleanup failures",cleanupFail.alerts[0].includes("Input document could not be closed")&&cleanupFail.alerts[0].includes("Incomplete output could not be closed")&&cleanupFail.restored);
    const blocked=rebuildMock({marker:true});
    check("incomplete export marker blocks before opening PNGs",blocked.opened.length===0&&blocked.alerts[0].includes("Export safety marker found"));
    function reportMock(tool,cfg={}) {
        const alerts=[],writes=[],closed=[],removed=[];
        const layer=(name,id,extra={})=>({name,id,typename:"ArtLayer",visible:true,kind:"LayerKind.NORMAL",opacity:100,blendMode:"BlendMode.NORMAL",grouped:false,...extra});
        const layers=[layer("=Title",1,{grouped:true}),{name:"Group",id:2,typename:"LayerSet",visible:false,opacity:100,blendMode:"BlendMode.PASSTHROUGH",layers:[layer("Child",3)]},layer("Background",4,{isBackgroundLayer:true})];
        const before=JSON.stringify(layers);
        const source={layers,duplicate(){return {layers:JSON.parse(before),close(){closed.push("copy");if(cfg.copyCloseFail)throw Error("close failed");}};}};
        const app={documents:cfg.noDoc?[]:[source],activeDocument:source};
        function W(){return {add(t){if(t==="checkbox")return {get value(){return !!cfg.rename},set value(v){}};return {add(){return {}}};},show(){return cfg.cancel?0:1;}};}
        function F(p){this.fsName=p;let exists=false;Object.defineProperty(this,"exists",{get:()=>exists});this.open=()=>{if(cfg.openFail)return false;exists=true;return true;};this.write=s=>{writes.push(s);return !cfg.writeFail;};this.close=()=>!cfg.closeFail;this.remove=()=>{removed.push(p);if(cfg.removeFail)return false;exists=false;return true;};}
        function Ref(){this.putIdentifier=(key,id)=>{this.id=id;};}
        function descriptor(ref){if(ref.id===3)throw Error("unavailable");return {hasKey:()=>true,getBoolean:k=>ref.id===1&&k==="hasUserMask"};}
        new Function("app","Window","Folder","File","SaveOptions","ActionReference","stringIDToTypeID","executeActionGet","alert",strip(scripts[tool]))(app,W,{selectDialog:()=>cfg.folderCancel?null:{fsName:"/tmp"}},F,{DONOTSAVECHANGES:1},Ref,x=>x,descriptor,x=>alerts.push(x));
        return {report:writes[0]||"",alerts,closed,removed,active:app.activeDocument,source,unchanged:JSON.stringify(layers)===before};
    }
    const invPath="scripts/layer-inventory.jsx",prePath="scripts/preflight.jsx";
    const ir=reportMock(invPath),ic=reportMock(invPath,{rename:true}),ifail=reportMock(invPath,{rename:true,closeFail:true}),icancel=reportMock(invPath,{folderCancel:true}),iw=reportMock(invPath,{rename:true,writeFail:true});
    check("inventory depth-first hierarchy and effective visibility",ir.report.includes('"002.001","Child","LayerKind.NORMAL","true","false"'));
    check("inventory read-only source",ir.unchanged&&ir.active===ir.source);
    check("inventory numbered copy preserves background",ic.active.layers[0].name==="001 =Title"&&ic.active.layers[1].layers[0].name==="002.001 Child"&&ic.active.layers[2].name==="Background"&&ic.unchanged);
    check("inventory close failure not reported as success",ifail.alerts[0].includes("Inventory failed")&&ifail.closed.length===1&&ifail.active===ifail.source);
    check("inventory write failure discards numbered copy",iw.alerts[0].includes("Inventory failed")&&iw.closed.length===1&&iw.unchanged);
    check("inventory folder cancellation",icancel.report===""&&icancel.active===icancel.source);
    const pr=reportMock(prePath),pf=reportMock(prePath,{closeFail:true}),pc=reportMock(prePath,{folderCancel:true}),pn=reportMock(prePath,{noDoc:true});
    check("preflight consistent hierarchical paths",pr.report.includes('"002.001","Child"'));
    check("preflight clipping and mask warnings",pr.report.includes("clipping dependency")&&pr.report.includes("mask present"));
    check("preflight unknown mask metadata and hidden parent",pr.report.includes('"002.001","Child","LayerKind.NORMAL","yes","no"')&&pr.report.includes("mask metadata partly unavailable"));
    check("preflight formula escape and unchanged source",pr.report.includes("\"'=Title\"")&&pr.unchanged&&pr.active===pr.source);
    check("preflight close failure reported",pf.alerts[0].includes("Preflight failed"));
    check("preflight cancel and no document",pc.report===""&&pn.report===""&&pn.alerts[0].includes("Open a Photoshop"));
    check("inventory removes incomplete report only",ifail.removed.length===1&&iw.removed.length===1&&ir.removed.length===0);
    check("preflight removes incomplete report only",pf.removed.length===1&&pr.removed.length===0);
    const irf=reportMock(invPath,{rename:true,writeFail:true,removeFail:true,copyCloseFail:true});
    check("inventory reports failed report and copy cleanup",irf.alerts[0].includes("Incomplete report could not be removed")&&irf.alerts[0].includes("Numbered copy could not be closed"));
    const prf=reportMock(prePath,{writeFail:true,removeFail:true});
    check("preflight reports failed report cleanup",prf.alerts[0].includes("Incomplete report could not be removed"));
    check("failed report open does not remove files",[invPath,prePath].every(p=>reportMock(p,{openFail:true}).removed.length===0));
    function launcherMock(cfg={}) {
        let radios=[],dropdown,buttons=[],alerts=[],dispatch=[];
        function C(type,text){return {type,text:text||"",visible:true,value:false,layout:{layout(){}},add(t,a,b){const x=C(t,b);if(t==="radiobutton")radios.push(x);if(t==="dropdownlist"){dropdown=x;Object.defineProperty(x,"selection",{get(){return this.sel},set(v){this.sel=typeof v==="number"?{index:v}:v}})}if(t==="button")buttons.push(x);return x;}};}
        function W(){const w=C("dialog");w.show=()=>{radios[cfg.choice||0].onClick();if(cfg.ar){dropdown.selection=1;dropdown.onChange();}return cfg.cancel?0:1;};return w;}
        function F(p){this.parent={fsName:"/scripts"};this.name=p.split("/").pop();this.exists=!cfg.missing;}
        new Function("Window","File","$","alert",strip(scripts["scripts/design-layer-manager.jsx"]))(W,F,{fileName:"/scripts/design-layer-manager.jsx",evalFile(f){if(cfg.fail)throw Error("dispatch error");dispatch.push(f.name)}},x=>alerts.push(x));
        return {dispatch,alerts,radios,buttons};
    }
    const la=launcherMock({ar:true,choice:2}),lb=launcherMock({choice:3}),lc=launcherMock({cancel:true}),ld=launcherMock({ar:true,missing:true}),le=launcherMock({fail:true});
    check("launcher preserves selected tool across language switch",la.dispatch[0]==="layer-inventory.jsx"&&la.radios[2].value);
    check("launcher Arabic labels",la.buttons[1].text==="تشغيل"&&la.radios[1].text==="إعادة بناء المستند");
    check("launcher preflight dispatch",lb.dispatch[0]==="preflight.jsx");
    check("launcher cancellation",lc.dispatch.length===0);
    check("launcher localized missing-file alert",ld.alerts[0].startsWith("السكريبت غير موجود")&&ld.dispatch.length===0);
    check("launcher dispatch error",le.alerts[0].includes("dispatch error"));
    return results;
}
const root=path.join(__dirname,"..");
const scripts={};
for(const p of ["scripts/export-layers.jsx","scripts/rebuild-layers.jsx","scripts/layer-inventory.jsx","scripts/preflight.jsx","scripts/design-layer-manager.jsx"]) scripts[p]=fs.readFileSync(path.join(root,p),"utf8");
const results=regression(scripts);
for(const result of results) console.log("PASS "+result);
console.log(results.length+" checks passed (including syntax checks; Photoshop host testing pending).");
