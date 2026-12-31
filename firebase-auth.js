/* STARLIGHT STREAM — Firebase Authentication foundation */
(function(){
 "use strict";
 const config={
  apiKey:"AIzaSyBl3XP_8g87LP2uknjNgWSb23DOwoHd5Ac",
  authDomain:"starlight-stream-becc7.firebaseapp.com",
  projectId:"starlight-stream-becc7",
  storageBucket:"starlight-stream-becc7.firebasestorage.app",
  messagingSenderId:"117685531267",
  appId:"1:117685531267:web:d4e972a44257ef9bfba1b6",
  measurementId:"G-ZGZVDN5MQ1"
 };
 const $=id=>document.getElementById(id);
 const dialog=$("account-dialog"),form=$("account-form"),message=$("account-message");
 if(!window.firebase||!firebase.apps){console.error("Firebase SDK did not load.");return;}
 try{if(!firebase.apps.length)firebase.initializeApp(config);}catch(error){console.error("Firebase initialization failed",error);return;}
 const auth=firebase.auth();
 let createMode=false;
 function setMessage(value){message.textContent=value;}
 function renderUser(user){
  $("account-status").textContent=user?(user.email||"Signed in"):"Guest";
  $("open-account").textContent=user?"Account":"Sign in";
  $("account-heading").textContent=user?"Your STARLIGHT account":(createMode?"Create your account":"Welcome back");
  $("account-signout").hidden=!user;
  $("account-mode").hidden=!!user;
  $("account-submit").hidden=!!user;
  $("account-email").disabled=!!user;
  $("account-password").disabled=!!user;
  if(user){$("account-email").value=user.email||"";$("account-password").value="";setMessage("Signed in successfully. Preparing your cloud profile…");}
 }
 $("open-account").addEventListener("click",()=>{setMessage("");dialog.showModal();});
 $("close-account").addEventListener("click",()=>dialog.close());
 $("account-mode").addEventListener("click",()=>{createMode=!createMode;$("account-heading").textContent=createMode?"Create your account":"Welcome back";$("account-submit").textContent=createMode?"Create account":"Sign in";$("account-password").autocomplete=createMode?"new-password":"current-password";setMessage("");});
 form.addEventListener("submit",async event=>{
  event.preventDefault();const email=$("account-email").value.trim();const password=$("account-password").value;
  $("account-submit").disabled=true;setMessage("Connecting securely…");
  try{
   if(createMode)await auth.createUserWithEmailAndPassword(email,password);
   else await auth.signInWithEmailAndPassword(email,password);
  }catch(error){
   const messages={"auth/email-already-in-use":"This email already has an account. Sign in instead.","auth/invalid-email":"Enter a valid email address.","auth/weak-password":"Choose a stronger password (at least 6 characters).","auth/user-not-found":"No account found for this email. Create an account first.","auth/wrong-password":"The password is incorrect.","auth/invalid-credential":"Email or password is incorrect.","auth/operation-not-allowed":"Email/Password sign-in is not enabled in Firebase yet.","auth/network-request-failed":"Network connection failed. Try again when the connection is stable."};
   setMessage(messages[error.code]||("Could not sign in: "+(error.message||error.code)));
  }finally{$("account-submit").disabled=false;}
 });
 $("account-signout").addEventListener("click",()=>auth.signOut().then(()=>{setMessage("Signed out.");dialog.close();}).catch(error=>setMessage(error.message)));
 $("google-signin").addEventListener("click",async()=>{
  const button=$("google-signin");
  button.disabled=true;setMessage("Connecting to Google securely…");
  try{
   const provider=new firebase.auth.GoogleAuthProvider();
   provider.setCustomParameters({prompt:"select_account"});
   await auth.signInWithPopup(provider);
  }catch(error){
   const messages={
    "auth/popup-closed-by-user":"Google sign-in was cancelled. You can try again.",
    "auth/popup-blocked":"Your browser blocked the Google sign-in window. Allow pop-ups and try again.",
    "auth/operation-not-allowed":"Google sign-in is not enabled in Firebase Authentication yet.",
    "auth/unauthorized-domain":"This website domain is not authorized in Firebase Authentication.",
    "auth/account-exists-with-different-credential":"An account already exists with this email. Sign in using its original method first."
   };
   setMessage(messages[error.code]||("Google sign-in failed: "+(error.message||error.code)));
  }finally{button.disabled=false;}
 });
 auth.onAuthStateChanged(renderUser);
 window.STARLIGHT_AUTH=auth;
})();