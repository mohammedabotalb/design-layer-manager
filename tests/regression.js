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
        function F(p){this.fsName=p;Object.defineProperty(this,"exists",{get:()=>p in written});this.open=()=>true;this.write=s=>{written[p]=s;return !cfg.manifestFail;};this.close=()=>true;this.remove=()=>delete written[p];}
        new Function("app","Window","Folder","File","DocumentMode","BitsPerChannelType","DialogModes","PNGSaveOptions","Extension","SaveOptions","alert",strip(scripts["scripts/export-layers.jsx"]))(app,W,Folder,F,{RGB:1},{EIGHT:8},{NO:0},function(){},{LOWERCASE:1},{DONOTSAVECHANGES:1},x=>alerts.push(x));
        return {pngs,folders,alerts,duplicateCount,manifest:Object.entries(written).find(([k])=>k.endsWith(".csv"))?.[1]||"",partial:Object.values(written).includes("partial"),restored:app.activeDocument===src&&app.displayDialogs==="original"&&JSON.stringify(layers)===before};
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
    function rebuildMock(cfg={}) {
        const alerts=[], opened=[], closed=[];
        function F(name){this.name=name;this.fsName="/tmp/"+name;}F.decode=s=>s;
        const files=(cfg.names||["0001-Top.png","0003-Bottom.png","manifest.csv"]).map(n=>new F(n));
        const unit=n=>({as:()=>n});
        const original={fullName:new F("original.psd")};
        if(cfg.alreadyOpen)original.fullName=new F("0001-Top.png");
        const app={documents:[original],activeDocument:original,displayDialogs:"original",open(f){
            opened.push(f.name); const doc={mode:1,bitsPerChannel:8,width:unit(cfg.mismatch&&f.name==="0001-Top.png"?10:800),height:unit(600),activeLayer:{isBackgroundLayer:true},close(){closed.push(f.name);},duplicate(){
                const base={isBackgroundLayer:true},o={activeLayer:base,layers:[base],close(){closed.push("output");}};return o;
            }};
            doc.activeLayer.duplicate=(target)=>{const layer={};target.layers.unshift(layer);return layer;};
            this.activeDocument=doc;return doc;
        }};
        const folder={getFiles:fn=>files.filter(fn)};
        new Function("app","Folder","File","$","confirm","alert","DocumentMode","BitsPerChannelType","DialogModes","ElementPlacement","SaveOptions",strip(scripts["scripts/rebuild-layers.jsx"]))(app,{selectDialog:()=>cfg.cancelFolder?null:folder},F,{os:"Windows"},()=>!cfg.cancel,x=>alerts.push(x),{RGB:1},{EIGHT:8},{NO:0},{PLACEATBEGINNING:1},{DONOTSAVECHANGES:1});
        return {alerts,opened,closed,active:app.activeDocument,original,restored:app.displayDialogs==="original"};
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
    return results;
}
const root=path.join(__dirname,"..");
const scripts={};
for(const p of ["scripts/export-layers.jsx","scripts/rebuild-layers.jsx","scripts/layer-inventory.jsx","scripts/preflight.jsx","scripts/design-layer-manager.jsx"]) scripts[p]=fs.readFileSync(path.join(root,p),"utf8");
const results=regression(scripts);
for(const result of results) console.log("PASS "+result);
console.log(results.length+" checks passed (including syntax checks; Photoshop host testing pending).");
