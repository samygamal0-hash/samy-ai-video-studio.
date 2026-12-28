import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2';
const $=s=>document.querySelector(s);
let transcriber=null, busy=false, cancelRequested=false;
env.allowLocalModels=false;
env.useBrowserCache=true;
function status(s){$('#speechStatus').textContent=s}
function progress(p){const bar=$('#speechProgress');bar.hidden=false;bar.value=Math.max(0,Math.min(100,p))}
async function getPipeline(){
 if(transcriber)return transcriber;
 status('تحميل محرك التعرف على الكلام…');
 transcriber=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{progress_callback:x=>{
  if(x.status==='progress'&&x.total)status('تنزيل النموذج: '+Math.round(x.progress)+'%');
  else if(x.status==='done')status('تم تجهيز أحد ملفات النموذج…');
 }});
 return transcriber;
}
async function audioFromVideo(file){
 const ctx=new (window.AudioContext||window.webkitAudioContext)();
 try{
  status('قراءة الصوت من الفيديو…');
  const buffer=await file.arrayBuffer();
  const decoded=await ctx.decodeAudioData(buffer);
  const input=decoded.getChannelData(0),srcRate=decoded.sampleRate,targetRate=16000;
  const length=Math.floor(input.length*targetRate/srcRate),out=new Float32Array(length);
  const ratio=srcRate/targetRate;
  for(let i=0;i<length;i++){const pos=i*ratio,left=Math.floor(pos),frac=pos-left;out[i]=input[left]*(1-frac)+(input[Math.min(left+1,input.length-1)]||0)*frac}
  return {audio:out,ctx,duration:decoded.duration};
 }catch(e){await ctx.close();throw e}
}
$('#speechBtn').addEventListener('click',async()=>{
 if(busy)return;
 const file=$('#videoInput').files?.[0]||window.currentSpeechFile;
 if(!file){status('استورد الفيديو أولًا.');return}
 if(file.size>500*1024*1024){status('حجم الملف أكبر من 500 MB. استخدم نسخة أقصر لتجنب امتلاء ذاكرة الهاتف.');return}
 busy=true;cancelRequested=false;$('#speechBtn').disabled=true;$('#speechCancel').hidden=false;progress(0);
 let audioCtx;
 try{
  const {audio,ctx,duration}=await audioFromVideo(file);audioCtx=ctx;
  if(duration>600)throw new Error('مدة الفيديو أطول من 10 دقائق في النسخة التجريبية. قص الفيديو أولًا.');
  const asr=await getPipeline();
  if(cancelRequested)throw new Error('تم إيقاف العملية');
  status('تفريغ الكلام باللغة المنطوقة… قد يستغرق وقتًا على الهاتف.');
  const common={chunk_length_s:30,stride_length_s:5};
  const original=await asr(audio,{...common,language:'arabic',task:'transcribe'});
  $('#transcriptText').value=original.text?.trim()||'';
  progress(55);
  if(cancelRequested)throw new Error('تم إيقاف العملية');
  status('إنشاء الترجمة الإنجليزية محليًا…');
  const translated=await asr(audio,{...common,language:'arabic',task:'translate'});
  $('#translationText').value=translated.text?.trim()||'';
  progress(100);status('اكتمل التفريغ والترجمة. يمكنك تعديل النص قبل استخدامه.');
 }catch(e){console.error(e);status('تعذر إكمال التفريغ: '+(e.message||'خطأ غير معروف'));}finally{
  if(audioCtx)await audioCtx.close().catch(()=>{});
  busy=false;$('#speechBtn').disabled=false;$('#speechCancel').hidden=true;
 }
});
$('#speechCancel').addEventListener('click',()=>{cancelRequested=true;status('سيتم الإيقاف بعد انتهاء الجزء الجاري…')});
$('#useTranscript').addEventListener('click',()=>{const t=$('#transcriptText').value.trim();if(!t)return status('لا يوجد نص أصلي بعد.');$('#overlayText').value=t.slice(0,180);status('تم نقل بداية النص الأصلي إلى كتابة الفيديو (حد أقصى 180 حرفًا).')});
$('#useTranslation').addEventListener('click',()=>{const t=$('#translationText').value.trim();if(!t)return status('لا توجد ترجمة بعد.');$('#overlayText').value=t.slice(0,180);status('تم نقل بداية الترجمة إلى كتابة الفيديو (حد أقصى 180 حرفًا).')});
