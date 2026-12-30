/* STARLIGHT STREAM — Cloud profiles and My List sync */
(function(){
 "use strict";
 const auth=window.STARLIGHT_AUTH;
 if(!auth||!window.firebase||!firebase.firestore){console.error("Firebase Auth or Firestore SDK is unavailable.");return;}
 let db;
 try{db=firebase.firestore();}catch(error){console.error("Firestore initialization failed",error);return;}
 let activeUid=null,remoteLoaded=false,writeTimer=null;
 const status=document.getElementById("account-message");
 function show(text){if(status)status.textContent=text;}
 function localSnapshot(){try{return JSON.parse(localStorage.getItem("starlight-profiles")||"[]");}catch(e){return [];}}
 function activeLocalId(){try{return localStorage.getItem("starlight-active-profile")||"main";}catch(e){return "main";}}
 function safeProfileId(id){return String(id||"").replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,80);}
 async function saveProfiles(detail,uid){
  if(!uid||uid!==activeUid||!detail||!Array.isArray(detail.profiles))return;
  const userProfiles=detail.profiles.filter(p=>p&&typeof p.id==="string"&&typeof p.name==="string").slice(0,6);
  const profileRef=db.collection("users").doc(uid).collection("profiles");
  const existing=await profileRef.get();
  if(uid!==activeUid)return;
  const keep=new Set(userProfiles.map(p=>safeProfileId(p.id)).filter(Boolean));
  const batch=db.batch();
  existing.docs.forEach(doc=>{if(!keep.has(doc.id))batch.delete(doc.ref);});
  userProfiles.forEach(profile=>{
   const safeId=safeProfileId(profile.id);
   if(!safeId)return;
   batch.set(profileRef.doc(safeId),{
    id:profile.id,name:profile.name.slice(0,60),
    watchlist:Array.isArray(profile.watchlist)?profile.watchlist.filter(Number.isFinite).slice(0,500):[],
    updatedAt:firebase.firestore.FieldValue.serverTimestamp()
   });
  });
  if(uid!==activeUid)return;
  await batch.commit();
  if(uid===activeUid)show("Your profiles and My List are synced to your STARLIGHT account.");
 }
 async function loadProfiles(user){
  const base=db.collection("users").doc(user.uid);
  const profileRef=base.collection("profiles");
  const snap=await profileRef.get();
  if(activeUid!==user.uid)return;
  const remote=snap.docs.map(doc=>doc.data()).filter(p=>p&&typeof p.id==="string"&&typeof p.name==="string"&&Array.isArray(p.watchlist));
  const local=localSnapshot();
  if(remote.length){
   const active=remote.some(p=>p.id===activeLocalId())?activeLocalId():remote[0].id;
   window.dispatchEvent(new CustomEvent("starlight-cloud-profiles-loaded",{detail:{profiles:remote,activeProfileId:active}}));
   show("Cloud profiles and My List loaded.");
  }else if(local.length){
   await saveProfiles({profiles:local},user.uid);
   if(activeUid!==user.uid)return;
   show("Your existing device profiles were copied to your STARLIGHT cloud account.");
  }else{
   const starter=[{id:"main",name:"Main Profile",watchlist:[]}];
   await saveProfiles({profiles:starter},user.uid);
   if(activeUid!==user.uid)return;
   window.dispatchEvent(new CustomEvent("starlight-cloud-profiles-loaded",{detail:{profiles:starter,activeProfileId:"main"}}));
   show("Your STARLIGHT cloud profile is ready.");
  }
  if(activeUid===user.uid)remoteLoaded=true;
 }
 auth.onAuthStateChanged(async user=>{
  activeUid=user?user.uid:null;remoteLoaded=false;clearTimeout(writeTimer);
  if(!user){window.STARLIGHT_CLOUD=null;return;}
  show("Preparing your secure cloud profile…");
  try{
   const ref=db.collection("users").doc(user.uid);
   await ref.set({
    uid:user.uid,email:user.email||"",
    displayName:(user.displayName||((user.email||"").split("@")[0])||"STARLIGHT Member").slice(0,60),
    updatedAt:firebase.firestore.FieldValue.serverTimestamp()
   },{merge:true});
   if(activeUid!==user.uid)return;
   await loadProfiles(user);
   if(activeUid===user.uid)window.STARLIGHT_CLOUD={db,uid:user.uid,profileReady:true};
  }catch(error){
   console.error("Cloud sync setup failed",error);
   if(activeUid!==user.uid)return;
   window.STARLIGHT_CLOUD={db,uid:user.uid,profileReady:false,error:error.code||"unknown"};
   show(error.code==="permission-denied"?"Firestore security rules must be published before cloud sync can work.":"Cloud database is not ready yet. Check your connection and Firestore setup.");
  }
 });
 window.addEventListener("starlight-profiles-changed",event=>{
  const uid=activeUid;
  if(!uid||!remoteLoaded)return;
  const detail=event.detail;
  clearTimeout(writeTimer);
  writeTimer=setTimeout(()=>saveProfiles(detail,uid).catch(error=>{console.error("Cloud profile sync failed",error);if(uid===activeUid)show("Cloud sync paused. Check your connection and Firestore rules.");}),500);
 });
})();
