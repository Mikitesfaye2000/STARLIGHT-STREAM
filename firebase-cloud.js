/* STARLIGHT STREAM — Cloud user profile bootstrap */
(function(){
 "use strict";
 const auth=window.STARLIGHT_AUTH;
 const status=document.getElementById("account-message");
 if(!auth||!window.firebase||!firebase.firestore){console.error("Firebase Auth or Firestore SDK is unavailable.");return;}
 let db;
 try{db=firebase.firestore();}catch(error){console.error("Firestore initialization failed",error);return;}
 auth.onAuthStateChanged(async user=>{
  if(!user)return;
  if(status)status.textContent="Signed in. Preparing your secure cloud profile…";
  try{
   const ref=db.collection("users").doc(user.uid);
   const snap=await ref.get();
   const profile={
    uid:user.uid,
    email:user.email||"",
    displayName:(user.displayName||((user.email||"").split("@")[0])||"STARLIGHT Member").slice(0,60),
    updatedAt:firebase.firestore.FieldValue.serverTimestamp()
   };
   if(!snap.exists)profile.createdAt=firebase.firestore.FieldValue.serverTimestamp();
   await ref.set(profile,{merge:true});
   window.STARLIGHT_CLOUD={db,uid:user.uid,profileReady:true};
   if(status)status.textContent="Your STARLIGHT cloud profile is ready. Your saved list will sync after the next setup step.";
  }catch(error){
   console.error("Cloud profile setup failed",error);
   window.STARLIGHT_CLOUD={db,uid:user.uid,profileReady:false,error:error.code||"unknown"};
   if(status)status.textContent=error.code==="permission-denied"?"Firebase Firestore rules need to be published before cloud profiles can sync.":"Signed in, but cloud profile setup is waiting for Firestore to be enabled.";
  }
 });
})();