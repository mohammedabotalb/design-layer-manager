#target photoshop
// Read-only preflight: does not change layer selection, visibility, masks or order.
(function () {
    if (!app.documents.length) { alert("Open a Photoshop document first."); return; }
    var doc = app.activeDocument;
    var folder = Folder.selectDialog("Choose a folder for the preflight report");
    if (!folder) return;
    function cell(value) {
        var s = String(value);
        if (/^[\s]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
        return '"' + s.replace(/"/g, '""') + '"';
    }
    function read(fn) { try { return fn(); } catch (e) { return "unknown"; } }
    function flag(v) { return v === true ? "yes" : v === false ? "no" : "unknown"; }
    function maskDescriptor(layer) {
        try {
            if (typeof layer.id !== "number") return null;
            var ref = new ActionReference();
            ref.putIdentifier(stringIDToTypeID("layer"), layer.id);
            return executeActionGet(ref);
        } catch (e) { return null; }
    }
    function maskFlag(desc, key) {
        try {
            var id = stringIDToTypeID(key);
            return desc && desc.hasKey(id) ? flag(desc.getBoolean(id)) : "unknown";
        } catch (e) { return "unknown"; }
    }
    var rows = ["path,name,kind,visible,effective_visibility,opacity,blend_mode,clipped,user_mask,vector_mask,filter_mask,warnings"];
    function pad(n) { var s=String(n); while(s.length<3)s="0"+s; return s; }
    var count = 0, warned = 0, groups = 0, unknownMasks = 0;
    function visit(parent, prefix, parentVisible) {
        for (var i = 0; i < parent.layers.length; i++) {
            var layer = parent.layers[i], path = prefix + pad(i + 1);
            var group = layer.typename === "LayerSet";
            var kind = group ? "group" : read(function () { return String(layer.kind); });
            var visible = read(function () { return layer.visible; });
            var effective = parentVisible === false || visible === false ? false :
                parentVisible === true && visible === true ? true : "unknown";
            var blend = read(function () { return String(layer.blendMode); });
            var opacity = read(function () { return layer.opacity; });
            var clipped = flag(read(function () { return layer.grouped; }));
            var desc = maskDescriptor(layer);
            var user = maskFlag(desc, "hasUserMask"), vector = maskFlag(desc, "hasVectorMask"), filter = maskFlag(desc, "hasFilterMask");
            var warnings = [];
            if (group) { groups++; warnings.push("group exports as a composite; nested editability lost"); }
            if (clipped === "yes") warnings.push("clipping dependency");
            if (blend !== "unknown" && blend !== "BlendMode.NORMAL") warnings.push("non-normal blend or pass-through; isolation may differ");
            if (blend === "unknown") warnings.push("blend mode unknown");
            if (opacity !== "unknown" && opacity < 100) warnings.push("partial opacity; verify composite");
            if (user === "yes" || vector === "yes" || filter === "yes") warnings.push("mask present; PNG bakes appearance, not mask editability");
            if (user === "unknown" || vector === "unknown" || filter === "unknown") { unknownMasks++; warnings.push("mask metadata partly unavailable"); }
            if (!group && kind !== "LayerKind.NORMAL" && kind !== "LayerKind.TEXT" && kind !== "LayerKind.SMARTOBJECT" && kind !== "LayerKind.SOLIDFILL") warnings.push("special or unknown layer kind; verify isolation");
            if (effective === false) warnings.push("hidden in original composite");
            if (warnings.length) warned++;
            count++;
            rows.push(encode([path, layer.name, kind, flag(visible), flag(effective), opacity, blend, clipped, user, vector, filter, warnings.join("; ")]));
            if (group) visit(layer, path + ".", effective);
        }
    }
    function encode(values) { var out=[]; for(var j=0;j<values.length;j++)out.push(cell(values[j])); return out.join(","); }
    var reportStarted=false, reportComplete=false, file=null;
    try {
        visit(doc, "", true);
        var n=0, stamp=new Date().getTime();
        do { file=new File(folder.fsName + "/DLM-preflight-" + stamp + "-" + n++ + ".csv"); } while(file.exists);
        file.encoding="UTF-8";
        if(!file.open("w"))throw new Error("Cannot open report file.");
        reportStarted=true;
        try { if(!file.write("\uFEFF"+rows.join("\r\n")))throw new Error("Cannot write report."); }
        finally { if(file.close()===false)throw new Error("Cannot close report file; report may be incomplete."); }
        reportComplete=true;
        alert("Preflight complete.\nLayers and groups: "+count+"\nGroups: "+groups+"\nRows with warnings: "+warned+"\nRows with incomplete mask metadata: "+unknownMasks+"\n"+file.fsName+"\nWarnings are advisory, not a fidelity certification.");
    } catch(e) {
        var details="";
        if(reportStarted&&!reportComplete){try{if(file.exists&&!file.remove())details="\nIncomplete report could not be removed: "+file.fsName;}catch(ignore){details="\nIncomplete report could not be removed: "+file.fsName;}}
        alert("Preflight failed: "+e.message+details);
    }
}());
