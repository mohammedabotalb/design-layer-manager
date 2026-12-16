#target photoshop
(function () {
    if (!app.documents.length) { alert("Open a Photoshop document first."); return; }
    var source = app.activeDocument;
    var dialog = new Window("dialog", "Design Layer Manager - Layer inventory");
    dialog.orientation = "column";
    dialog.alignChildren = "left";
    dialog.add("statictext", undefined, "Create a CSV inventory of layers and groups.");
    var rename = dialog.add("checkbox", undefined, "Also open a numbered copy of the document");
    rename.value = false;
    dialog.add("statictext", undefined, "Original document and stacking order will remain unchanged.");
    var buttons = dialog.add("group");
    buttons.add("button", undefined, "Cancel", {name:"cancel"});
    buttons.add("button", undefined, "Continue", {name:"ok"});
    if (dialog.show() !== 1) return;
    var folder = Folder.selectDialog("Choose inventory destination");
    if (!folder) return;
    function pad(n) { var s=String(n); while(s.length<3)s="0"+s; return s; }
    function cell(v) {
        var s=String(v);
        if (/^[\s]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s="'"+s;
        return '"'+s.replace(/"/g,'""')+'"';
    }
    var rows=["path,name,type,visible,effectively_visible,proposed_name,rename_status"];
    function walk(parent, prefix, parentVisible, change) {
        for(var i=0;i<parent.layers.length;i++){
            var layer=parent.layers[i], path=prefix+pad(i+1);
            var name=layer.name, group=layer.typename==="LayerSet";
            var visible=layer.visible, effective=parentVisible&&visible;
            var proposed=path+" "+name, status="not requested";
            // Keep locked Background and any already-numbered layer untouched.
            if(change){
                if(!group && layer.isBackgroundLayer) status="background preserved";
                else if(name.indexOf(path+" ")===0){proposed=name;status="already numbered";}
                else {try{layer.name=proposed;status="renamed";}catch(e){status="skipped: "+e.message;}}
            }
            rows.push([cell(path),cell(name),cell(group?"group":String(layer.kind)),cell(visible),cell(effective),cell(proposed),cell(status)].join(","));
            if(group)walk(layer,path+".",effective,change);
        }
    }
    var copy=null, file=null, reportStarted=false, reportComplete=false, sequence=0, stamp=new Date().getTime();
    try{
        if(rename.value){copy=source.duplicate("DLM numbered copy",false);app.activeDocument=copy;}
        walk(copy||source,"",true,rename.value);
        do{file=new File(folder.fsName+"/DLM-inventory-"+stamp+"-"+sequence++ +".csv");}while(file.exists);
        file.encoding="UTF-8";
        if(!file.open("w"))throw new Error("Cannot open inventory file.");
        reportStarted=true;
        try{if(!file.write("\uFEFF"+rows.join("\r\n")))throw new Error("Cannot write inventory.");}
        finally{if(file.close()===false)throw new Error("Cannot close inventory file; report may be incomplete.");}
        reportComplete=true;
        alert("Inventory saved: "+(rows.length-1)+" items.\n"+file.fsName+(copy?"\nNumbered copy is open; save it manually if desired.":""));
    }catch(e){
        var details="";
        if(reportStarted&&!reportComplete){try{if(file.exists&&!file.remove())details+="\nIncomplete report could not be removed: "+file.fsName;}catch(ignore){details+="\nIncomplete report could not be removed: "+file.fsName;}}
        if(copy){try{copy.close(SaveOptions.DONOTSAVECHANGES);}catch(ignore){details+="\nNumbered copy could not be closed; inspect open documents.";}}
        try{app.activeDocument=source;}catch(ignore){details+="\nOriginal document could not be reactivated.";}
        alert("Inventory failed: "+e.message+details);
    }
}());
