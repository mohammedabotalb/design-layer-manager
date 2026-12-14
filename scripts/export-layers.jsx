#target photoshop
// v0.7.0: selective full-canvas export. Original layer indices are retained.
(function () {
    if (!app.documents.length) { alert("Open a document first."); return; }
    var src = app.activeDocument;
    if (src.mode !== DocumentMode.RGB || src.bitsPerChannel !== BitsPerChannelType.EIGHT) {
        alert("8-bit RGB documents only."); return;
    }
    function clean(s) { return String(s).replace(/[\\\/:*?"<>|\x00-\x1f]/g,"_").replace(/^\s+|[.\s]+$/g,"").substr(0,70)||"layer"; }
    function csv(s) { s=String(s); if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s; return '"'+s.replace(/"/g,'""')+'"'; }
    function prefix(i) { var s=String(i+1); while(s.length<4)s="0"+s; return s; }

    var win=new Window("dialog","Design Layer Manager | Export settings");
    win.orientation="column"; win.alignChildren=["fill","top"];
    win.add("statictext",undefined,"Full-canvas PNG export (8-bit RGB)");
    var scope=win.add("dropdownlist",undefined,["All eligible top-level layers","Only layers selected below"]);
    scope.selection=0;
    var list=win.add("listbox",undefined,[],{multiselect:true});
    list.preferredSize=[460,200]; list.enabled=false;
    for(var i=0;i<src.layers.length;i++){
        var l=src.layers[i];
        list.add("item",prefix(i)+"  "+l.name+(l.typename==="LayerSet"?" [group]":"")+(l.visible?"":" [hidden]"));
    }
    scope.onChange=function(){list.enabled=scope.selection.index===1;};
    var hidden=win.add("checkbox",undefined,"Include hidden top-level layers (forces visibility in copy)");
    hidden.value=false;
    var groups=win.add("checkbox",undefined,"Include groups as single composite PNGs");
    groups.value=true;
    var naming=win.add("dropdownlist",undefined,["Index + original layer name","Index + generic name"]);
    naming.selection=0;
    win.add("statictext",undefined,"Original canvas and stack indices are retained. Partial exports cannot recreate the full original. Dependent layers may render differently.",{multiline:true}).preferredSize=[460,55];
    var buttons=win.add("group"); buttons.alignment="right";
    buttons.add("button",undefined,"Cancel",{name:"cancel"});
    buttons.add("button",undefined,"Export",{name:"ok"});
    if(win.show()!==1)return;

    var custom=scope.selection.index===1, chosen={}, sel=list.selection;
    if(custom){
        if(sel instanceof Array){for(var j=0;j<sel.length;j++)chosen[sel[j].index]=true;}
        else if(sel)chosen[sel.index]=true;
    }
    var plan=[], eligible=0;
    for(var p=0;p<src.layers.length;p++){
        var layer=src.layers[p], reason="";
        if(custom&&!chosen[p])reason="not selected";
        else if(!hidden.value&&!layer.visible)reason="hidden; skipped";
        else if(!groups.value&&layer.typename==="LayerSet")reason="group; skipped";
        if(!reason)eligible++;
        plan.push({index:p,name:layer.name,reason:reason});
    }
    if(!eligible){alert("No eligible layers. No files created.");return;}
    var root=Folder.selectDialog("Choose output folder"); if(!root)return;
    var n=0, stamp=new Date().getTime(), dir;
    do {dir=new Folder(root.fsName+"/DLM-"+stamp+"-"+n++);}while(dir.exists);
    if(!dir.create()){alert("Cannot create output folder.");return;}
    var rows=["index,name,file,status"], count=0, errors=0, skipped=0, old=app.displayDialogs;
    try {
        app.displayDialogs=DialogModes.NO;
        for(var q=0;q<plan.length;q++){
            var item=plan[q], idx=item.index, filename=prefix(idx)+"-"+(naming.selection.index===1?"layer":clean(item.name))+".png";
            if(item.reason){rows.push([idx+1,csv(item.name),"",csv(item.reason)].join(","));skipped++;continue;}
            var copy=null, out=null, status="exported";
            try{
                app.activeDocument=src; copy=src.duplicate("DLM temporary",false); app.activeDocument=copy;
                for(var b=0;b<copy.layers.length;b++){
                    var cl=copy.layers[b];
                    if(cl.typename==="ArtLayer"&&cl.isBackgroundLayer)cl.isBackgroundLayer=false;
                }
                for(var k=0;k<copy.layers.length;k++)copy.layers[k].visible=(k===idx);
                var options=new PNGSaveOptions(); options.interlaced=false;
                out=new File(dir.fsName+"/"+filename);
                copy.saveAs(out,options,true,Extension.LOWERCASE);
                if(!out.exists)throw new Error("Output missing");
                count++;
            }catch(e){
                errors++; status="error: "+e.message;
                // The folder is fresh; remove only an incomplete output of this run.
                if(out){try{if(out.exists&&!out.remove())status+="; partial file not removed";}catch(ignore){status+="; partial file not removed";}}
                filename="";
            }finally{
                if(copy)copy.close(SaveOptions.DONOTSAVECHANGES);
                app.activeDocument=src;
            }
            rows.push([idx+1,csv(item.name),csv(filename),csv(status)].join(","));
        }
    }finally{app.displayDialogs=old;app.activeDocument=src;}
    var log=new File(dir.fsName+"/manifest.csv");log.encoding="UTF-8";
    var ok=false, opened=false;
    try{opened=log.open("w");if(opened)ok=log.write("\uFEFF"+rows.join("\r\n"))===true;}
    catch(e){ok=false;}
    finally{if(opened){try{if(log.close()===false)ok=false;}catch(e){ok=false;}}}
    alert("Exported: "+count+"\nSkipped: "+skipped+"\nErrors: "+errors+"\nManifest: "+(ok?"saved":"failed")+"\n"+dir.fsName);
}());
