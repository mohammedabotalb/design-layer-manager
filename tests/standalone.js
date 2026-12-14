// Run with Node.js 18+: node tests/standalone.js
const fs=require("node:fs");
const path=require("node:path");
const {buildStandalone}=require("../tools/build-standalone.js");
function checkStandalone(sources,license,tracked,buildStandalone) {
    const generated=buildStandalone(sources,license), results=[];
    function check(name,condition){if(!condition)throw Error(name);results.push(name);}
    check("standalone matches generated sources",tracked===generated);
    check("standalone retains license",generated.includes(license.trim()));
    check("exactly one Photoshop target directive",(generated.match(/^#target photoshop$/gm)||[]).length===1);
    check("standalone has no external evalFile dispatch",!generated.includes("$.evalFile("));
    const code=generated.replace(/^#target photoshop\r?\n/,"");
    new Function(code);results.push("standalone syntax");
    function simulate(choice,cancel=false,arabic=false){
        let radios=[],dropdown,alerts=[],folderCalls=0;
        function control(type,text){return {type,text:text||"",layout:{layout(){}},add(t,a,b){const x=control(t,b);if(t==="radiobutton")radios.push(x);if(t==="dropdownlist"){dropdown=x;Object.defineProperty(x,"selection",{get(){return this.sel},set(v){this.sel=typeof v==="number"?{index:v}:v}})}return x;}};}
        function W(){const w=control("dialog");w.show=()=>{radios[choice].onClick();if(arabic){dropdown.selection=1;dropdown.onChange();}return cancel?0:1;};return w;}
        // No File or $ supplied: the bundled launcher cannot depend on sibling files.
        new Function("Window","app","Folder","alert",code)(W,{documents:[]},{selectDialog(){folderCalls++;return null;}},x=>alerts.push(x));
        return {alerts,folderCalls};
    }
    check("standalone export dispatch",simulate(0).alerts[0]==="Open a document first.");
    check("standalone rebuild dispatch",simulate(1).folderCalls===1);
    check("standalone inventory dispatch after Arabic switch",simulate(2,false,true).alerts[0]==="Open a Photoshop document first.");
    check("standalone preflight dispatch",simulate(3).alerts[0]==="Open a Photoshop document first.");
    const cancel=simulate(1,true);check("standalone cancel does not dispatch",cancel.folderCalls===0&&cancel.alerts.length===0);
    return results;
}
const root=path.join(__dirname,".."),sources={};
for(const name of ["export-layers.jsx","rebuild-layers.jsx","layer-inventory.jsx","preflight.jsx","design-layer-manager.jsx"])sources[name]=fs.readFileSync(path.join(root,"scripts",name),"utf8");
const results=checkStandalone(sources,fs.readFileSync(path.join(root,"LICENSE"),"utf8"),fs.readFileSync(path.join(root,"dist","Design-Layer-Manager.jsx"),"utf8"),buildStandalone);
for(const result of results)console.log("PASS "+result);
console.log(results.length+" standalone checks passed.");
