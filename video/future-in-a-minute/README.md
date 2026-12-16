# المستقبل في دقيقة — Remotion

فيديو موشن جرافيك إخباري عمودي 1080×1920، بمعدل 30fps ومدة 40 ثانية، بدون تعليق صوتي.

## التشغيل
```bash
npm install
python3 sfx/make_sfx.py            # يولّد المؤثرات الصوتية في public/sfx.wav (يحتاج numpy وscipy)
npx remotion studio src/index.ts   # معاينة وتعديل
npx remotion render src/index.ts FutureInAMinute out/al-mustaqbal-fi-daqiqa.mp4 --audio-codec=aac
```
> ملاحظة: يضبط `remotion.config.ts` مسار متصفح Chromium خاص ببيئة البناء. على جهاز آخر احذف السطر `setBrowserExecutable`.

## البنية
- `src/timeline.json`: توقيتات المشاهد واللحظات المهمة بالإطارات. يقرؤه الفيديو وسكربت الصوت معاً، لذلك يتزامن الصوت تلقائياً عند تغيير أي توقيت.
- `src/Scene1..5.tsx`: المشاهد الخمسة.
- `src/components.tsx`: الخلفية والشريط العلوي والنص الحركي والانتقالات.
- الخطوط: Cairo للعربي وAlexandria للاتيني، وكلاهما برخصة OFL.
