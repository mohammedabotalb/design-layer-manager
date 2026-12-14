#target photoshop
// v0.9.1 Beta - compact bilingual launcher. Host rendering requires verification.
(function () {
    var base = new File($.fileName).parent;
    var strings = {"en":{"language":"Language","title":"Design Layer Manager | v0.9.1 Beta","subtitle":"Photoshop workflow toolkit","choose":"Choose a tool","note":"Use a copy of your design first.\nRebuild creates raster layers.\nTool dialogs and reports remain in English.","cancel":"Cancel","run":"Run","missing":"Missing script: ","extract":"\nExtract the full project and keep the scripts together.","error":"Tool failed: ","names":["Export Layers","Rebuild PSD","Layer Inventory / Organizer","Preflight / Mask & Group Audit"],"descs":["Choose top-level layers and export full-canvas PNGs.","Rebuild a raster-layer document from numbered PNGs.","Inspect layer hierarchy or open a numbered copy.","Check masks, groups, clipping and blend risks without editing."]},"ar":{"language":"\u0627\u0644\u0644\u063a\u0629","title":"Design Layer Manager | v0.9.1 Beta","subtitle":"\u0623\u062f\u0648\u0627\u062a \u062a\u0646\u0638\u064a\u0645 \u0648\u062a\u0635\u062f\u064a\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a","choose":"\u0627\u062e\u062a\u0631 \u0627\u0644\u0623\u062f\u0627\u0629","note":"\u0627\u062e\u062a\u0628\u0631 \u0639\u0644\u0649 \u0646\u0633\u062e\u0629 \u0645\u0646 \u0627\u0644\u062a\u0635\u0645\u064a\u0645 \u0623\u0648\u0644\u0627\u064b.\n\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0628\u0646\u0627\u0621 \u062a\u0646\u062a\u062c \u0637\u0628\u0642\u0627\u062a \u0646\u0642\u0637\u064a\u0629.\n\u0646\u0648\u0627\u0641\u0630 \u0627\u0644\u0623\u062f\u0648\u0627\u062a \u0648\u0627\u0644\u062a\u0642\u0627\u0631\u064a\u0631 \u0628\u0627\u0644\u0625\u0646\u062c\u0644\u064a\u0632\u064a\u0629.","cancel":"\u0625\u0644\u063a\u0627\u0621","run":"\u062a\u0634\u063a\u064a\u0644","missing":"\u0627\u0644\u0633\u0643\u0631\u064a\u0628\u062a \u063a\u064a\u0631 \u0645\u0648\u062c\u0648\u062f.\n","extract":"\n\u0641\u0643 \u0636\u063a\u0637 \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0648\u0627\u062d\u062a\u0641\u0638 \u0628\u0627\u0644\u0633\u0643\u0631\u064a\u0628\u062a\u0627\u062a \u0645\u0639\u0627\u064b.","error":"\u062a\u0639\u0630\u0631 \u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0623\u062f\u0627\u0629.\n","names":["\u062a\u0635\u062f\u064a\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a","\u0625\u0639\u0627\u062f\u0629 \u0628\u0646\u0627\u0621 \u0627\u0644\u0645\u0633\u062a\u0646\u062f","\u062d\u0635\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0648\u062a\u0631\u0642\u064a\u0645\u0647\u0627","\u0641\u062d\u0635 \u0627\u0644\u0645\u0627\u0633\u0643\u0627\u062a \u0648\u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0627\u062a"],"descs":["\u0635\u062f\u0651\u0631 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629 \u0628\u0627\u0644\u0645\u0642\u0627\u0633 \u0627\u0644\u0623\u0635\u0644\u064a \u0644\u0644\u0645\u0633\u062a\u0646\u062f.","\u0623\u0639\u062f \u0628\u0646\u0627\u0621 \u0645\u0633\u062a\u0646\u062f \u0628\u0637\u0628\u0642\u0627\u062a \u0646\u0642\u0637\u064a\u0629 \u0645\u0646 \u0627\u0644\u0635\u0648\u0631 \u0627\u0644\u0645\u0631\u0642\u0645\u0629.","\u0627\u0641\u062d\u0635 \u062a\u0633\u0644\u0633\u0644 \u0627\u0644\u0637\u0628\u0642\u0627\u062a \u0623\u0648 \u0627\u0641\u062a\u062d \u0646\u0633\u062e\u0629 \u0645\u0631\u0642\u0645\u0629.","\u0627\u0641\u062d\u0635 \u0627\u0644\u0645\u0627\u0633\u0643\u0627\u062a \u0648\u0627\u0644\u0645\u062c\u0645\u0648\u0639\u0627\u062a \u0648\u0623\u0646\u0645\u0627\u0637 \u0627\u0644\u062f\u0645\u062c \u062f\u0648\u0646 \u062a\u0639\u062f\u064a\u0644."]}};
    var files = ["export-layers.jsx","rebuild-layers.jsx","layer-inventory.jsx","preflight.jsx"];
    var lang = "en", selected = 0, refreshing = false;
    var win = new Window("dialog", strings.en.title);
    win.orientation = "column";
    win.alignChildren = ["fill","top"];
    win.spacing = 9;
    win.margins = 16;
    var header = win.add("group");
    header.alignChildren = ["left","center"];
    header.add("statictext",undefined,"DESIGN LAYER MANAGER");
    var language = header.add("dropdownlist",undefined,["English","\u0627\u0644\u0639\u0631\u0628\u064a\u0629"]);
    language.selection=0;
    var subtitle=win.add("statictext",undefined,"",{justify:"left"});
    var subtitleAr=win.add("statictext",undefined,"",{justify:"right"});
    var panel=win.add("panel",undefined,"");
    panel.orientation="column";panel.alignChildren=["fill","top"];panel.margins=10;
    // Separate controls permit creation-time right justification in ScriptUI.
    var lists=[], choices=[];
    for(var j=0;j<1;j++){
        var row=panel.add("group");
        row.orientation="column";row.alignChildren=["fill","top"];
        for(var i=0;i<files.length;i++){
            var radio=row.add("radiobutton",undefined,"");
            radio.preferredSize=[340,23];
            choices.push(radio);
        }
        lists.push(row);
    }
    var descriptions=[], notes=[];
    for(var k=0;k<2;k++){
        var desc=win.add("statictext",undefined,"",{multiline:true,justify:k===1?"right":"left"});
        desc.preferredSize=[340,38];descriptions.push(desc);
        var note=win.add("statictext",undefined,"",{multiline:true,justify:k===1?"right":"left"});
        note.preferredSize=[340,56];notes.push(note);
    }
    var buttons=win.add("group");buttons.alignment="right";
    var cancel=buttons.add("button",undefined,strings.en.cancel,{name:"cancel"});
    var run=buttons.add("button",undefined,strings.en.run,{name:"ok"});
    function refresh(){
        refreshing=true;
        var s=strings[lang], side=lang==="ar"?1:0;
        subtitle.text=s.subtitle;subtitleAr.text=s.subtitle;
        subtitle.visible=side===0;subtitleAr.visible=side===1;
        panel.text=s.choose;
        for(var b=0;b<files.length;b++){choices[b].text=s.names[b];choices[b].value=b===selected;}
        for(var a=0;a<2;a++){
            
            descriptions[a].text=s.descs[selected];descriptions[a].visible=a===side;
            notes[a].text=s.note;notes[a].visible=a===side;
            // Collapse inactive controls; visibility alone can reserve layout space.
            descriptions[a].maximumSize=a===side?[10000,38]:[0,0];
            notes[a].maximumSize=a===side?[10000,56]:[0,0];

        }
        subtitle.maximumSize=side===0?[10000,10000]:[0,0];
        subtitleAr.maximumSize=side===1?[10000,10000]:[0,0];
        cancel.text=s.cancel;run.text=s.run;
        win.layout.layout(true);refreshing=false;
    }
    for(var z=0;z<choices.length;z++){
        (function(n){choices[n].onClick=function(){if(!refreshing){selected=n%files.length;refresh();}};})(z);
    }
    language.onChange=function(){if(language.selection){lang=language.selection.index===1?"ar":"en";refresh();}};
    refresh();
    if(win.show()!==1)return;
    var target=new File(base.fsName+"/"+files[selected]), s=strings[lang];
    if(!target.exists){alert(s.missing+target.name+s.extract);return;}
    try{$.evalFile(target);}catch(e){alert(s.error+e.message);}
}());
