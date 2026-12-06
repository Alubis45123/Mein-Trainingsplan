// Bilateral anatomical plate. Coordinates describe one half of each projection,
// from the sagittal midline outward. Each muscle has its own local light and fibre direction.
export const outline = 'M0 2C13 1 19 9 18 24L19 23Q22 23 19 33L16 35L13 43L12 54Q20 61 38 65Q54 67 55 88L53 99Q61 114 61 135L63 143Q70 152 69 166L72 189L77 198L79 209L77 211L73 204L76 221L74 224L71 215L72 226L69 228L66 216L66 228L63 227L61 215L60 224L57 222L57 205L60 191Q55 173 50 163L47 147L43 140L36 115L29 132L25 157L29 176Q37 195 37 218Q39 241 31 263L30 276L28 285Q35 306 29 329L23 358L23 376L31 390L33 396L30 400L8 400L7 391L10 377L9 361L8 342Q1 317 6 299L10 282L7 271L4 247L1 218L0 210Z';
export const shared = [
  ['', 'M1 49L10 43L12 56L5 72L2 63Z',-22],
  ['', 'M12 53Q18 60 37 66L19 70L8 68Z',63],
  ['forearm','M60 141Q69 148 67 168L71 189L66 192L60 167L56 151Z',-12],
  ['forearm','M48 144L55 147L62 172L65 193L61 191Q56 169 52 162Z',-18],
  ['forearm','M54 143L60 142L61 163Z',-5],
  ['', 'M61 194L70 192L75 202L71 211L66 206L60 211Z',-12],
  ['', 'M10 278L27 275L26 288L20 294L12 289Z',0],
  ['', 'M11 341L19 356L21 374L12 379Z',-4],
  ['', 'M13 376L21 375L30 392L26 396L9 393Z',-24],
];
export const front = [
  ['', 'M0 4Q13 1 17 14Q20 23 14 29Q11 19 1 23Z',18],
  ['', 'M3 25Q8 21 15 24Q15 28 11 30L4 28Z',80],
  ['', 'M5 28Q10 32 17 26Q17 35 12 38L7 35Z',46],
  ['', 'M0 22Q4 23 4 28Q9 35 2 34L0 32Z',-12],
  ['', 'M1 37Q8 38 14 34Q14 44 2 48L0 45Z',-24],
  ['frontDelt','M28 68C44 61 57 73 52 99L45 92Q41 75 28 68Z',-24],
  ['frontDelt','M27 69Q41 74 44 97L37 91L23 72Z',-28],
  ['pec','M1 81C6 73 15 71 24 74C30 76 32 84 39 92C35 97 23 99 10 98Q3 98 1 94Z',75],
  ['pec','M1 93Q16 98 35 94Q39 92 39 94C35 104 25 108 15 108C8 108 4 106 1 103Z',68],
  ['lowerPec','M1 103C10 109 26 111 36 99C32 109 26 115 13 114Q4 114 1 110Z',59],
  ['biceps','M41 98Q56 101 57 127L53 139Q42 135 40 114Z',-12],
  ['triceps','M52 98Q61 115 59 139L55 142Q62 124 52 98Z',-10],
  ['', 'M38 108L44 131L51 142L45 139Z',-18],
  ['', 'M30 111L37 104L32 120L23 122Z',42],
  ['', 'M28 121L33 117L28 130L19 132Z',43],
  ['abs','M2 114Q6 111 13 115Q16 119 14 125Q11 130 2 126Z',22],
  ['abs','M2 129Q7 127 14 131Q17 134 14 141Q12 145 2 142Z',13],
  ['abs','M2 145Q9 142 14 146Q15 150 13 156Q7 161 2 158Z',-8],
  ['abs','M2 161Q8 157 13 161Q11 177 7 186Q4 191 1 194Z',5],
  ['abs','M16 133L27 129L24 154L16 165Z',26],
  ['abs','M16 167L24 157L26 174L9 188Z',34],
  ['', 'M2 196L26 177L17 199L4 211Z',32],
  ['quad','M27 178Q39 199 35 225L30 253Q26 258 22 253Q35 218 27 178Z',8],
  ['quad','M25 184Q33 205 26 229L17 254Q13 216 25 184Z',11],
  ['quad','M15 222L16 248L19 261Q10 279 8 255Z',-10],
  ['quad','M6 210L18 198L11 231L7 245Z',11],
  ['', 'M26 180L6 243L5 232L15 202Z',19],
  ['', 'M17 260L27 255L29 272L23 277L14 271Z',10],
  ['', 'M11 293L19 299L16 346L10 327Z',3],
  ['', 'M21 294L27 285Q34 312 21 354L17 365Z',7],
  ['calf','M9 294Q2 315 10 331L12 313Z',-3],
];
export const back = [
  ['', 'M0 4Q19 3 17 25L11 36L1 40Z',-17],
  ['', 'M1 42L12 36L11 51L3 60Z',10],
  ['upperBack','M1 54C5 51 9 54 13 56C19 63 26 64 34 68C22 73 17 81 10 89Q7 98 2 105Z',40],
  ['upperBack','M2 104C11 90 15 81 29 73C31 81 25 93 17 101Q10 112 3 120Z',26],
  ['rearDelt','M33 67Q54 64 53 96L44 91L32 82L23 82Z',-35],
  ['upperBack','M22 84L35 85L39 94L18 101L12 101Z',-68],
  ['upperBack','M19 102L38 95L32 109L13 113Z',-53],
  ['lat','M4 124L33 108Q28 136 10 152L4 157Z',41],
  ['lat','M12 152L27 134L24 155L10 167Z',33],
  ['', 'M2 119L5 128L8 165L2 181Z',-6],
  ['triceps','M39 96L45 93L50 112L52 134Q43 130 39 108Z',-14],
  ['triceps','M47 93Q59 98 59 130L55 139L52 111Z',-17],
  ['', 'M40 117L51 136L54 144L46 140Z',-22],
  ['', 'M8 171L24 158L27 177L5 187Z',40],
  ['glute','M2 191Q11 179 27 176L34 196Q35 217 14 217L2 211Z',45],
  ['ham','M4 214L15 220L12 249L10 266Q4 241 4 214Z',0],
  ['ham','M17 220Q28 220 34 208L34 235L27 272L23 265L24 246Z',12],
  ['ham','M17 223L22 248L15 272L12 260Z',-9],
  ['', 'M12 271L19 261L26 273L21 282Z',27],
  ['calf','M14 286Q22 292 17 322Q14 333 8 325Q3 310 14 286Z',-6],
  ['calf','M24 284Q35 302 27 326L21 332L19 322Q18 304 24 284Z',7],
  ['calf','M9 329L20 337L26 328L20 359L15 358Z',0],
];

export function anatomyPlate() {
  const projection = (name,muscles) => {
    const shapes = muscles.filter(([id])=>id).map(([id,path]) =>
      '<path class="sheet-muscle" data-muscle="'+id+'" d="'+path+'"/>').join('');
    return `<g class="body-${name}">
      <g transform="translate(83 3)" fill="url(#anatomy-base)">
        <path d="${outline}"/><path d="${outline}" transform="scale(-1 1)"/>
      </g>
      <image data-relief="./assets/anatomy/relief-${name}.webp" width="166" height="408"/>
      <g transform="translate(83 3)"><g id="mark-${name}">${shapes}</g><use href="#mark-${name}" transform="scale(-1 1)"/></g>
    </g>`;
  };
  return `<svg class="sheet" viewBox="0 0 166 408" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="anatomy-base" x2="1" y2="1"><stop stop-color="#8393a8"/><stop offset=".55" stop-color="#334654"/><stop offset="1" stop-color="#142132"/></linearGradient>
      <radialGradient id="tissue-light" cx=".62" cy=".29" r=".75"><stop stop-color="#fff0bd" stop-opacity=".83"/><stop offset=".31" stop-color="#ffb452" stop-opacity=".68"/><stop offset=".83" stop-color="#c95413" stop-opacity=".27"/><stop offset="1" stop-color="#e67027" stop-opacity=".06"/></radialGradient>
    </defs>
    ${projection('front',[...shared,...front])}${projection('back',[...shared,...back])}
    <g class="scan-markers"></g>
  </svg>`;
}
