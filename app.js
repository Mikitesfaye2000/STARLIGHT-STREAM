const seedFilms = [
{id:1,title:"Beyond the Horizon",genre:"Adventure",year:2025,language:"English",tone:"#304b69",mark:"航",tag:"FEATURED",synopsis:"A small crew sets out beyond familiar borders, discovering that the greatest journey is the one that changes how they see home."},
{id:2,title:"The Quiet Promise",genre:"Drama",year:2024,language:"Amharic",tone:"#75544c",mark:"Ա",tag:"DRAMA",synopsis:"Two generations confront an old promise and the difficult choices that shaped their family."},
{id:3,title:"Orbit Unknown",genre:"Sci-Fi",year:2026,language:"Korean",tone:"#354c70",mark:"星",tag:"SCI-FI",synopsis:"A distant signal challenges a research crew's understanding of space, time, and human connection."},
{id:4,title:"Earth in Motion",genre:"Documentary",year:2023,language:"French",tone:"#53664e",mark:"地",tag:"DOCUMENTARY",synopsis:"A visual journey through changing landscapes and the communities adapting alongside them."},
{id:5,title:"Letters at Dawn",genre:"Drama",year:2025,language:"Spanish",tone:"#765d78",mark:"L",tag:"DRAMA",synopsis:"Unsent letters reconnect two strangers whose lives crossed years before they ever met."},
{id:6,title:"The Last Expedition",genre:"Adventure",year:2024,language:"Hindi",tone:"#80633c",mark:"अ",tag:"ADVENTURE",synopsis:"An expedition follows a disappearing trail into a wilderness few have mapped."},
{id:7,title:"Signals from Tomorrow",genre:"Sci-Fi",year:2026,language:"Japanese",tone:"#405b69",mark:"未来",tag:"SCI-FI",synopsis:"A quiet observatory receives a message that appears to have travelled from humanity's future."},
{id:8,title:"Blue Planet Stories",genre:"Documentary",year:2022,language:"Portuguese",tone:"#426a70",mark:"海",tag:"DOCUMENTARY",synopsis:"Stories from coastlines and oceans reveal the delicate links between people and the sea."},
{id:9,title:"Midnight in the City",genre:"Drama",year:2025,language:"German",tone:"#493d55",mark:"夜",tag:"NEW",synopsis:"Over one restless night, strangers share small moments that alter the direction of their lives."},
{id:10,title:"Across the Wild",genre:"Adventure",year:2026,language:"English",tone:"#4d624a",mark:"山",tag:"NEW",synopsis:"A young traveller crosses remote terrain and discovers unexpected allies along the way."},
{id:11,title:"The Deep Signal",genre:"Sci-Fi",year:2024,language:"French",tone:"#31536a",mark:"◉",tag:"SCI-FI",synopsis:"A deep-sea research station detects a repeating pulse beneath the ocean floor."},
{id:12,title:"Voices of the Valley",genre:"Documentary",year:2025,language:"Amharic",tone:"#796044",mark:"V",tag:"DOCUMENTARY",synopsis:"Musicians, farmers, and storytellers preserve the living memory of a mountain valley."}
];
let films=seedFilms;
try{const stored=JSON.parse(localStorage.getItem("starlight-catalogue")||"null");if(Array.isArray(stored)&&stored.length)films=stored;}catch(e){}
function persistCatalogue(){try{localStorage.setItem("starlight-catalogue",JSON.stringify(films));}catch(e){alert("Could not save catalogue. Device storage may be full.");}}
function safeText(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
const catalog=document.querySelector("#catalog");
const watchlist=document.querySelector("#watchlist");
const search=document.querySelector("#search");
const rail=document.querySelector("#trending-rail");
let genre="All";
let profiles=[];
let activeProfileId="main";
let saved=[];
try{
 const stored=JSON.parse(localStorage.getItem("starlight-profiles")||"null");
 if(Array.isArray(stored)&&stored.length){profiles=stored;}
 else{
  const legacy=JSON.parse(localStorage.getItem("starlight-watchlist")||"[]");
  profiles=[{id:"main",name:"Main Profile",watchlist:Array.isArray(legacy)?legacy:[]}];
  localStorage.setItem("starlight-profiles",JSON.stringify(profiles));
 }
}catch(e){profiles=[{id:"main",name:"Main Profile",watchlist:[]}];}
if(!profiles.some(p=>p.id===activeProfileId))activeProfileId=profiles[0].id;
function currentProfile(){return profiles.find(p=>p.id===activeProfileId)||profiles[0];}
function persistProfiles(){try{localStorage.setItem("starlight-profiles",JSON.stringify(profiles));localStorage.setItem("starlight-active-profile",activeProfileId);}catch(e){}window.dispatchEvent(new CustomEvent("starlight-profiles-changed",{detail:{profiles,activeProfileId}}));}
try{const storedId=localStorage.getItem("starlight-active-profile");if(storedId&&profiles.some(p=>p.id===storedId))activeProfileId=storedId;}catch(e){}
saved=currentProfile().watchlist||[];
function refreshProfileUI(){
 const select=document.querySelector("#profile-select");
 select.innerHTML=profiles.map(p=>'<option value="'+p.id.replace(/["&<>]/g,"")+'">'+p.name.replace(/[&<>"]/g,"")+'</option>').join("");
 select.value=activeProfileId;
 document.querySelector("#profile-current-name").textContent=currentProfile().name;
}
let activeFilm=null;
function card(f){return '<article class="film-card"><div class="poster poster-clickable" role="button" tabindex="0" aria-label="Open '+f.title+'" data-play="'+f.id+'" data-mark="'+f.mark+'" style="--tone:'+f.tone+'"><span>'+f.title+'</span></div><div class="film-info"><h3>'+f.title+'</h3><div class="meta">'+f.genre+' · '+f.year+' · '+f.language+'</div><div class="card-actions"><button class="watch" data-play="'+f.id+'">View details</button><button data-save="'+f.id+'">'+(saved.includes(f.id)?"✓ Saved":"+ My List")+'</button></div></div></article>';}
function render(){
 const q=search.value.toLowerCase().trim();
 const language=document.querySelector("#language-filter").value;
 const sort=document.querySelector("#sort-titles").value;
 let found=films.filter(f=>{
  const searchable=[f.title,f.genre,f.language,f.synopsis,f.tag].join(" ").toLowerCase();
  return (genre==="All"||f.genre===genre)&&(language==="All"||f.language===language)&&(!q||searchable.includes(q));
 });
 if(sort==="az")found.sort((x,y)=>x.title.localeCompare(y.title));
 if(sort==="za")found.sort((x,y)=>y.title.localeCompare(x.title));
 if(sort==="newest")found.sort((x,y)=>y.year-x.year||x.title.localeCompare(y.title));
 if(sort==="oldest")found.sort((x,y)=>x.year-y.year||x.title.localeCompare(y.title));
 document.querySelector("#result-count").textContent=found.length+" "+(found.length===1?"title":"titles")+" found";
 catalog.innerHTML=found.map(card).join("")||'<p class="empty">No matching titles found. Try another search or clear your filters.</p>';
 watchlist.innerHTML=films.filter(f=>saved.includes(f.id)).map(card).join("")||'<p class="empty">Your list is empty. Save a title to find it here.</p>';
}
function openDetails(f){
 activeFilm=f;
 document.querySelector("#player-title").textContent=f.title;
 document.querySelector("#detail-kicker").textContent=f.tag+" · "+f.year;
 document.querySelector("#detail-meta").textContent=f.genre+" / Original catalogue language: "+f.language;
 document.querySelector("#detail-synopsis").textContent=f.synopsis;
 document.querySelector("#detail-year").textContent=f.year;
 document.querySelector("#detail-genre").textContent=f.genre;
 document.querySelector("#detail-language-value").textContent=f.language;
 document.querySelector("#detail-runtime").textContent=f.runtime||"Not added";
 document.querySelector("#detail-country").textContent=f.country||"Not added";
 document.querySelector("#detail-director").textContent=f.director||"Not added";
 document.querySelector("#detail-cast").textContent=f.cast||"Not added";
 document.querySelector("#detail-rating").textContent=f.rating||"Not rated";
 const poster=document.querySelector("#detail-poster");
 poster.style.setProperty("--tone",f.tone);poster.dataset.mark=f.mark;poster.textContent=f.title;
 document.querySelector("#preview-wrap").hidden=true;
 const video=document.querySelector("#preview-video");video.pause();video.currentTime=0;
 document.querySelector("#detail-save").textContent=saved.includes(f.id)?"✓ Saved to My List":"+ Add to My List";
 document.querySelector("#player-dialog").showModal();
}
rail.innerHTML=films.slice(0,4).map(f=>'<article class="feature-card" data-mark="'+f.mark+'" style="--tone:'+f.tone+'"><div><small>'+f.tag+' · '+f.year+'</small><h3>'+f.title+'</h3><p>'+f.genre+' · '+f.language+'</p><button class="rail-details" data-play="'+f.id+'">View details</button></div></article>').join("");
document.addEventListener("click",e=>{
 const saveButton=e.target.closest("[data-save]");
 const playTarget=e.target.closest("[data-play]");
 if(saveButton){const id=Number(saveButton.dataset.save);saved=saved.includes(id)?saved.filter(x=>x!==id):saved.concat(id);currentProfile().watchlist=saved;persistProfiles();render();return;}
 if(playTarget){const film=films.find(x=>x.id===Number(playTarget.dataset.play));if(film)openDetails(film);}
});
document.addEventListener("keydown",e=>{const poster=e.target.closest(".poster-clickable");if(poster&&(e.key==="Enter"||e.key===" ")){e.preventDefault();poster.click();}});
document.querySelector("#detail-save").addEventListener("click",()=>{if(!activeFilm)return;const id=activeFilm.id;saved=saved.includes(id)?saved.filter(x=>x!==id):saved.concat(id);currentProfile().watchlist=saved;persistProfiles();document.querySelector("#detail-save").textContent=saved.includes(id)?"✓ Saved to My List":"+ Add to My List";render();});
const video=document.querySelector("#preview-video");
const status=document.querySelector("#preview-status");
document.querySelector("#play-preview").addEventListener("click",()=>{document.querySelector("#preview-wrap").hidden=false;status.textContent=dataSaverEnabled?"Data Saver: loading video only after play…":"Loading sample video…";video.load();video.play().then(()=>status.textContent="Playing sample video.").catch(()=>status.textContent="Playback could not start. Check your connection and press play again.");});
video.addEventListener("waiting",()=>status.textContent="Buffering… please wait.");
video.addEventListener("playing",()=>status.textContent="Playing sample video.");
video.addEventListener("error",()=>status.textContent="The sample video could not load. The external video host may be blocked or unreachable.");
document.querySelector("#close-player").addEventListener("click",()=>{video.pause();document.querySelector("#player-dialog").close();});
document.querySelector("#player-dialog").addEventListener("close",()=>video.pause());
document.addEventListener("keydown",e=>{
 const dialog=document.querySelector("#player-dialog");
 if(!dialog.open||document.querySelector("#preview-wrap").hidden||e.altKey||e.ctrlKey||e.metaKey)return;
 if(["INPUT","SELECT","TEXTAREA","BUTTON"].includes(document.activeElement.tagName))return;
 if(e.key===" "||e.key.toLowerCase()==="k"){e.preventDefault();video.paused?video.play().catch(()=>{}):video.pause();}
 else if(e.key==="ArrowLeft"){e.preventDefault();video.currentTime=Math.max(0,video.currentTime-5);}
 else if(e.key==="ArrowRight"){e.preventDefault();video.currentTime=Math.min(video.duration||Infinity,video.currentTime+5);}
 else if(e.key.toLowerCase()==="m"){video.muted=!video.muted;sync();}
 else if(e.key.toLowerCase()==="f"){e.preventDefault();document.querySelector("#player-fullscreen").click();}
});
function refreshAdminList(){
 const list=document.querySelector("#admin-film-list");
 list.innerHTML=films.map(f=>'<div class="admin-film-row"><div><strong>'+safeText(f.title)+'</strong><small>'+safeText(f.genre)+' · '+safeText(f.year)+' · '+safeText(f.language)+'</small></div><div><button type="button" data-admin-edit="${f.id}">Edit</button><button type="button" data-admin-delete="${f.id}">Delete</button></div></div>').join("")||'<p class="empty">No catalogue entries.</p>';
 document.querySelector("#admin-total").textContent=films.length+" catalogue titles";
}
function openAdminEditor(f){
 const form=document.querySelector("#admin-film-form");
 form.reset();
 document.querySelector("#admin-edit-id").value=f?f.id:"";
 document.querySelector("#admin-editor-heading").textContent=f?"Edit title":"Add a title";
 for(const key of ["title","genre","year","language","synopsis"])form.elements[key].value=f?.[key]??"";
 document.querySelector("#admin-film-dialog").showModal();
}
document.querySelector("#open-admin").addEventListener("click",()=>{
 const state=window.STARLIGHT_CLOUD;
 if(!state||!state.admin){alert("Admin access is restricted. Sign in with the authorized administrator account.");return;}
 refreshAdminList();document.querySelector("#admin-dialog").showModal();
});
function applyAdminState(isAdmin){
 document.querySelector("#open-admin").hidden=!isAdmin;
 if(!isAdmin){
  document.querySelector("#admin-dialog").close();
  document.querySelector("#admin-film-dialog").close();
  return;
 }
 const state=window.STARLIGHT_CLOUD;
 if(state&&state.initializeCatalogue){
  state.initializeCatalogue(films).then(initialized=>{
   if(initialized)console.info("Initial demo catalogue copied to Firestore.");
  }).catch(error=>console.error("Initial catalogue setup failed",error));
 }
}
window.addEventListener("starlight-admin-state",event=>applyAdminState(!!(event.detail&&event.detail.admin)));
if(window.STARLIGHT_CLOUD&&window.STARLIGHT_CLOUD.admin)applyAdminState(true);
document.querySelector("#close-admin").addEventListener("click",()=>document.querySelector("#admin-dialog").close());
document.querySelector("#admin-add-film").addEventListener("click",()=>openAdminEditor(null));
document.querySelector("#admin-cancel-edit").addEventListener("click",()=>document.querySelector("#admin-film-dialog").close());
document.querySelector("#admin-film-form").addEventListener("submit",async e=>{
 e.preventDefault();const form=e.currentTarget;const id=document.querySelector("#admin-edit-id").value;
 const data={title:form.elements.title.value.trim(),genre:form.elements.genre.value,year:Number(form.elements.year.value),language:form.elements.language.value.trim(),synopsis:form.elements.synopsis.value.trim()};
 if(!data.title||!data.synopsis||!Number.isInteger(data.year)||data.year<1888||data.year>2100)return;
 const state=window.STARLIGHT_CLOUD;
 if(!state||!state.admin||!state.saveCatalogueFilm){alert("Admin cloud connection is not ready. Please sign in again.");return;}
 const button=form.querySelector('button[type="submit"]');button.disabled=true;
 try{
  const existing=id?films.find(f=>String(f.id)===id):null;
  const film={...(existing||{}),...data,id:id||("film-"+Date.now()),tone:existing?.tone||"#354c70",mark:existing?.mark||"✦",tag:existing?.tag||"NEW"};
  await state.saveCatalogueFilm(film);
  const index=films.findIndex(f=>String(f.id)===String(film.id));
  if(index>=0)films[index]=film;else films.push(film);
  persistCatalogue();refreshAdminList();render();document.querySelector("#admin-film-dialog").close();
 }catch(error){console.error("Catalogue save failed",error);alert("Could not save this title to Firestore. Check your connection and admin permissions.");}
 finally{button.disabled=false;}
});
document.querySelector("#admin-film-list").addEventListener("click",e=>{
 const edit=e.target.closest("[data-admin-edit]"),del=e.target.closest("[data-admin-delete]");
 if(edit){const f=films.find(x=>String(x.id)===edit.dataset.adminEdit);if(f)openAdminEditor(f);}
 if(del){const f=films.find(x=>String(x.id)===del.dataset.adminDelete);if(f&&confirm("Delete "+f.title+" from the shared STARLIGHT catalogue?")){const state=window.STARLIGHT_CLOUD;if(!state||!state.admin||!state.deleteCatalogueFilm){alert("Admin cloud connection is not ready.");return;}state.deleteCatalogueFilm(f.id).then(()=>{films=films.filter(x=>x!==f);persistCatalogue();refreshAdminList();render();}).catch(error=>{console.error("Catalogue delete failed",error);alert("Could not delete this title from Firestore.");});}}
});
window.addEventListener("starlight-cloud-catalogue-loaded",event=>{
 const incoming=event.detail&&event.detail.films;
 if(!Array.isArray(incoming)||!incoming.length)return;
 films=incoming.map((f,index)=>({...f,id:f.id??("cloud-"+index)}));
 persistCatalogue();render();
});
window.addEventListener("starlight-cloud-profiles-loaded",event=>{const incoming=event.detail&&event.detail.profiles;if(!Array.isArray(incoming)||!incoming.length)return;profiles=incoming.filter(p=>p&&typeof p.id==="string"&&typeof p.name==="string"&&Array.isArray(p.watchlist));if(!profiles.length)return;activeProfileId=profiles.some(p=>p.id===event.detail.activeProfileId)?event.detail.activeProfileId:profiles[0].id;saved=currentProfile().watchlist||[];persistProfiles();refreshProfileUI();render();});
refreshProfileUI();
document.querySelector("#profile-select").addEventListener("change",e=>{activeProfileId=e.target.value;saved=currentProfile().watchlist||[];persistProfiles();refreshProfileUI();render();});
document.querySelector("#open-profile-create").addEventListener("click",()=>document.querySelector("#profile-dialog").showModal());
document.querySelector("#close-profile-dialog").addEventListener("click",()=>document.querySelector("#profile-dialog").close());
document.querySelector("#cancel-profile-create").addEventListener("click",()=>document.querySelector("#profile-dialog").close());
document.querySelector("#profile-create-form").addEventListener("submit",e=>{e.preventDefault();const input=document.querySelector("#new-profile-name");const name=input.value.trim();if(!name)return;if(profiles.length>=6){document.querySelector("#profile-message").textContent="You can create up to 6 profiles on this device.";return;}const id="p-"+Date.now().toString(36);profiles.push({id,name,watchlist:[]});activeProfileId=id;saved=[];persistProfiles();refreshProfileUI();render();input.value="";document.querySelector("#profile-message").textContent="";document.querySelector("#profile-dialog").close();});
search.addEventListener("input",render);
document.querySelector("#language-filter").addEventListener("change",render);
document.querySelector("#sort-titles").addEventListener("change",render);
document.querySelector("#clear-discovery").addEventListener("click",()=>{search.value="";genre="All";document.querySelector("#language-filter").value="All";document.querySelector("#sort-titles").value="newest";document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.genre==="All"));render();});
document.querySelector("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-genre]");if(!b)return;genre=b.dataset.genre;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();});
const root=document.querySelector("#starlight-player");
const seek=document.querySelector("#player-seek");
const play=document.querySelector("#player-play");
const volume=document.querySelector("#player-volume");
const mute=document.querySelector("#player-mute");
const speed=document.querySelector("#player-speed");
const dataSaver=document.querySelector("#data-saver-toggle");
const dataSaverStatus=document.querySelector("#data-saver-status");
let dataSaverEnabled=false;
try{dataSaverEnabled=localStorage.getItem("starlight-data-saver")==="on";}catch(e){}
dataSaver.checked=dataSaverEnabled;
function applyDataSaver(){
 video.preload=dataSaverEnabled?"none":"metadata";
 dataSaverStatus.textContent=dataSaverEnabled?"Data Saver on · load only when play is pressed":"Standard loading";
 try{localStorage.setItem("starlight-data-saver",dataSaverEnabled?"on":"off");}catch(e){}
}
applyDataSaver();
dataSaver.addEventListener("change",()=>{
 dataSaverEnabled=dataSaver.checked;
 applyDataSaver();
 if(!document.querySelector("#preview-wrap").hidden&&video.paused)video.load();
});

function time(t){if(!Number.isFinite(t))return "0:00";return Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");}
function sync(){document.querySelector("#player-current").textContent=time(video.currentTime);document.querySelector("#player-duration").textContent=time(video.duration);if(Number.isFinite(video.duration)&&video.duration>0)seek.value=String(Math.round(video.currentTime/video.duration*1000));play.textContent=video.paused?"▶":"Ⅱ";mute.textContent=video.muted||video.volume===0?"🔇":"🔊";}
play.addEventListener("click",()=>video.paused?video.play().catch(()=>{}):video.pause());
document.querySelector("#player-back").addEventListener("click",()=>video.currentTime=Math.max(0,video.currentTime-10));
document.querySelector("#player-forward").addEventListener("click",()=>video.currentTime=Math.min(video.duration||Infinity,video.currentTime+10));
seek.addEventListener("input",()=>{if(Number.isFinite(video.duration))video.currentTime=Number(seek.value)/1000*video.duration;});
volume.addEventListener("input",()=>{video.volume=Number(volume.value);video.muted=video.volume===0;sync();});
mute.addEventListener("click",()=>{video.muted=!video.muted;sync();});
try{
 const savedSpeed=localStorage.getItem("starlight-player-speed");
 const savedVolume=localStorage.getItem("starlight-player-volume");
 if(savedSpeed&&[0.5,0.75,1,1.25,1.5,2].includes(Number(savedSpeed))){speed.value=savedSpeed;video.playbackRate=Number(savedSpeed);}
 if(savedVolume!==null&&Number.isFinite(Number(savedVolume))){volume.value=savedVolume;video.volume=Number(savedVolume);video.muted=Number(savedVolume)===0;}
}catch(e){}
speed.addEventListener("change",()=>{video.playbackRate=Number(speed.value);try{localStorage.setItem("starlight-player-speed",speed.value);}catch(e){}});
volume.addEventListener("change",()=>{try{localStorage.setItem("starlight-player-volume",volume.value);}catch(e){}});
document.querySelector("#player-fullscreen").addEventListener("click",()=>{if(document.fullscreenElement)document.exitFullscreen();else if(root.requestFullscreen)root.requestFullscreen().catch(()=>{});else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();});
const pipButton=document.querySelector("#player-pip");
pipButton.addEventListener("click",async()=>{try{if(document.pictureInPictureElement)await document.exitPictureInPicture();else if(document.pictureInPictureEnabled&&video.requestPictureInPicture)await video.requestPictureInPicture();else status.textContent="Picture-in-Picture is not supported by this browser.";}catch(e){status.textContent="Picture-in-Picture could not start.";}});
["timeupdate","loadedmetadata","durationchange","play","pause","volumechange","ended"].forEach(event=>video.addEventListener(event,sync));
render();


/* Subtitle loading and audio-track discovery */
const subtitleSelect=document.querySelector("#player-subtitles");
const subtitleFile=document.querySelector("#subtitle-file");
const subtitleStatus=document.querySelector("#subtitle-status");
const audioSelect=document.querySelector("#player-audio");
let subtitleObjectUrl=null;
let subtitleTrack=null;
function clearSubtitle(){
 if(subtitleObjectUrl){URL.revokeObjectURL(subtitleObjectUrl);subtitleObjectUrl=null;}
 if(subtitleTrack){subtitleTrack.remove();subtitleTrack=null;}
 subtitleSelect.innerHTML='<option value="off">Off</option>';
 subtitleSelect.value="off";
}
function srtToVtt(value){
 const body=value.replace(/^\uFEFF/,"").replace(/\r/g,"").replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g,"$1.$2");
 return "WEBVTT\n\n"+body.replace(/^\d+\s*$/gm,"");
}
subtitleFile.addEventListener("change",()=>{
 const file=subtitleFile.files&&subtitleFile.files[0];
 if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>{
  try{
   const raw=String(reader.result||"");
   const content=file.name.toLowerCase().endsWith(".srt")?srtToVtt(raw):raw;
   if(!content.trim().startsWith("WEBVTT"))throw new Error("Please choose a valid .vtt or .srt subtitle file.");
   clearSubtitle();
   const blob=new Blob([content],{type:"text/vtt"});
   subtitleObjectUrl=URL.createObjectURL(blob);
   subtitleTrack=document.createElement("track");
   subtitleTrack.kind="subtitles";
   subtitleTrack.label=file.name;
   subtitleTrack.srclang="und";
   subtitleTrack.src=subtitleObjectUrl;
   video.appendChild(subtitleTrack);
   subtitleTrack.addEventListener("load",()=>{
    const tracks=video.textTracks;
    for(let n=0;n<tracks.length;n++)tracks[n].mode="disabled";
    if(tracks.length){tracks[tracks.length-1].mode="showing";}
    subtitleSelect.innerHTML='<option value="off">Off</option><option value="uploaded">Uploaded: '+file.name.replace(/[&<>"]/g,"")+'</option>';
    subtitleSelect.value="uploaded";
    subtitleStatus.textContent="Subtitles: "+file.name;
    status.textContent="Subtitle loaded.";
   });
   subtitleTrack.addEventListener("error",()=>{subtitleStatus.textContent="Subtitles: unable to load file";status.textContent="Subtitle file could not be loaded.";});
  }catch(err){status.textContent=err.message||"Invalid subtitle file.";subtitleStatus.textContent="Subtitles: invalid file";}
 };
 reader.onerror=()=>{status.textContent="Could not read subtitle file.";};
 reader.readAsText(file);
});
subtitleSelect.addEventListener("change",()=>{
 const tracks=video.textTracks;
 for(let n=0;n<tracks.length;n++)tracks[n].mode="disabled";
 if(subtitleSelect.value==="uploaded"&&tracks.length)tracks[tracks.length-1].mode="showing";
});
function refreshAudioTracks(){
 const tracks=video.audioTracks;
 audioSelect.innerHTML="";
 if(tracks&&tracks.length){
  for(let n=0;n<tracks.length;n++){
   const option=document.createElement("option");option.value=String(n);option.textContent=tracks[n].label||tracks[n].language||("Audio "+(n+1));audioSelect.appendChild(option);
  }
  audioSelect.disabled=false;
 }else{
  const option=document.createElement("option");option.value="original";option.textContent="Original audio";audioSelect.appendChild(option);audioSelect.disabled=true;
 }
}
audioSelect.addEventListener("change",()=>{
 const tracks=video.audioTracks;if(!tracks)return;
 for(let n=0;n<tracks.length;n++)tracks[n].enabled=String(n)===audioSelect.value;
});
video.addEventListener("loadedmetadata",refreshAudioTracks);
video.addEventListener("emptied",refreshAudioTracks);
