#target photoshop
(function () {
 if (!app.documents.length) { alert('Open a document first.'); return; }
 var src=app.activeDocument;
 if(src.mode!==DocumentMode.RGB || src.bitsPerChannel!==BitsPerChannelType.EIGHT){alert('8-bit RGB documents only.');return;}
 var root=Folder.selectDialog('Choose output folder'); if(!root)return;
 var n=0, stamp=new Date().getTime(), dir;
 do {dir=new Folder(root.fsName+'/DLM-'+stamp+'-'+n++);}while(dir.exists);
 if(!dir.create()){alert('Cannot create output folder.');return;}
 function clean(s){return String(s).replace(/[\\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^\s+|[.\s]+$/g,'').substr(0,70)||'layer';}
 function csv(s){s=String(s);if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+String(s).replace(/"/g,'""')+'"';}
 var rows=['index,name,file,status'], count=0, errors=0, old=app.displayDialogs;
 try {
 app.displayDialogs=DialogModes.NO;
 for(var i=0;i<src.layers.length;i++){
 var name=src.layers[i].name, file=(i+1<10000?('0000'+(i+1)).slice(-4):String(i+1))+'-'+clean(name)+'.png', copy=null, status='exported';
 if(!src.layers[i].visible){rows.push([i+1,csv(name),'',csv('hidden; skipped')].join(','));continue;}
 try{
 app.activeDocument=src; copy=src.duplicate('DLM temporary',false); app.activeDocument=copy;
 for(var j=0;j<copy.layers.length;j++){var l=copy.layers[j];if(l.typename==='ArtLayer'&&l.isBackgroundLayer)l.isBackgroundLayer=false;}
 for(var k=0;k<copy.layers.length;k++)copy.layers[k].visible=(k===i);
 var opt=new PNGSaveOptions();opt.interlaced=false;
 var out=new File(dir.fsName+'/'+file);copy.saveAs(out,opt,true,Extension.LOWERCASE);
 if(!out.exists)throw new Error('Output missing');count++;
 }catch(e){errors++;status='error: '+e.message;file='';}
 finally{if(copy)copy.close(SaveOptions.DONOTSAVECHANGES);app.activeDocument=src;}
 rows.push([i+1,csv(name),csv(file),csv(status)].join(','));
 }
 }finally{app.displayDialogs=old;app.activeDocument=src;}
 var log=new File(dir.fsName+'/manifest.csv');log.encoding='UTF-8';var ok=log.open('w');if(ok){log.write('\uFEFF'+rows.join('\r\n'));log.close();}
 alert('Exported: '+count+'\nErrors: '+errors+'\nManifest: '+(ok?'saved':'failed')+'\n'+dir.fsName);
}());
