#target photoshop
// Design Layer Manager v0.5.0 - experimental launcher
(function () {
    var base = new File($.fileName).parent;
    var tools = [
        {name:"Export Layers", description:"Export visible top-level layers as full-canvas PNGs.", file:"export-layers.jsx"},
        {name:"Rebuild PSD", description:"Rebuild a raster-layer document from numbered PNGs.", file:"rebuild-layers.jsx"},
        {name:"Layer Inventory / Organizer", description:"Inspect layer hierarchy or open a numbered copy.", file:"layer-inventory.jsx"},
        {name:"Preflight / Mask & Group Audit", description:"Check masks, groups, clipping and blend risks without editing.", file:"preflight.jsx"}
    ];
    var win = new Window("dialog", "Design Layer Manager | v0.5.0");
    win.orientation = "column";
    win.alignChildren = ["fill","top"];
    win.spacing = 12;
    win.margins = 20;
    win.add("statictext", undefined, "DESIGN LAYER MANAGER");
    win.add("statictext", undefined, "Experimental Photoshop toolkit");
    var panel = win.add("panel", undefined, "Choose a tool");
    panel.orientation = "column";
    panel.alignChildren = ["fill","top"];
    panel.margins = 12;
    var list = panel.add("listbox", undefined, []);
    list.preferredSize = [350,120];
    for(var i=0;i<tools.length;i++) list.add("item",tools[i].name);
    list.selection = 0;
    var description = panel.add("statictext", undefined, tools[0].description, {multiline:true});
    description.preferredSize = [350,42];
    list.onChange = function(){if(list.selection)description.text=tools[list.selection.index].description;};
    var note = win.add("statictext", undefined, "Use a disposable document first. Rebuild produces raster layers.", {multiline:true});
    note.preferredSize = [350,40];
    var buttons = win.add("group");
    buttons.alignment = "right";
    buttons.add("button",undefined,"Cancel",{name:"cancel"});
    buttons.add("button",undefined,"Run",{name:"ok"});
    if(win.show()!==1 || !list.selection)return;
    var target = new File(base.fsName + "/" + tools[list.selection.index].file);
    if(!target.exists){alert("Missing script: "+target.name+"\nExtract the complete project and keep the scripts together.");return;}
    try{$.evalFile(target);}catch(e){alert("Tool failed: "+e.message);}
}());
