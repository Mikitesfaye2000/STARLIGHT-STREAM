import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2";

const fileInput=document.querySelector("#audioFile");
const sourceLanguage=document.querySelector("#sourceLanguage");
const taskMode=document.querySelector("#taskMode");
const start=document.querySelector("#start");
const statusBox=document.querySelector("#status");
const progress=document.querySelector("#progress");
const resultBox=document.querySelector("#result");
const output=document.querySelector("#output");
const download=document.querySelector("#download");
let selectedFile=null;
let transcriber=null;
let busy=false;
let downloadUrl=null;

fileInput.addEventListener("change",()=>{
 selectedFile=fileInput.files?.[0]||null;
 resultBox.hidden=true;
 if(!selectedFile){start.disabled=true;statusBox.textContent="Choose an audio file to begin.";return;}
 if(!selectedFile.type.startsWith("audio/")){start.disabled=true;statusBox.textContent="Please select an audio file, not a video.";return;}
 if(selectedFile.size>15*1024*1024){start.disabled=true;statusBox.textContent="This first test is limited to 15 MB. Please choose a shorter or smaller audio file.";return;}
 start.disabled=false;
 statusBox.textContent="Ready: "+selectedFile.name+" ("+(selectedFile.size/1024/1024).toFixed(1)+" MB).";
});

function stamp(seconds){
 if(!Number.isFinite(seconds)||seconds<0)seconds=0;
 const h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60),s=Math.floor(seconds%60),ms=Math.round((seconds-Math.floor(seconds))*1000);
 return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")+"."+String(ms).padStart(3,"0");
}
function toVtt(chunks,text){
 let rows=[];
 if(Array.isArray(chunks)){
  for(const c of chunks){
   const t=c.timestamp||[];
   if(typeof t[0]!=="number"||typeof t[1]!=="number"||!String(c.text||"").trim())continue;
   rows.push(stamp(t[0])+" --> "+stamp(Math.max(t[0]+0.25,t[1]))+"\n"+String(c.text).trim());
  }
 }
 if(!rows.length&&text)rows.push("00:00:00.000 --> 00:00:10.000\n"+text.trim());
 return "WEBVTT\n\n"+rows.join("\n\n");
}
start.addEventListener("click",async()=>{
 if(!selectedFile||busy)return;
 busy=true;start.disabled=true;progress.hidden=false;progress.value=0;resultBox.hidden=true;
 let audioUrl=null;
 try{
  statusBox.textContent="Loading the multilingual Whisper model. First download can take time; keep this page open.";
  if(!transcriber){
   transcriber=await pipeline("automatic-speech-recognition","Xenova/whisper-tiny",{
    progress_callback:(p)=>{
     if(p.status==="progress"&&Number.isFinite(p.progress)){
      progress.value=p.progress;
      statusBox.textContent="Downloading AI model: "+Math.round(p.progress)+"%";
     }else if(p.status==="done"){statusBox.textContent="AI model ready. Preparing transcription…";}
    }
   });
  }
  statusBox.textContent="Model ready. Preparing your audio…";
  audioUrl=URL.createObjectURL(selectedFile);
  statusBox.textContent="Transcribing audio. This may take several minutes on a phone; do not close the page.";
  const options={return_timestamps:true,chunk_length_s:20,stride_length_s:4,task:taskMode.value};
  if(sourceLanguage.value)options.language=sourceLanguage.value;
  const response=await transcriber(audioUrl,options);
  const vtt=toVtt(response.chunks,response.text||"");
  output.value=vtt;
  const blob=new Blob([vtt],{type:"text/vtt"});
  if(downloadUrl)URL.revokeObjectURL(downloadUrl);
  downloadUrl=URL.createObjectURL(blob);
  download.href=downloadUrl;
  resultBox.hidden=false;
  statusBox.textContent=taskMode.value==="translate"?"Finished. Whisper translation output is English. Review it, then download the VTT file.":"Finished. Review the transcript in the detected/selected spoken language, then download the VTT file.";
 }catch(err){
  console.error(err);
  statusBox.textContent="Could not complete transcription: "+(err?.message||String(err))+"\nTry a shorter WAV/MP3 clip, check your connection, and keep enough free memory.";
 }finally{
  if(audioUrl)URL.revokeObjectURL(audioUrl);
  progress.hidden=true;busy=false;start.disabled=!selectedFile;
 }
});