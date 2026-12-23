const fs=require('fs'),esbuild=require('esbuild')
const web=process.argv[2]==='web',dest=web?'web':'output'
fs.mkdirSync(dest,{recursive:true})
const data={}
if(web)fs.mkdirSync('web/assets',{recursive:true})
for(const [k,title] of require('./catalog.json')){
 const base='shapes/'+k
 const row=k==='gerda'?{key:k,width:533/1091,depth:.426,atlas:[3584,2016],rects:[[1205,358,533,1091],[1762,386,448,1065],[2227,355,521,1099]]}:JSON.parse(fs.readFileSync(base+'.json'))
 if(web)fs.copyFileSync(base+'.webp','web/assets/'+k+'.webp')
 data[k]={...row,title,...web?{src:'assets/'+k+'.webp'}:{paint:fs.readFileSync(base+'.webp','base64')}}
}
const payload='<script>window.plates='+JSON.stringify(data)+'</script>'
const fonts=['story','italic','cover'].map(f=>{
 const file='fonts/'+f+'.ttf'
 if(web)fs.copyFileSync(file,'web/assets/'+f+'.ttf')
 const src=web?'assets/'+f+'.ttf':'data:font/ttf;base64,'+fs.readFileSync(file).toString('base64')
 return '@font-face{font-family:'+f+';src:url('+src+')}'
}).join('')
const licenses=['fonts/ebgaramond-license.txt','fonts/cinzeldecorative-license.txt',...fs.readdirSync('src/lib').filter(v=>v.includes('LICENSE')).map(s=>'src/lib/'+s)].map(f=>fs.readFileSync(f,'utf8')).join('\n')
for(const studio of [true,false]){
 if(!web&&process.argv[2]&&process.argv[2]!=(studio?'studio':'reader'))continue
 const entry=studio?'studio':'main'
 const bundle=esbuild.buildSync({
   stdin:{contents:"import './src/bootstrap';import('./src/"+entry+"').catch(window.failLoad)",resolveDir:process.cwd()},
   bundle:true,write:web,minify:true,legalComments:'inline',assetNames:'assets/[name]-[hash]',
   outfile:dest+'/'+entry+'.js',
   loader:{'.aac':'binary','.glsl':'text','.m4a':web?'file':'dataurl','.jpg':web?'file':'dataurl'}
 })
 const script=web?'<script src="'+entry+'.js"></script>':'<script>'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>'
 const base=fs.readFileSync(studio?'src/studio.html':'src/index.html','utf8')
 const html=base.replace('/*fonts*/',()=>fonts).replace('<script>/*code*/</script>',()=>payload+script)+'\n<!--'+licenses.replaceAll('--','—')+'-->'
 fs.writeFileSync(dest+'/'+(studio?'Atelier':'The-Snow-Queen')+'.html',html)
 if(web&&!studio)fs.writeFileSync('web/index.html',html)
}
