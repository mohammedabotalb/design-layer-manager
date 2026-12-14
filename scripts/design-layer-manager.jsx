#target photoshop
// v0.7.0 bilingual launcher; individual tool dialogs remain English.
(function () {
    var base = new File($.fileName).parent;
    var strings = {"en":{"language":"Language","title":"Design Layer Manager | v0.7.0","subtitle":"Experimental Photoshop toolkit","choose":"Choose a tool","note":"Use a disposable document first. Rebuild produces raster layers. Tool dialogs and CSV reports are currently in English.","cancel":"Cancel","run":"Run","missing":"Missing script: ","extract":"\nExtract the full project and keep the scripts together.","error":"Tool failed: ","names":["Export Layers","Rebuild PSD","Layer Inventory / Organizer","Preflight / Mask & Group Audit"],"descs":["Choose top-level layers and export full-canvas PNGs.","Rebuild a raster-layer document from numbered PNGs.","Inspect layer hierarchy or open a numbered copy.","Check masks, groups, clipping and blend risks without editing."]},"ar":{"language":"\u0627\u0644\u0644\u063a\u0629","title":"Design Layer Manager | v0.7.0","subtitle":"\u0645\u062c\u0645\u0648\u0639\u0629 \u0623\u062f\u0648\u0627\u062a \u0641\u0648\u062a\u0648\u0634\u0648\u0628 \u062a\u062c\u0631\u064a\u0628\u064a\u0629","choose":"\u0627\u062e\u062a\u0631 \u0627\u0644\u0623\u062f\u0627\u0629","note":"\u0627\u062e\u062a\u0628\u0631 \u0639\u0644\u0649 \u0646\u0633\u062e\u0629 \u0645\u0646 \u0627\u0644\u062a\u0635\u0645\u064a\u0645 \u0623\u0648\u0644\u0627\u064b. \u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0628\u0646\u0627\u0621 \u062a\u0646\u062a\u062c \u0637\u0628\u0642\u0627\u062a \u0646\u0642\u0637\u064a\u0629. \u0646\u0648\u0627\u0641\u0630 \u0627\u0644\u0623\u062f\u0648\u0627\u062a \u0648\u062a\u0642\u0627\u0631\u064a\u0631 CSV \u0628\u0627\u0644\u0625\u0646\u062c\u0644\u064a\u0632\u064a\u0629 \u062d\u0627\u0644\u064a\u0627\u064b.","cancel":"\u0625\u0644\u063a\u0627\u0621","run":"\u062a\u0634\u063a\u064a\u0644","missing":"\u0627\u0644\u0633\u0643\u0631\u064a\u0628\u062a \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f: ","extract":"\n\u0641\u0643 \u0636\u063a\u0637 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0648\u0627\u062d\u062a\u0641\u0638 \u0628\u0627\u0644\u0633\u0643\u0631\u064a\u0628\u062a\u0627\u062a \u0641\u064a \u0645\u062c\u0644\u062f \u0648\u0627\u062d\u062f.","error":"\u062a\u0639\u0630\u0631 \u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0623\u062f\u0627\u0629: ","names":["\u062a\u0635\u062f\u064a\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a","\u0625\u0639\u0627\u062f\u0629 \u0628\u0646\u0627\u0621 PSD","\u062d\u0635\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0648\u062a\u0631\u0642\u064a\u0645\u0647\u0627","\u0641\u062d\u0635 \u0627\u0644\u0645\u0627\u0633\u0643\u0627\u062a \u0648\u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0627\u062a"],"descs":["\u062a\u0635\u062f\u064a\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629 \u0627\u0644\u0638\u0627\u0647\u0631\u0629 \u0628\u0635\u064a\u063a\u0629 PNG \u0648\u0628\u0645\u0642\u0627\u0633 \u0627\u0644\u0643\u0627\u0646\u0641\u0627\u0633 \u0627\u0644\u0623\u0635\u0644\u064a.","\u0625\u0639\u0627\u062f\u0629 \u0628\u0646\u0627\u0621 \u0645\u0633\u062a\u0646\u062f \u0628\u0637\u0628\u0642\u0627\u062a \u0646\u0642\u0637\u064a\u0629 \u0645\u0646 \u0635\u0648\u0631 PNG \u0627\u0644\u0645\u0631\u0642\u0645\u0629.","\u0641\u062d\u0635 \u062a\u0633\u0644\u0633\u0644 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0623\u0648 \u0641\u062a\u062d \u0646\u0633\u062e\u0629 \u0645\u0631\u0642\u0645\u0629 \u0645\u0646 \u0627\u0644\u0645\u0633\u062a\u0646\u062f.","\u0641\u062d\u0635 \u0627\u0644\u0645\u0627\u0633\u0643\u0627\u062a \u0648\u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0627\u062a \u0648\u0627\u0644\u0642\u0635 \u0648\u0623\u0646\u0645\u0627\u0637 \u0627\u0644\u062f\u0645\u062c \u062f\u0648\u0646 \u062a\u0639\u062f\u064a\u0644."]}};
    var files = ["export-layers.jsx","rebuild-layers.jsx","layer-inventory.jsx","preflight.jsx"];
    var lang = "en", selected = 0;
    var win = new Window("dialog", strings.en.title);
    win.orientation = "column";
    win.alignChildren = ["fill","top"];
    win.spacing = 12;
    win.margins = 20;
    win.add("statictext", undefined, "DESIGN LAYER MANAGER");
    var languageRow = win.add("group");
    var languageLabel = languageRow.add("statictext", undefined, strings.en.language);
    var language = languageRow.add("dropdownlist", undefined, ["English","\u0627\u0644\u0639\u0631\u0628\u064a\u0629"]);
    language.selection = 0;
    var subtitle = win.add("statictext", undefined, "");
    var panel = win.add("panel", undefined, "");
    panel.orientation = "column";
    panel.alignChildren = ["fill","top"];
    panel.margins = 12;
    var list = panel.add("listbox", undefined, []);
    list.preferredSize = [420,128];
    var description = panel.add("statictext", undefined, "", {multiline:true});
    description.preferredSize = [420,50];
    var note = win.add("statictext", undefined, "", {multiline:true});
    note.preferredSize = [420,66];
    var buttons = win.add("group");
    buttons.alignment = "right";
    var cancel = buttons.add("button",undefined,strings.en.cancel,{name:"cancel"});
    var run = buttons.add("button",undefined,strings.en.run,{name:"ok"});
    function refresh() {
        var s = strings[lang];
        languageLabel.text = s.language;
        subtitle.text = s.subtitle;
        panel.text = s.choose;
        list.removeAll();
        for(var i=0;i<files.length;i++) list.add("item",s.names[i]);
        list.selection = selected;
        description.text = s.descs[selected];
        note.text = s.note;
        cancel.text = s.cancel;
        run.text = s.run;
        win.layout.layout(true);
    }
    list.onChange = function(){
        if(list.selection){selected=list.selection.index;description.text=strings[lang].descs[selected];}
    };
    language.onChange = function(){
        if(!language.selection)return;
        if(list.selection)selected=list.selection.index;
        lang=language.selection.index===1?"ar":"en";
        refresh();
    };
    refresh();
    if(win.show()!==1 || !list.selection)return;
    var target=new File(base.fsName+"/"+files[list.selection.index]);
    var s=strings[lang];
    if(!target.exists){alert(s.missing+target.name+s.extract);return;}
    try{$.evalFile(target);}catch(e){alert(s.error+e.message);}
}());
