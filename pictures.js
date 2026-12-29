// pictures.js: the coloring pictures, and how they are picked for each worksheet.
//
// Every picture is a small SVG drawing on a 100 x 100 grid. Shapes are drawn in order,
// and each shape is filled with the paper color, so a later shape hides the lines behind it.
// class="d"     = a thin detail line (stripes, feathers, panels)
// class="solid" = filled in (eyes, noses)
//
// "for" says who the picture is for:
//   'young' = Pre-K to Grade 1 only (simple shapes)
//   'older' = Grades 2 and 3 only (more detail to color)
//   'all'   = everyone

const PICTURE_ART = {
  // ---------- Simple pictures for the youngest ----------
  rocket: { for: 'young', svg: `
    <path d="M40 72 Q42 86 50 95 Q58 86 60 72 Z"/>
    <path d="M45 72 Q47 81 50 86 Q53 81 55 72"/>
    <path d="M35 52 L18 76 L36 71 Z"/>
    <path d="M65 52 L82 76 L64 71 Z"/>
    <path d="M50 5 C67 20 71 44 66 72 L34 72 C29 44 33 20 50 5 Z"/>
    <path d="M39 22 Q50 27 61 22"/>
    <circle cx="50" cy="40" r="9"/>
    <path d="M50 72 L50 56"/>` },

  flower: { for: 'young', svg: `
    <path d="M50 50 Q47 74 50 97"/>
    <path d="M49 76 Q34 62 24 68 Q34 82 49 80 Z"/>
    <path d="M50 86 Q66 72 76 78 Q66 92 50 90 Z"/>
    <ellipse cx="50" cy="17" rx="9" ry="13"/>
    <ellipse cx="50" cy="17" rx="9" ry="13" transform="rotate(72 50 36)"/>
    <ellipse cx="50" cy="17" rx="9" ry="13" transform="rotate(144 50 36)"/>
    <ellipse cx="50" cy="17" rx="9" ry="13" transform="rotate(216 50 36)"/>
    <ellipse cx="50" cy="17" rx="9" ry="13" transform="rotate(288 50 36)"/>
    <circle cx="50" cy="36" r="10"/>
    <circle cx="46.5" cy="34" r="1.4" class="solid"/>
    <circle cx="53.5" cy="34" r="1.4" class="solid"/>
    <path d="M46 39 Q50 42 54 39"/>` },

  unicorn: { for: 'young', svg: `
    <path d="M52 30 L63 3 L64 31 Z"/>
    <path d="M55.5 21 L63.5 23"/>
    <path d="M58.5 13 L63.3 14.5"/>
    <path d="M45 35 L41 17 L53 29 Z"/>
    <path d="M30 95 Q27 62 40 45 Q46 31 58 28 Q71 27 79 38 Q88 48 85 56 Q82 62 74 60 Q66 57 60 62 Q54 69 57 95 Z"/>
    <path d="M44 33 Q31 33 34 45 Q22 51 29 61 Q18 70 27 79 Q20 88 30 95"/>
    <circle cx="62" cy="41" r="2.6" class="solid"/>
    <path d="M58 37 L56 35 M61 36 L60.5 33.5"/>
    <circle cx="79" cy="51" r="1.4" class="solid"/>
    <path d="M70 55 Q74 57 78 56"/>` },

  dinosaur: { for: 'young', svg: `
    <path d="M33 51 L36 42 L41 48 L45 39 L50 46 L54 38 L58 45 Z"/>
    <path d="M4 66 Q20 61 30 53 Q44 43 59 45 L64 18 Q66 10 76 10 Q87 10 87 18 Q87 25 78 25 L72 25 L70 50 Q77 62 70 73 L70 89 L62 89 L62 77 L38 77 L38 89 L30 89 L30 75 Q18 73 4 66 Z"/>
    <circle cx="78" cy="16" r="2" class="solid"/>
    <path d="M80 21 Q83 22.5 86 20.5"/>
    <path d="M62 60 Q57 65 50 63"/>
    <circle cx="45" cy="57" r="3"/>
    <circle cx="54" cy="53" r="2.2"/>` },

  rainbow: { for: 'young', svg: `
    <path d="M10 72 A40 40 0 0 1 90 72"/>
    <path d="M20 72 A30 30 0 0 1 80 72"/>
    <path d="M30 72 A20 20 0 0 1 70 72"/>
    <path d="M2 86 Q-1 74 10 72 Q12 62 22 66 Q32 63 33 73 Q41 78 33 86 Z"/>
    <path d="M98 86 Q101 74 90 72 Q88 62 78 66 Q68 63 67 73 Q59 78 67 86 Z"/>` },

  star: { for: 'young', svg: `
    <path d="M50 6 L61.8 33.8 L91.8 36.4 L69 56.2 L75.9 85.6 L50 70 L24.1 85.6 L31 56.2 L8.2 36.4 L38.2 33.8 Z"/>
    <circle cx="43" cy="47" r="2.2" class="solid"/>
    <circle cx="57" cy="47" r="2.2" class="solid"/>
    <path d="M43 55 Q50 61 57 55"/>` },

  // ---------- Pictures for everyone ----------
  cat: { for: 'all', svg: `
    <path d="M68 86 Q94 88 90 62 Q88 54 81 58 Q86 72 70 78 Z"/>
    <path d="M34 90 Q28 70 36 56 L64 56 Q72 70 66 90 Z"/>
    <path class="d" d="M36 66 L42 66 M35 74 L41 74 M64 66 L58 66 M65 74 L59 74 M84 64 L89 63 M80 74 L84 77"/>
    <path d="M40 90 Q40 84 44 84 Q48 84 48 90 M52 90 Q52 84 56 84 Q60 84 60 90"/>
    <path d="M26 46 Q24 30 30 16 L42 28 Q50 26 58 28 L70 16 Q76 30 74 46 Q70 60 50 60 Q30 60 26 46 Z"/>
    <path class="d" d="M32 22 L38 28 M68 22 L62 28 M46 30 L46 35 M50 29 L50 35 M54 30 L54 35"/>
    <ellipse cx="41" cy="41" rx="3" ry="4" class="solid"/>
    <ellipse cx="59" cy="41" rx="3" ry="4" class="solid"/>
    <path d="M47 47 L53 47 L50 51 Z" class="solid"/>
    <path d="M50 51 Q47 55 44 53 M50 51 Q53 55 56 53"/>
    <path class="d" d="M40 48 L28 46 M40 51 L28 53 M60 48 L72 46 M60 51 L72 53"/>` },

  puppy: { for: 'all', svg: `
    <path d="M30 26 Q50 10 70 26 Q80 46 72 64 Q64 82 50 82 Q36 82 28 64 Q20 46 30 26 Z"/>
    <ellipse class="d" cx="60" cy="43" rx="8" ry="7"/>
    <path d="M30 22 Q14 20 12 44 Q12 60 24 58 Q30 40 34 30 Z"/>
    <path d="M70 22 Q86 20 88 44 Q88 60 76 58 Q70 40 66 30 Z"/>
    <ellipse cx="50" cy="64" rx="14" ry="11"/>
    <path d="M47 69 Q47 77 50 77 Q53 77 53 69 Z"/>
    <path d="M50 61.5 L50 67 M50 67 Q45 71 41 68 M50 67 Q55 71 59 68"/>
    <ellipse cx="50" cy="58" rx="5" ry="3.5" class="solid"/>
    <circle cx="41" cy="44" r="3" class="solid"/>
    <circle cx="60" cy="44" r="3" class="solid"/>
    <path class="d" d="M37 37 Q41 35 45 37 M56 36 Q60 34 64 36"/>
    <path d="M32 82 Q50 90 68 82 L68 88 Q50 96 32 88 Z"/>
    <circle cx="50" cy="93" r="3.5"/>` },

  fish: { for: 'all', svg: `
    <path d="M42 31 Q50 12 68 27 Z"/>
    <path d="M46 72 Q54 86 64 74 Z"/>
    <path d="M22 50 L6 34 Q10 50 6 66 Z"/>
    <path class="d" d="M10 40 L18 47 M10 60 L18 53"/>
    <path d="M20 50 Q40 22 66 26 Q90 32 94 50 Q90 68 66 74 Q40 78 20 50 Z"/>
    <path class="d" d="M42 29 Q36 50 42 74 M56 26 Q50 50 56 75"/>
    <path d="M72 38 Q68 50 72 62"/>
    <circle cx="81" cy="44" r="5"/>
    <circle cx="82" cy="44" r="2" class="solid"/>
    <path d="M93 53 Q90 55 88 53"/>
    <circle class="d" cx="90" cy="18" r="3"/>
    <circle class="d" cx="82" cy="9" r="2"/>
    <circle class="d" cx="94" cy="6" r="1.5"/>` },

  turtle: { for: 'all', svg: `
    <path d="M16 63 L6 66 L16 69 Z"/>
    <path d="M20 64 L18 80 Q24 84 30 80 L32 64 Z"/>
    <path d="M66 64 L68 80 Q74 84 80 80 L78 64 Z"/>
    <path class="d" d="M20 80 L21 77 M24 81 L24 78 M28 80 L27 77 M70 80 L71 77 M74 81 L74 78 M78 80 L77 77"/>
    <path d="M78 54 Q86 36 96 44 Q99 56 92 62 Q86 64 80 62 Z"/>
    <circle cx="90" cy="49" r="2" class="solid"/>
    <path d="M89 56 Q93 58 96 55"/>
    <path d="M12 66 Q14 30 50 28 Q86 30 88 66 Z"/>
    <path d="M42 42 L58 42 L64 53 L58 64 L42 64 L36 53 Z"/>
    <path class="d" d="M42 42 L36 31 M58 42 L64 31 M36 53 L13 53 M64 53 L87 53 M42 64 L38 66 M58 64 L62 66"/>
    <path d="M10 66 Q50 76 90 66"/>` },

  butterfly: { for: 'all', svg: `
    <path d="M48 44 Q20 8 10 28 Q6 46 46 50 Z"/>
    <path d="M52 44 Q80 8 90 28 Q94 46 54 50 Z"/>
    <path d="M47 52 Q16 56 20 78 Q30 92 48 62 Z"/>
    <path d="M53 52 Q84 56 80 78 Q70 92 52 62 Z"/>
    <circle cx="26" cy="30" r="7"/>
    <circle cx="74" cy="30" r="7"/>
    <circle cx="29" cy="70" r="5"/>
    <circle cx="71" cy="70" r="5"/>
    <path class="d" d="M18 42 Q30 40 40 46 M82 42 Q70 40 60 46"/>
    <path d="M48 26 Q42 14 38 11 M52 26 Q58 14 62 11"/>
    <circle cx="38" cy="11" r="2" class="solid"/>
    <circle cx="62" cy="11" r="2" class="solid"/>
    <ellipse cx="50" cy="54" rx="4.5" ry="22"/>
    <circle cx="50" cy="30" r="5.5"/>
    <path class="d" d="M46 44 L54 44 M46 52 L54 52 M46 60 L54 60"/>` },

  car: { for: 'all', svg: `
    <path class="d" d="M2 79 L98 79"/>
    <path d="M6 68 L6 54 Q8 47 20 45 L30 45 L40 31 Q42 29 46 29 L68 29 Q72 29 74 32 L83 45 Q93 46 95 54 L95 68 Z"/>
    <path d="M42 45 L47 34 L58 34 L58 45 Z"/>
    <path d="M62 45 L62 34 L70 34 L77 45 Z"/>
    <path class="d" d="M60 45 L60 66 M64 50 L69 50 M6 58 L95 58"/>
    <circle cx="91" cy="51" r="2.5"/>
    <path d="M6 56 L10 56 L10 61 L6 61 Z"/>
    <circle cx="26" cy="68" r="10"/>
    <circle class="d" cx="26" cy="68" r="4"/>
    <circle cx="76" cy="68" r="10"/>
    <circle class="d" cx="76" cy="68" r="4"/>` },

  icecream: { for: 'all', svg: `
    <path d="M34 50 L50 94 L66 50 Z"/>
    <path class="d" d="M35.6 54.4 L58 72 M42 72 L51.6 89.6 M64.4 54.4 L42 72 M58 72 L48.4 89.6"/>
    <circle cx="50" cy="28" r="14"/>
    <path class="d" d="M43 21 L45 23.5 M54 19 L56.5 17.5 M49 31 L51 33.5 M42 30 L41 33 M58 27 L60.5 29"/>
    <path d="M50 14 Q51 6 57 3"/>
    <circle cx="50" cy="12" r="5"/>
    <path d="M30 52 Q26 40 38 38 Q50 32 62 38 Q74 40 70 52 Q66 47 61 52 Q56 60 52 52 Q46 48 41 53 Q36 47 30 52 Z"/>` },

  balloon: { for: 'all', svg: `
    <path d="M74 87 Q72 81 78 81 Q80 76 86 79 Q92 78 92 84 Q95 87 90 88 L76 88 Q72 88 74 87 Z"/>
    <path d="M40 66 L42 78 M60 66 L58 78"/>
    <path d="M40 78 L60 78 L58 93 L42 93 Z"/>
    <path class="d" d="M41 84 L59 84 M46 78 L46 93 M54 78 L54 93"/>
    <path d="M50 5 Q80 5 82 33 Q82 51 62 66 L38 66 Q18 51 18 33 Q20 5 50 5 Z"/>
    <path class="d" d="M50 5 Q40 36 44 66 M50 5 Q60 36 56 66 M50 5 Q26 28 30 57 M50 5 Q74 28 70 57 M19 34 Q50 44 81 34"/>` },

  whale: { for: 'all', svg: `
    <path d="M2 86 Q10 80 18 86 Q26 92 34 86 Q42 80 50 86 Q58 92 66 86 Q74 80 82 86 Q90 92 98 86"/>
    <path d="M40 30 Q40 22 40 17 M40 19 Q34 11 27 13 M40 19 Q46 11 53 13"/>
    <circle class="d" cx="29" cy="20" r="1.5"/>
    <circle class="d" cx="52" cy="20" r="1.5"/>
    <path d="M10 58 Q10 30 44 30 Q70 30 80 50 L86 44 Q84 36 92 32 Q90 42 96 46 Q88 48 86 56 Q80 72 50 72 Q12 74 10 58 Z"/>
    <path class="d" d="M14 62 Q40 72 72 64 M26 66 L27 70 M36 68 L36 72 M46 69 L46 73 M56 68 L56 72"/>
    <path d="M44 62 Q54 62 62 74 Q50 78 44 68 Z"/>
    <circle cx="28" cy="50" r="2.4" class="solid"/>
    <path d="M14 57 Q22 61 30 57"/>` },

  // ---------- More detailed pictures for Grades 2 and 3 ----------
  lion: { for: 'older', svg: `
    <path d="M87 52 A10.5 10.5 0 0 1 82.04 70.5 A10.5 10.5 0 0 1 68.5 84.04 A10.5 10.5 0 0 1 50 89 A10.5 10.5 0 0 1 31.5 84.04 A10.5 10.5 0 0 1 17.96 70.5 A10.5 10.5 0 0 1 13 52 A10.5 10.5 0 0 1 17.96 33.5 A10.5 10.5 0 0 1 31.5 19.96 A10.5 10.5 0 0 1 50 15 A10.5 10.5 0 0 1 68.5 19.96 A10.5 10.5 0 0 1 82.04 33.5 A10.5 10.5 0 0 1 87 52 Z"/>
    <path class="d" d="M78.98 59.77 L84.78 61.32 M71.21 73.21 L75.45 77.45 M57.77 80.98 L59.32 86.78 M42.23 80.98 L40.68 86.78 M28.79 73.21 L24.55 77.45 M21.02 59.77 L15.22 61.32 M21.02 44.23 L15.22 42.68 M42.23 23.02 L40.68 17.22 M57.77 23.02 L59.32 17.22 M78.98 44.23 L84.78 42.68"/>
    <circle cx="32" cy="33" r="7"/>
    <circle cx="68" cy="33" r="7"/>
    <circle class="d" cx="32" cy="33" r="3.5"/>
    <circle class="d" cx="68" cy="33" r="3.5"/>
    <ellipse cx="50" cy="55" rx="24" ry="25"/>
    <circle cx="44" cy="66" r="6.5"/>
    <circle cx="56" cy="66" r="6.5"/>
    <circle cx="41" cy="48" r="3" class="solid"/>
    <circle cx="59" cy="48" r="3" class="solid"/>
    <path d="M44.5 56 L55.5 56 L50 62 Z" class="solid"/>
    <path d="M46 75 Q50 78 54 75"/>
    <circle cx="42" cy="66" r="0.9" class="solid"/>
    <circle cx="45" cy="68.5" r="0.9" class="solid"/>
    <circle cx="58" cy="66" r="0.9" class="solid"/>
    <circle cx="55" cy="68.5" r="0.9" class="solid"/>` },

  elephant: { for: 'older', svg: `
    <path d="M34 30 Q8 22 8 48 Q8 72 32 66 Z"/>
    <path d="M66 30 Q92 22 92 48 Q92 72 68 66 Z"/>
    <path class="d" d="M30 36 Q15 34 15 48 Q15 62 30 60 M70 36 Q85 34 85 48 Q85 62 70 60"/>
    <path d="M30 32 Q50 10 70 32 Q76 50 56 62 L56 84 Q56 89 57 89 Q60 89 60 87 L66 87 Q66 94 58 95 Q46 96 46 84 L46 62 Q24 50 30 32 Z"/>
    <path d="M46 60 Q40 68 37 65 Q40 61 46 57 Z"/>
    <path d="M56 60 Q62 68 65 65 Q62 61 56 57 Z"/>
    <path class="d" d="M46 70 Q51 72 56 70 M46 76 Q51 78 56 76 M46 82 Q51 84 56 82 M40 24 Q50 20 60 24"/>
    <circle cx="40" cy="42" r="2.6" class="solid"/>
    <circle cx="60" cy="42" r="2.6" class="solid"/>` },

  owl: { for: 'older', svg: `
    <path d="M6 90 L94 90 L94 96 L6 96 Z"/>
    <path class="d" d="M14 93 L26 93 M70 93 L84 93"/>
    <path d="M24 30 L30 14 L40 24 Q50 20 60 24 L70 14 L76 30 Q82 50 76 72 Q68 90 50 90 Q32 90 24 72 Q18 50 24 30 Z"/>
    <path d="M24 50 Q14 66 26 82 Q30 66 28 52"/>
    <path d="M76 50 Q86 66 74 82 Q70 66 72 52"/>
    <ellipse cx="50" cy="72" rx="16" ry="15"/>
    <path class="d" d="M39 66 Q42 70 45 66 M47 66 Q50 70 53 66 M55 66 Q58 70 61 66 M43 74 Q46 78 49 74 M51 74 Q54 78 57 74 M39 81 Q42 85 45 81 M47 81 Q50 85 53 81 M55 81 Q58 85 61 81"/>
    <circle cx="39" cy="40" r="10"/>
    <circle cx="61" cy="40" r="10"/>
    <circle cx="39" cy="40" r="4.5" class="solid"/>
    <circle cx="61" cy="40" r="4.5" class="solid"/>
    <path d="M47 50 L53 50 L50 57 Z"/>
    <path class="d" d="M42 90 L41 86 M46 90 L46 86 M54 90 L54 86 M58 90 L59 86"/>` },

  aeroplane: { for: 'older', svg: `
    <path d="M70 26 Q68 18 76 18 Q80 12 86 17 Q93 16 92 24 Q94 28 88 28 L72 28 Q68 28 70 26 Z"/>
    <path d="M10 86 Q8 80 14 80 Q17 75 22 79 Q28 78 27 84 Q29 87 24 87 L12 87 Q8 87 10 86 Z"/>
    <path d="M48 44 L40 30 L49 30 L61 44 Z"/>
    <path d="M14 44 L8 24 L19 24 L30 44 Z"/>
    <path d="M10 52 Q10 44 20 44 L76 44 Q92 44 96 52 Q92 60 76 60 L20 60 Q10 60 10 52 Z"/>
    <path class="d" d="M18 56 L86 56"/>
    <path d="M82 46 Q90 47 92 50 L84 50 Z"/>
    <circle class="d" cx="36" cy="50" r="2.4"/>
    <circle class="d" cx="44" cy="50" r="2.4"/>
    <circle class="d" cx="52" cy="50" r="2.4"/>
    <circle class="d" cx="60" cy="50" r="2.4"/>
    <circle class="d" cx="68" cy="50" r="2.4"/>
    <path d="M44 55 L30 80 L42 80 L62 55 Z"/>
    <path class="d" d="M38 66 L52 66"/>` },

  spaceship: { for: 'older', svg: `
    <g transform="rotate(-20 22 24)">
      <ellipse cx="22" cy="24" rx="20" ry="5"/>
      <circle cx="22" cy="24" r="12"/>
      <path d="M2 24 A20 5 0 0 0 42 24"/>
      <path class="d" d="M13 17 Q22 20 31 17"/>
    </g>
    <path d="M84 8 L86 12 L90 14 L86 16 L84 20 L82 16 L78 14 L82 12 Z"/>
    <path d="M12 70 L13.5 73 L17 74.5 L13.5 76 L12 79 L10.5 76 L7 74.5 L10.5 73 Z"/>
    <path d="M88 82 L89.5 85 L93 86.5 L89.5 88 L88 91 L86.5 88 L83 86.5 L86.5 85 Z"/>
    <circle class="d" cx="70" cy="12" r="1.2"/>
    <circle class="d" cx="40" cy="88" r="1.2"/>
    <circle class="d" cx="94" cy="50" r="1.2"/>
    <g transform="translate(60 56) rotate(35) scale(0.78) translate(-50 -50)">
      <path d="M40 72 Q42 86 50 95 Q58 86 60 72 Z"/>
      <path class="d" d="M45 72 Q47 81 50 86 Q53 81 55 72"/>
      <path d="M35 52 L18 76 L36 71 Z"/>
      <path d="M65 52 L82 76 L64 71 Z"/>
      <path d="M50 5 C67 20 71 44 66 72 L34 72 C29 44 33 20 50 5 Z"/>
      <path d="M39 22 Q50 27 61 22"/>
      <circle cx="50" cy="38" r="8"/>
      <circle class="d" cx="50" cy="38" r="4.5"/>
      <path class="d" d="M34 60 Q50 64 66 60"/>
      <circle class="d" cx="50" cy="52" r="3"/>
    </g>` },

  sailboat: { for: 'older', svg: `
    <circle cx="16" cy="18" r="8"/>
    <path class="d" d="M16 4 L16 7 M16 29 L16 32 M2 18 L5 18 M27 18 L30 18 M6 8 L8 10 M24 26 L26 28 M26 8 L24 10 M6 28 L8 26"/>
    <path d="M50 66 L50 10"/>
    <path d="M50 10 L59 13 L50 16 Z"/>
    <path d="M53 14 L53 62 L84 62 Z"/>
    <path d="M47 20 L47 62 L22 62 Z"/>
    <path class="d" d="M53 38 L68 38 M47 42 L35 42"/>
    <path d="M12 66 L88 66 L77 81 L23 81 Z"/>
    <path class="d" d="M18 72 L82 72"/>
    <path d="M2 88 Q10 82 18 88 Q26 94 34 88 Q42 82 50 88 Q58 94 66 88 Q74 82 82 88 Q90 94 98 88"/>` },

  robot: { for: 'older', svg: `
    <path d="M50 14 L50 7"/>
    <circle cx="50" cy="5" r="3"/>
    <rect x="24" y="21" width="6" height="12" rx="2"/>
    <rect x="70" y="21" width="6" height="12" rx="2"/>
    <rect x="30" y="14" width="40" height="26" rx="6"/>
    <circle cx="41" cy="25" r="5"/>
    <circle cx="59" cy="25" r="5"/>
    <circle cx="41" cy="25" r="2" class="solid"/>
    <circle cx="59" cy="25" r="2" class="solid"/>
    <rect x="40" y="32" width="20" height="4.5" rx="1"/>
    <path class="d" d="M45 32 L45 36.5 M50 32 L50 36.5 M55 32 L55 36.5"/>
    <rect x="45" y="40" width="10" height="5"/>
    <path d="M28 50 Q16 54 14 66 L20 68 Q22 60 28 58 Z"/>
    <path d="M72 50 Q84 54 86 66 L80 68 Q78 60 72 58 Z"/>
    <circle cx="17" cy="71" r="4.5"/>
    <circle cx="83" cy="71" r="4.5"/>
    <rect x="34" y="78" width="10" height="12"/>
    <rect x="56" y="78" width="10" height="12"/>
    <rect x="30" y="89" width="17" height="7" rx="3"/>
    <rect x="53" y="89" width="17" height="7" rx="3"/>
    <rect x="28" y="45" width="44" height="34" rx="5"/>
    <rect x="37" y="51" width="26" height="14" rx="3"/>
    <path class="d" d="M41 58 L45 58 L47 54 L50 62 L52 58 L59 58"/>
    <circle cx="43" cy="72" r="3"/>
    <circle cx="57" cy="72" r="3"/>
    <path class="d" d="M48 72 L52 72"/>` },

  castle: { for: 'older', svg: `
    <path d="M10 92 L10 34 L28 34 L28 92 Z"/>
    <path d="M72 92 L72 34 L90 34 L90 92 Z"/>
    <path d="M7 34 L19 11 L31 34 Z"/>
    <path d="M69 34 L81 11 L93 34 Z"/>
    <path d="M19 11 L19 3 L27 6 L19 9"/>
    <path d="M81 11 L81 3 L89 6 L81 9"/>
    <path d="M28 92 L28 40 L34 40 L34 46 L40 46 L40 40 L46 40 L46 46 L54 46 L54 40 L60 40 L60 46 L66 46 L66 40 L72 40 L72 92 Z"/>
    <path d="M16 52 L16 46 Q19 41 22 46 L22 52 Z"/>
    <path d="M78 52 L78 46 Q81 41 84 46 L84 52 Z"/>
    <circle cx="50" cy="57" r="4.5"/>
    <path d="M41 92 L41 74 Q50 62 59 74 L59 92 Z"/>
    <path class="d" d="M50 67 L50 92 M45 70 L45 92 M55 70 L55 92"/>
    <path class="d" d="M12 66 L20 66 M18 76 L26 76 M12 84 L20 84 M74 66 L82 66 M80 76 L88 76 M74 84 L82 84 M31 66 L38 66 M62 66 L69 66 M33 80 L39 80 M61 80 L67 80"/>
    <path d="M4 92 L96 92"/>` },
};

// Puts every picture into the hidden <svg id="sprite"> on the page as a <symbol>,
// so it can be drawn anywhere with <use href="#pic-lion">.
function loadPictures() {
  const symbols = Object.entries(PICTURE_ART).map(([name, art]) =>
    `<symbol id="pic-${name}" viewBox="0 0 100 100">${art.svg}</symbol>`).join('');
  document.querySelector('#sprite defs').insertAdjacentHTML('beforeend', symbols);
}
loadPictures();

// The pictures that suit a grade: simple ones for Pre-K to Grade 1, detailed ones for Grades 2 and 3.
function picturesForGrade(gradeId) {
  const young = GRADES[gradeId].big;
  return Object.keys(PICTURE_ART).filter(name => {
    const who = PICTURE_ART[name].for;
    return who === 'all' || (young ? who === 'young' : who === 'older');
  });
}

// Picks "count" different pictures for a grade. Pictures in "avoid" (the last
// worksheet's) are only used if there aren't enough others, so each worksheet feels new.
function pickPictures(gradeId, count, avoid = []) {
  if (!hasPictures(gradeId)) return [];
  const all = picturesForGrade(gradeId);
  const fresh = shuffle(all.filter(name => !avoid.includes(name)));
  const used = shuffle(all.filter(name => avoid.includes(name)));
  return [...fresh, ...used].slice(0, count);
}

// Grade 3 has no pictures: older children skip the coloring, so the room goes to problems.
function hasPictures(gradeId) {
  return GRADES[gradeId].pictures !== false;
}
