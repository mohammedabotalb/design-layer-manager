#target photoshop
// v0.8.0: cooperative cancellation and safer cleanup.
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
    // A persistent marker prevents automatic rebuild of interrupted exports.
    var marker=new File(dir.fsName+"/DLM-export-incomplete.txt"), markerOpened=false, markerReady=false;
    try{
        markerOpened=marker.open("w");
        if(markerOpened)markerReady=marker.write("Export in progress. Do not rebuild automatically.")===true;
    }catch(e){markerReady=false;}
    finally{if(markerOpened){try{if(marker.close()===false)markerReady=false;}catch(e){markerReady=false;}}}
    if(!markerReady){alert("Cannot create export safety marker. No PNGs created.\n"+dir.fsName);return;}
    var rows=["index,name,file,status"], count=0, errors=0, skipped=0, old=app.displayDialogs;
    var cancelled=false, fatal="", progress=null, bar=null, statusText=null, completed=0;
    function tick(text) {
        if(!progress)return;
        try{statusText.text=text;bar.value=completed;progress.update();}catch(ignore){}
    }
    try{
        progress=new Window("palette","Design Layer Manager | Export progress");
        progress.orientation="column";progress.alignChildren=["fill","top"];
        statusText=progress.add("statictext",undefined,"Preparing...");
        statusText.preferredSize=[340,24];
        bar=progress.add("progressbar",undefined,0,eligible);
        bar.preferredSize=[340,18];
        var stop=progress.add("button",undefined,"Cancel after current layer");
        stop.onClick=function(){cancelled=true;stop.enabled=false;};
        progress.onClose=function(){cancelled=true;return true;};
        progress.show();
    }catch(ignore){if(progress){try{progress.close();}catch(ignore2){}}progress=null;cancelled=false;}
    try {
        app.displayDialogs=DialogModes.NO;
        for(var q=0;q<plan.length;q++){
            var item=plan[q], idx=item.index, filename=prefix(idx)+"-"+(naming.selection.index===1?"layer":clean(item.name))+".png";
            if(item.reason){rows.push([idx+1,csv(item.name),"",csv(item.reason)].join(","));skipped++;continue;}
            tick("Layer "+(idx+1)+" of "+plan.length);
            if(cancelled||fatal){rows.push([idx+1,csv(item.name),"",csv(fatal?"not processed; stopped after cleanup failure":"cancelled; not processed")].join(","));skipped++;continue;}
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
                if(out){try{if(out.exists&&!out.remove()){status+="; partial file not removed";fatal="Incomplete PNG could not be removed.";}}catch(ignore){status+="; partial file not removed";fatal="Incomplete PNG could not be removed.";}}
                filename="";
            }finally{
                if(copy){try{copy.close(SaveOptions.DONOTSAVECHANGES);}catch(e){fatal="Temporary document could not be closed: "+e.message;}}
                try{app.activeDocument=src;}catch(e){fatal="Could not restore active document: "+e.message;}
            }
            rows.push([idx+1,csv(item.name),csv(filename),csv(status)].join(","));
            completed++;tick("Processed "+completed+" of "+eligible+" eligible layers");
        }
    }finally{if(progress){try{progress.onClose=null;progress.close();}catch(ignore){}}app.displayDialogs=old;try{app.activeDocument=src;}catch(e){fatal="Could not restore active document: "+e.message;}}
    var log=new File(dir.fsName+"/manifest.csv");log.encoding="UTF-8";
    var ok=false, opened=false;
    try{opened=log.open("w");if(opened)ok=log.write("\uFEFF"+rows.join("\r\n"))===true;}
    catch(e){ok=false;}
    finally{if(opened){try{if(log.close()===false)ok=false;}catch(e){ok=false;}}}
    // A successful manifest, including deliberate cancellation, describes this run.
    // Keep the marker if reporting or cleanup failed.
    var markerCleared=false;
    if(ok&&!fatal){try{markerCleared=marker.remove()===true;}catch(e){markerCleared=false;}}
    alert("Exported: "+count+"\nSkipped: "+skipped+"\nErrors: "+errors+"\nManifest: "+(ok?"saved":"failed")+"\n"+(!markerCleared?"Safety marker retained; rebuild is blocked.\n":"")+(fatal?"Stopped: "+fatal+"\n":cancelled?"Cancelled: partial export.\n":"")+dir.fsName);
}());
