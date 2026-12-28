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
 const video=document.createElement('video'),url=URL.createObjectURL(file);
 video.playsInline=true;video.preload='auto';video.src=url;
 try{
  status('استخراج الصوت من الفيديو (يعمل بسرعة تشغيل الفيديو)…');
  await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('تعذر فتح الفيديو لاستخراج الصوت'));});
  const duration=video.duration||0;
  if(duration>600)throw new Error('مدة الفيديو أطول من 10 دقائق في النسخة التجريبية. قص الفيديو أولًا.');
  if(!window.MediaRecorder||!ctx.createMediaStreamDestination)throw new Error('هذا المتصفح لا يدعم استخراج الصوت محليًا. جرّب Chrome محدثًا.');
  const source=ctx.createMediaElementSource(video),dest=ctx.createMediaStreamDestination(),silent=ctx.createGain();
  silent.gain.value=0;source.connect(dest);source.connect(silent);silent.connect(ctx.destination);
  const stream=dest.stream;
  const mime=['audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  if(!mime)throw new Error('المتصفح لا يدعم تسجيل الصوت المحلي.');
  const recorder=new MediaRecorder(stream,{mimeType:mime}),chunks=[];
  recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
  const stopped=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=()=>reject(new Error('فشل تسجيل الصوت'))});
  recorder.start(1000);
  await ctx.resume();await video.play();
  await new Promise((resolve,reject)=>{video.onended=resolve;video.onerror=()=>reject(new Error('حدث خطأ أثناء قراءة صوت الفيديو'))});
  recorder.stop();await stopped;
  const blob=new Blob(chunks,{type:mime});
  if(!blob.size)throw new Error('لم يتم العثور على مسار صوتي في الفيديو.');
  const decoded=await ctx.decodeAudioData(await blob.arrayBuffer());
  const input=decoded.getChannelData(0),srcRate=decoded.sampleRate,targetRate=16000;let energy=0;for(let i=0;i<input.length;i+=100)energy+=Math.abs(input[i]);if(energy/Math.ceil(input.length/100)<0.0005)throw new Error('لم يتم التقاط صوت واضح من الفيديو. تأكد أن الفيديو يحتوي على صوت.');
  const length=Math.floor(input.length*targetRate/srcRate),out=new Float32Array(length),ratio=srcRate/targetRate;
  for(let i=0;i<length;i++){const pos=i*ratio,left=Math.floor(pos),frac=pos-left;out[i]=input[left]*(1-frac)+(input[Math.min(left+1,input.length-1)]||0)*frac}
  stream.getTracks().forEach(t=>t.stop());
  return {audio:out,ctx,duration};
 }catch(e){await ctx.close().catch(()=>{});throw e}
 finally{video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url)}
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
  const common={chunk_length_s:30,stride_length_s:5},language=$('#speechLanguage').value;
  const original=await asr(audio.slice(),{...common,language,task:'transcribe'});
  $('#transcriptText').value=original.text?.trim()||'';
  progress(55);
  if(cancelRequested)throw new Error('تم إيقاف العملية');
  status('إنشاء الترجمة الإنجليزية محليًا…');
  const translated=await asr(audio.slice(),{...common,language,task:'translate'});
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
