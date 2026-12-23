// Run after the static build to publish the two entry points at the repo root.
const fs=require('node:fs')
const path=require('node:path')
const repo=path.resolve(__dirname,'../..')
const build=path.join(repo,'source/web')
fs.cpSync(build,repo,{recursive:true,force:true})
for(const name of ['index','The-Snow-Queen','Atelier']){
  const file=path.join(repo,name+'.html')
  const social='<link rel="icon" href="data:,"><meta name="twitter:card" content="summary_large_image"><meta property="og:title" content="The Snow Queen · Northern Lights"><meta property="og:image" content="https://gokayfem.github.io/the-snow-queen/cover.jpg">'
  const html=fs.readFileSync(file,'utf8')
   .replace('</head>',social+'</head>')
   .replace('<button id="save">','<a class="film-link" href="watch/">Films ↗</a><button id="save">')
   .replace('</style>','.opened .film-link{display:none}</style>')
  fs.writeFileSync(file,html)
}
