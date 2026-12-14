#target photoshop
// Experimental reconstruction from numbered, full-canvas PNG files.
(function () {
    var folder=Folder.selectDialog("Choose the folder containing numbered DLM PNGs");
    if(!folder)return;
    if(new File(folder.fsName+"/DLM-export-incomplete.txt").exists){alert("Export safety marker found. This run may be interrupted or its report incomplete. Use a fresh export folder. No documents opened.");return;}
    var files=folder.getFiles(function(f){return f instanceof File && /^\d+-.*\.png$/i.test(f.name);});
    function index(f){return parseInt(f.name.split("-")[0],10);}
    function label(f){return File.decode(f.name).replace(/^\d+-/,"").replace(/\.png$/i,"");}
    files.sort(function(a,b){return index(b)-index(a);});
    if(!files.length){alert("No numbered PNG files found.");return;}
    for(var i=1;i<files.length;i++){
        if(index(files[i])===index(files[i-1])){alert("Duplicate layer index. Use a single export folder.");return;}
    }

    // Validate the export inventory before opening any document.
    // CSV names are spreadsheet-safe; original names are not recovered from them.
    function parseCsv(text){
        text=String(text).replace(/^\uFEFF/,"");
        var rows=[], row=[], value="", quoted=false, closed=false;
        function field(){row.push(value);value="";closed=false;}
        function endRow(){field();rows.push(row);row=[];}
        for(var c=0;c<text.length;c++){
            var ch=text.charAt(c);
            if(quoted){
                if(ch==='"'){
                    if(text.charAt(c+1)==='"'){value+='"';c++;}
                    else {quoted=false;closed=true;}
                }else value+=ch;
            }else if(ch===","){field();}
            else if(ch==="\r"||ch==="\n"){
                if(ch==="\r"&&text.charAt(c+1)==="\n")c++;
                endRow();
            }else if(ch==='"'&&!closed&&value===""){quoted=true;}
            else{
                if(closed||ch==='"')throw new Error("Malformed manifest CSV.");
                value+=ch;
            }
        }
        if(quoted)throw new Error("Unclosed quoted manifest field.");
        if(row.length||value!==""||closed)endRow();
        return rows;
    }
    function manifestSummary(){
        var manifest=new File(folder.fsName+"/manifest.csv");
        if(!manifest.exists)return "\nNo manifest found; completeness cannot be checked.";
        manifest.encoding="UTF-8";
        if(!manifest.open("r"))throw new Error("Cannot read manifest.");
        var text;
        try{text=manifest.read();}
        finally{if(manifest.close()===false)throw new Error("Cannot close manifest.");}
        var rows=parseCsv(text), actual={}, expected={}, omitted=0, failed=0, exported=0;
        if(!rows.length||rows[0].join(",")!=="index,name,file,status")throw new Error("Unrecognized manifest header.");
        for(var i=0;i<files.length;i++)actual["$"+File.decode(files[i].name)]=true;
        for(var r=1;r<rows.length;r++){
            var row=rows[r];
            if(row.length!==4||!/^\d+$/.test(row[0])||Number(row[0])!==r)throw new Error("Invalid or missing manifest row "+r+".");
            var filename=row[2],status=row[3];
            if(status==="exported"){
                if(!/^\d+-[^\\\/]+\.png$/i.test(filename)||parseInt(filename,10)!==r)throw new Error("Invalid exported filename at row "+r+".");
                var key="$"+filename;
                if(expected[key])throw new Error("Duplicate manifest filename: "+filename);
                expected[key]=true;exported++;
                if(!actual[key])throw new Error("Missing PNG listed in manifest: "+filename);
            }else{
                if(filename!=="")throw new Error("Unexpected filename for skipped or failed row "+r+".");
                omitted++;
                if(status!=="hidden; skipped"&&status!=="not selected"&&status!=="group; skipped")failed++;
            }
        }
        for(var k in actual)if(actual.hasOwnProperty(k)&&!expected[k])throw new Error("Unexpected numbered PNG: "+k.substr(1));
        return "\nManifest matched: "+exported+" PNGs; "+omitted+" omitted rows."
            +(failed?"\nWARNING: "+failed+" rows failed or were not processed.":"")
            +(omitted?"\nThis may be a partial reconstruction.":"");
    }
    var summary;
    try{summary=manifestSummary();}
    catch(e){alert("Manifest check failed: "+e.message+"\nNo documents opened.");return;}
    // Avoid reopening and closing files already open in the user's session.
    function pathKey(f){var p=f.fsName;return $.os.toLowerCase().indexOf("windows")>=0?p.toLowerCase():p;}
    for(var d=0;d<app.documents.length;d++){
        var openPath=null;
        try{openPath=pathKey(app.documents[d].fullName);}catch(unsaved){}
        if(openPath!==null){
            for(var j=0;j<files.length;j++){
                if(openPath===pathKey(files[j])){alert("Close the already-open input PNG before importing: "+files[j].name);return;}
            }
        }
    }
    if(!confirm("Build a new document from "+files.length+" numbered PNGs?\nThe highest number becomes the bottom layer. Original PNGs are not saved or modified."+summary))return;
    var prev=app.documents.length?app.activeDocument:null;
    var old=app.displayDialogs, source=null, output=null;
    try{
        app.displayDialogs=DialogModes.NO;
        source=app.open(files[0]);
        if(source.mode!==DocumentMode.RGB||source.bitsPerChannel!==BitsPerChannelType.EIGHT)throw new Error("Only 8-bit RGB PNGs are supported.");
        var w=source.width.as("px"), h=source.height.as("px");
        output=source.duplicate("DLM Reconstructed",false);
        source.close(SaveOptions.DONOTSAVECHANGES);source=null;
        app.activeDocument=output;
        if(output.activeLayer.isBackgroundLayer)output.activeLayer.isBackgroundLayer=false;
        output.activeLayer.name=label(files[0]);
        for(var k=1;k<files.length;k++){
            source=app.open(files[k]);
            if(source.width.as("px")!==w||source.height.as("px")!==h||source.mode!==DocumentMode.RGB||source.bitsPerChannel!==BitsPerChannelType.EIGHT)throw new Error("Incompatible PNG: "+files[k].name);
            var layer=source.activeLayer.duplicate(output,ElementPlacement.PLACEATBEGINNING);
            source.close(SaveOptions.DONOTSAVECHANGES);source=null;
            app.activeDocument=output;
            layer.name=label(files[k]);
        }
        alert("Imported "+files.length+" layers.\n"+w+" x "+h+" px\nInspect the result, then save as PSD manually.");
    }catch(e){
        if(source){try{source.close(SaveOptions.DONOTSAVECHANGES);}catch(ignore){}}
        if(output){try{output.close(SaveOptions.DONOTSAVECHANGES);}catch(ignore2){}}
        if(prev){try{app.activeDocument=prev;}catch(ignore3){}}
        alert("Import failed: "+e.message);
    }finally{app.displayDialogs=old;}
}());
