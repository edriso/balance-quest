import type { DiagramName, Ride } from '../training/library'

function Shoe({ fill = '#f8f4df' }: { fill?: string }) {
  return (
    <g stroke="#355342" strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-14-30C-9-42 11-40 16-30c5 10 1 22-1 32l2 19c0 11-8 16-18 16-12 0-17-6-17-15l2-20c-2-10-4-22 2-32Z" fill={fill} />
      <path d="M-13-22c6-4 20-4 27 0M-11 15c2-5 19-5 22 0l1 8c0 9-24 9-24 0Z" fill="none" />
      <path d="m-7-15 14 1m-14 5 14 1m-14 5 14 1m-13 5 12 1" fill="none" />
    </g>
  )
}

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 520 336" fill="none" aria-hidden="true">
      <path d="M43 287c-16-27 0-79 25-119 25-39 20-92 69-103 28-7 50 12 83 0s60-43 107-40c66 4 92 42 114 69 22 28 56 36 57 82 1 40-19 57-8 89 15 47-37 64-81 50-37-12-67-8-99-5-61 7-96-23-132-16-54 11-106 42-135-7Z" fill="#d7e6ce"/>
      <g stroke="#abc4a5" strokeWidth="1.2" opacity=".65">
        <path d="M-19 299c65-13 79 29 148 18 70-10 97-36 169-17 72 18 122 26 166-14 44-39 29-75 66-114"/>
        <path d="M-18 313c62-10 87 28 152 16 70-13 104-34 163-16 73 22 138 26 179-18 41-44 31-73 61-107"/>
        <path d="M-15 281c67-6 93 27 149 17 76-13 93-34 165-13 82 23 118 20 151-15 35-38 24-72 62-114"/>
        <path d="M-9 265c65-4 84 32 146 19 62-12 94-34 165-13 68 20 107 18 133-14 30-37 23-71 59-108"/>
        <path d="M38 102c43-30 92-7 128-28 33-18 42-47 91-54 43-6 76 6 101-24"/>
        <path d="M40 118c43-30 97-12 134-33 33-19 33-43 83-50 39-6 78 0 122-34"/>
        <path d="M44 134c48-28 112-17 140-38 33-24 40-44 74-47 42-3 94-11 137-41"/>
        <path d="M45 153c63-36 95-14 144-43 34-20 37-41 78-46 50-6 93-10 141-43"/>
      </g>
      <path d="M116 245c47 39 168 43 222 4 45-32 35-83 3-111-32-28-39-41-34-60" stroke="#68876b" strokeWidth="2" strokeDasharray="5 8" strokeLinecap="round"/>
      <path d="m302 83 6-9 7 9" stroke="#68876b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <g transform="rotate(-18 259 182)" stroke="#355342" strokeWidth="2.4">
        <rect x="183" y="92" width="140" height="187" rx="62" fill="#6c9272"/>
        <rect x="180" y="83" width="140" height="187" rx="62" fill="#a9c89b"/>
        <rect x="191" y="94" width="118" height="165" rx="53" stroke="#64866b" strokeDasharray="2 5"/>
        <path d="M250 103v149" stroke="#6b8b6b" strokeDasharray="4 5"/>
        <g transform="translate(221 185) rotate(-7) scale(1.04)"><Shoe /></g>
        <g transform="translate(280 156) rotate(7) scale(1.04)"><Shoe fill="#f0cd87" /></g>
      </g>
      <g stroke="#527359" strokeWidth="2" strokeLinecap="round">
        <path d="M135 152v22m-11-11h22m210 59v16m-8-8h16m40-112v22m-11-11h22"/>
        <circle cx="119" cy="211" r="5" fill="#e6c175" stroke="none"/>
        <circle cx="371" cy="100" r="5" fill="#e6c175" stroke="none"/>
        <path d="m375 177 11-5m-14-2 7-10M152 226l-12 4m13 3-6 10"/>
      </g>
      <path d="M443 183c0 7-5 12-12 12 7 0 12 5 12 12 0-7 5-12 12-12-7 0-12-5-12-12Z" fill="#edc77f"/>
      <path d="M163 59c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" fill="#edc77f"/>
    </svg>
  )
}

const routes: Partial<Record<DiagramName, string>> = {
  straight: 'M61 160h195l-17-10m17 10-17 10',
  stop: 'M61 160h195m0-19v38',
  wide: 'M62 195h79q96 0 96-100m-10 16 10-16 10 16',
  circle: 'M232 126a79 46 0 1 1-42-14m-15 6 15-6-14-10',
  slalom: 'M52 158c24 0 34-43 64-43s31 85 62 85 35-85 63-85 27 43 49 43',
  eight: 'M169 154c-40-62-100-58-100-1s59 59 100 1 100-57 100 0-59 58-100 0',
  turn: 'M62 195h74q69 0 70-75m-11 17 11-17 11 17',
}

const diagramLabels: Record<DiagramName, string> = {
  stance: 'الحذاءان جنبًا إلى جنب وبينهما مسافة صغيرة. أصابع القدمين إلى الأمام.',
  single: 'حذاء ثابت على الأرض، وسهم يشير إلى رفع القدم الأخرى قليلًا.',
  tandem: 'الجزء الخلفي من حذاء يلامس مقدّمة الحذاء الآخر على خط واحد.',
  straight: 'مسار مستقيم يبدأ عند النقطة وينتهي عند السهم.',
  squat: 'يبقى الحذاءان على الأرض، ويشير السهمان إلى أسفل لتوضيح حركة النزول.',
  forward: 'أسهم بجانب الحذاءين تشير إلى نقل الوزن للأمام والخلف.',
  side: 'سهم إلى اليمين وآخر إلى اليسار بجانب الحذاءين.',
  stagger: 'قدم أمام الأخرى قليلًا، وبينهما مسافة صغيرة إلى الجانب.',
  heel: 'سهمان يشيران إلى رفع الكعبين معًا.',
  steps: 'خطّ متقطّع أمام الحذاءين وسهم يبيّن اتجاه الخطوة.',
  turn: 'مسار مستقيم ينعطف برفق إلى جانب واحد.',
  taps: 'نقطتان أمام الحذاءين، هدفٌ لكل قدم.',
  deck: 'قدم في مقدّمة لوح السكوتر، والقدم الثانية خلفها.',
  mount: 'رسم لدراجة يشير فيه السهم إلى موضع الصعود.',
  bike: 'دراجة من الجانب تظهر فيها العجلتان والهيكل والمقود.',
  stop: 'مسار مستقيم ينتهي عند خطّ التوقّف.',
  wide: 'مسار مستقيم يتبعه منعطف واسع.',
  circle: 'مسار دائري واسع مع سهم يشير إلى اتجاه السير.',
  slalom: 'مسار يمرّ يمين علامة ثم يسار العلامة التالية.',
  eight: 'دائرتان واسعتان تلتقيان في المنتصف.',
}

const routeStart: Partial<Record<DiagramName, [number, number]>> = {
  straight: [61, 160], stop: [61, 160], wide: [62, 195], turn: [62, 195], slalom: [52, 158],
}

export function Diagram({ name, ride }: { name: DiagramName; ride?: Ride }) {
  const route = routes[name]
  const start = routeStart[name]
  const split = name === 'stagger' || name === 'tandem' || name === 'deck' || name === 'single'
  const firstX = name === 'deck' || name === 'tandem' ? 164 : 128
  const secondX = name === 'deck' || name === 'tandem' ? 174 : 212

  return (
    <svg viewBox="0 0 340 280" className="diagram" role="img" aria-label={diagramLabels[name]}>
      <ellipse cx="170" cy="141" rx="137" ry="107" fill="#e1ebd8" />
      <ellipse cx="170" cy="141" rx="123" ry="94" fill="none" stroke="#9ab397" strokeDasharray="3 8" />
      {route ? (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={route} stroke="#547961" strokeWidth="4" strokeDasharray={name === 'stop' ? '0' : '6 7'} />
          {start && <circle cx={start[0]} cy={start[1]} r="8" fill="#efc97e" />}
          {ride === 'E-scooter' && (
            <g transform="translate(169 75)" stroke="#547961" strokeWidth="2.6">
              <circle cx="-23" cy="11" r="5" /><circle cx="21" cy="11" r="5" />
              <path d="m-23 11 6-7h30l8 7-6-34h-9" />
            </g>
          )}
          {ride === 'Bicycle' && (
            <g transform="translate(169 75)" stroke="#547961" strokeWidth="2.4">
              <circle cx="-23" cy="8" r="11" /><circle cx="22" cy="8" r="11" />
              <path d="m-23 8 13-19 10 19h-23l8-13h31l-16 13m22 0-9-25h6m-34 6h10" />
            </g>
          )}
          {name === 'slalom' && [117, 177, 239].map((x) => <circle key={x} cx={x} cy="157" r="7" fill="#d88b53" />)}
        </g>
      ) : name === 'bike' || name === 'mount' ? (
        <g fill="none" stroke="#426b50" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="102" cy="164" r="38"/><circle cx="237" cy="164" r="38"/>
          <path d="m102 164 39-57 25 57h-64l25-39h85l-46 39m71 0-28-73 16-4m-98 20h29"/>
          {name === 'mount' && <path d="M171 82v41m-10-14 10 14 10-14" stroke="#b36d3e"/>}
        </g>
      ) : (
        <>
          <path d={name === 'steps' ? 'M65 138h210' : 'M170 57v164'} stroke="#789479" strokeWidth="2" strokeDasharray="5 6" />
          {name === 'deck' && <rect x="140" y="54" width="60" height="174" rx="17" fill="#b5cfae" stroke="#638568" strokeWidth="2" />}
          {name === 'taps' && <path d="M128 87h.01m84 0h.01" stroke="#aa6338" strokeWidth="13" strokeLinecap="round" />}
          <g transform={`translate(${firstX} ${split ? 175 : 146}) rotate(-8)`}><Shoe /></g>
          <g transform={`translate(${secondX} ${split ? 101 : 146}) rotate(${name === 'deck' ? 35 : 8})`} opacity={name === 'single' ? .52 : 1}><Shoe fill="#f0cd87" /></g>
          <g fill="none" stroke="#527359" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {name === 'side' && <path d="M90 140H68m9-9-9 9 9 9m173-9h22m-9-9 9 9-9 9" />}
            {(name === 'forward' || name === 'steps') && <path d="M252 175V99m-8 13 8-13 8 13" />}
            {name === 'forward' && <path d="M88 99v76m-8-13 8 13 8-13" />}
            {name === 'single' && <path d="M247 123v-29m-7 9 7-9 7 9" />}
            {name === 'heel' && <path d="M128 217v-24m-6 7 6-7 6 7m78 17v-24m-6 7 6-7 6 7" />}
            {name === 'squat' && <path d="M86 126v39m-7-9 7 9 7-9m161-30v39m-7-9 7 9 7-9" />}
          </g>
        </>
      )}
    </svg>
  )
}
