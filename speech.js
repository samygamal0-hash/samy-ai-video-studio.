const $=s=>document.querySelector(s);
let transcriber=null, transformerModule=null, busy=false, cancelRequested=false;
function status(s){const el=$('#speechStatus');if(el)el.textContent=s}
function progress(p){const bar=$('#speechProgress');bar.hidden=false;bar.value=Math.max(0,Math.min(100,p))}
async function getPipeline(){
 if(transcriber)return transcriber;
 status('الاتصال بمكتبة التعرف على الكلام…');
 try{
  if(!transformerModule)transformerModule=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2');
  transformerModule.env.allowLocalModels=false;
  transformerModule.env.useBrowserCache=true;
  status('تحميل نموذج Whisper لأول مرة…');
  transcriber=await transformerModule.pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{progress_callback:x=>{
   if(x.status==='progress'&&x.total)status('تنزيل نموذج Whisper: '+Math.round(x.progress)+'%');
   else if(x.status==='done')status('اكتمل تنزيل جزء من النموذج…');
   else if(x.status==='initiate')status('بدء تنزيل ملفات النموذج…');
  }});
  return transcriber;
 }catch(e){transcriber=null;throw new Error('تعذر تحميل محرك Whisper. تأكد من اتصال الإنترنت ثم أعد المحاولة. التفاصيل: '+(e.message||e))}
}
async function audioFromVideo(file){
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx)throw new Error('المتصفح لا يدعم معالجة الصوت المطلوبة. استخدم Chrome محدثًا.');
 const ctx=new AudioCtx(),video=document.createElement('video'),url=URL.createObjectURL(file);
 const chunks=[];let processor=null,source=null,silent=null;
 video.playsInline=true;video.preload='auto';video.src=url;video.muted=false;video.volume=1;
 try{
  status('تجهيز الصوت من الفيديو…');
  await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('تعذر فتح ملف الفيديو.'))});
  const duration=video.duration||0;
  if(!Number.isFinite(duration)||duration<=0)throw new Error('مدة الفيديو غير معروفة.');
  if(duration>180)throw new Error('النسخة التجريبية تدعم فيديو حتى 3 دقائق. قص الفيديو إلى مقطع أقصر ثم أعد المحاولة.');
  source=ctx.createMediaElementSource(video);
  processor=ctx.createScriptProcessor(4096,2,1);
  silent=ctx.createGain();silent.gain.value=0;
  source.connect(processor);processor.connect(silent);silent.connect(ctx.destination);
  processor.onaudioprocess=e=>{
   const input=e.inputBuffer,channels=input.numberOfChannels,n=input.length,out=new Float32Array(n);
   const left=input.getChannelData(0),right=channels>1?input.getChannelData(1):left;
   for(let i=0;i<n;i++)out[i]=(left[i]+right[i])*0.5;
   chunks.push(out);
   if(cancelRequested)video.pause();
  };
  await ctx.resume();
  status('استخراج الصوت… اترك الصفحة مفتوحة ولا تقفل الشاشة.');
  await video.play();
  await new Promise((resolve,reject)=>{
   video.onended=resolve;
   video.onerror=()=>reject(new Error('حدث خطأ أثناء قراءة الفيديو.'));
   video.onpause=()=>{if(cancelRequested)reject(new Error('تم إيقاف العملية.'))};
  });
  if(cancelRequested)throw new Error('تم إيقاف العملية.');
  processor.disconnect();source.disconnect();silent.disconnect();
  const total=chunks.reduce((n,a)=>n+a.length,0),joined=new Float32Array(total);let offset=0;
  for(const part of chunks){joined.set(part,offset);offset+=part.length}
  let energy=0;for(let i=0;i<joined.length;i+=100)energy+=Math.abs(joined[i]);
  if(!joined.length||energy/Math.ceil(joined.length/100)<0.0005)throw new Error('لم يتم التقاط صوت واضح. تأكد أن الفيديو يحتوي على صوت مسموع.');
  const targetRate=16000,ratio=ctx.sampleRate/targetRate,length=Math.floor(joined.length/ratio),audio=new Float32Array(length);
  for(let i=0;i<length;i++){const pos=i*ratio,left=Math.floor(pos),frac=pos-left;audio[i]=joined[left]*(1-frac)+(joined[Math.min(left+1,joined.length-1)]||0)*frac}
  return {audio,duration};
 }finally{
  if(processor){processor.onaudioprocess=null;try{processor.disconnect()}catch{}}
  try{source?.disconnect()}catch{}try{silent?.disconnect()}catch{}
  video.pause();video.removeAttribute('src');video.load();URL.revokeObjectURL(url);
  await ctx.close().catch(()=>{});
 }
}
$('#speechBtn').addEventListener('click',async()=>{
 if(busy)return;
 const file=window.currentSpeechFile||$('#videoInput').files?.[0];
 if(!file){status('استورد الفيديو أولًا.');return}
 if(file.size>250*1024*1024){status('حجم الفيديو أكبر من 250 MB. استخدم مقطعًا أقصر.');return}
 busy=true;cancelRequested=false;$('#speechBtn').disabled=true;$('#speechCancel').hidden=false;progress(0);
 try{
  const {audio}=await audioFromVideo(file);
  if(cancelRequested)throw new Error('تم إيقاف العملية.');
  const asr=await getPipeline();
  if(cancelRequested)throw new Error('تم إيقاف العملية.');
  const language=$('#speechLanguage').value,common={chunk_length_s:20,stride_length_s:4};
  status('تفريغ الكلام… قد يستغرق وقتًا حسب سرعة هاتفك.');
  const original=await asr(audio,{...common,language,task:'transcribe'});
  $('#transcriptText').value=original.text?.trim()||'';
  progress(55);
  if(cancelRequested)throw new Error('تم إيقاف العملية.');
  status('ترجمة الكلام إلى الإنجليزية…');
  const translated=await asr(audio,{...common,language,task:'translate'});
  $('#translationText').value=translated.text?.trim()||'';
  progress(100);status('اكتمل التفريغ والترجمة. راجع النصين قبل استخدامهما.');
 }catch(e){console.error('SAMY speech tool:',e);status('لم تكتمل العملية: '+(e.message||'خطأ غير معروف'))}
 finally{busy=false;$('#speechBtn').disabled=false;$('#speechCancel').hidden=true}
});
$('#speechCancel').addEventListener('click',()=>{cancelRequested=true;status('جارٍ إيقاف العملية…')});
$('#useTranscript').addEventListener('click',()=>{const t=$('#transcriptText').value.trim();if(!t)return status('لا يوجد نص أصلي بعد.');$('#overlayText').value=t.slice(0,180);status('تم نقل بداية النص الأصلي إلى كتابة الفيديو (180 حرفًا كحد أقصى).')});
$('#useTranslation').addEventListener('click',()=>{const t=$('#translationText').value.trim();if(!t)return status('لا توجد ترجمة بعد.');$('#overlayText').value=t.slice(0,180);status('تم نقل بداية الترجمة إلى كتابة الفيديو (180 حرفًا كحد أقصى).')});
status('استورد فيديو ثم ابدأ التفريغ.');
