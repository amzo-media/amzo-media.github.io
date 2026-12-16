# المستقبل في دقيقة — Remotion

فيديو موشن جرافيك إخباري عمودي 1080×1920، بمعدل 30fps ومدة 48.5 ثانية، مع تعليق صوتي (ElevenLabs، صوت Faisal Ali، مسرّع ×1.1).

## التشغيل
```bash
npm install
python3 sfx/mix_audio.py            # يقصّ التعليق من vo/take1.mp3 ويركّبه على التوقيتات، ويولّد المؤثرات، ثم يخفض الخلفية تحت الصوت، ويكتب public/mix.wav وout/stems/
ffmpeg -i public/mix.wav -af loudnorm=I=-14:TP=-1 -ar 48000 public/mix_ln.wav && mv public/mix_ln.wav public/mix.wav
npx remotion studio src/index.ts   # معاينة وتعديل
npx remotion render src/index.ts FutureInAMinute out/al-mustaqbal-fi-daqiqa.mp4 --audio-codec=aac
```
> ملاحظة: يضبط `remotion.config.ts` مسار متصفح Chromium خاص ببيئة البناء. على جهاز آخر احذف السطر `setBrowserExecutable`.

## البنية
- `src/timeline.json`: توقيتات المشاهد واللحظات المهمة بالإطارات. يقرؤه الفيديو وسكربت الصوت معاً، لذلك يتزامن الصوت تلقائياً عند تغيير أي توقيت.
- `src/Scene1..5.tsx`: المشاهد الخمسة.
- `src/components.tsx`: الخلفية والشريط العلوي والنص الحركي والانتقالات.
- الخطوط: Cairo للعربي وAlexandria للاتيني، وكلاهما برخصة OFL.
