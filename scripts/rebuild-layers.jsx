#target photoshop
// Experimental reconstruction from numbered, full-canvas PNG files.
(function () {
    var folder=Folder.selectDialog("Choose the folder containing numbered DLM PNGs");
    if(!folder)return;
    var files=folder.getFiles(function(f){return f instanceof File && /^\d+-.*\.png$/i.test(f.name);});
    function index(f){return parseInt(f.name.split("-")[0],10);}
    function label(f){return File.decode(f.name).replace(/^\d+-/,"").replace(/\.png$/i,"");}
    files.sort(function(a,b){return index(b)-index(a);});
    if(!files.length){alert("No numbered PNG files found.");return;}
    for(var i=1;i<files.length;i++){
        if(index(files[i])===index(files[i-1])){alert("Duplicate layer index. Use a single export folder.");return;}
    }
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
    if(!confirm("Build a new document from "+files.length+" numbered PNGs?\nThe highest number becomes the bottom layer. Original PNGs are not saved or modified."))return;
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
