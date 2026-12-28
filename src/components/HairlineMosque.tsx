import type { PointerEvent } from 'react';

/**
 * Hairline mosque (professional): detailed isometric thin-line SVG —
 * ribbed dome, balconied minarets, arched faces, courtyard, palms, tasbeeh.
 * Leans with touch/mouse via --mx/--my; pure SVG + CSS, no animation loop,
 * no image download. Decorative only; motion stops for prefers-reduced-motion.
 */
export function HairlineMosque() {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = ((e.clientY - r.top) / r.height) * 2 - 1;
    e.currentTarget.style.setProperty('--mx', x.toFixed(3));
    e.currentTarget.style.setProperty('--my', y.toFixed(3));
  };
  const reset = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--mx', '0');
    e.currentTarget.style.setProperty('--my', '0');
  };
  return (
    <div className="hairline-mosque" aria-hidden="true" onPointerMove={move} onPointerLeave={reset} onPointerUp={reset}>
      <svg viewBox="0 0 360 276" role="presentation" focusable="false">
        <g className="hm-back">
          <path d="M88 150 A98 98 0 1 1 272 150" />
          <path className="hm-detail" d="M108 150 A80 80 0 1 1 252 150" />
          <path className="hm-detail" d="M64 46.7 L65.2 52 L64 57.3 L62.8 52 Z" />
          <path className="hm-detail" d="M298 38.7 L299.2 44 L298 49.3 L296.8 44 Z" />
          <path className="hm-detail" d="M322 92.2 L322.9 96 L322 99.8 L321.1 96 Z" />
          <path className="hm-detail" d="M40 100.2 L40.9 104 L40 107.8 L39.1 104 Z" />
          <path className="hm-detail" d="M112 26.4 L112.8 30 L112 33.6 L111.2 30 Z" />
          <path className="hm-detail" d="M252 22.4 L252.8 26 L252 29.6 L251.2 26 Z" />
          <path className="hm-detail" d="M86.9 72 A1.1 1.1 0 1 0 89.1 72 A1.1 1.1 0 1 0 86.9 72 Z" />
          <path className="hm-detail" d="M274.9 70 A1.1 1.1 0 1 0 277.1 70 A1.1 1.1 0 1 0 274.9 70 Z" />
          <path className="hm-detail" d="M56.9 140 A1.1 1.1 0 1 0 59.1 140 A1.1 1.1 0 1 0 56.9 140 Z" />
          <path className="hm-detail" d="M304.9 142 A1.1 1.1 0 1 0 307.1 142 A1.1 1.1 0 1 0 304.9 142 Z" />
          <path className="hm-detail" d="M138.9 22 A1.1 1.1 0 1 0 141.1 22 A1.1 1.1 0 1 0 138.9 22 Z" />
          <path className="hm-detail" d="M222.9 20 A1.1 1.1 0 1 0 225.1 20 A1.1 1.1 0 1 0 222.9 20 Z" />
        </g>
        <g className="hm-platform">
          <path d="M24 202 L180 246 L336 202" />
          <path d="M24 202 L78 196" />
          <path d="M336 202 L282 196" />
          <path d="M24 202 L24 216 L180 246 L180 260 L336 202 L336 216" />
          <path className="hm-detail" d="M24 216 L180 260 L336 216" />
          <path className="hm-detail" d="M53.3 224.7 L53.3 217.7 L58.3 213.7 L63.3 217.7 L63.3 224.7" />
          <path className="hm-detail" d="M209.3 249.3 L209.3 242.3 L214.3 238.3 L219.3 242.3 L219.3 249.3" />
          <path className="hm-detail" d="M240 24.5 L240 29" />
          <path className="hm-detail" d="M89.2 234.8 L89.2 227.8 L94.2 223.8 L99.2 227.8 L99.2 234.8" />
          <path className="hm-detail" d="M245.2 239.2 L245.2 232.2 L250.2 228.2 L255.2 232.2 L255.2 239.2" />
          <path className="hm-detail" d="M240 24.5 L240 29" />
          <path className="hm-detail" d="M125.1 244.9 L125.1 237.9 L130.1 233.9 L135.1 237.9 L135.1 244.9" />
          <path className="hm-detail" d="M281.1 229.1 L281.1 222.1 L286.1 218.1 L291.1 222.1 L291.1 229.1" />
          <path className="hm-detail" d="M240 24.5 L240 29" />
          <path className="hm-detail" d="M156.3 253.7 L156.3 246.7 L161.3 242.7 L166.3 246.7 L166.3 253.7" />
          <path className="hm-detail" d="M312.3 220.3 L312.3 213.3 L317.3 209.3 L322.3 213.3 L322.3 220.3" />
          <path className="hm-detail" d="M240 24.5 L240 29" />
          <path className="hm-detail" d="M238 214 L286 200 L312 208 L264 222 Z" />
          <path className="hm-detail" d="M189 236 L183.7 236.6 L186.4 238.7 L181.5 237.6 L180 239.8 L178.5 237.6 L173.6 238.7 L176.3 236.6 L171 236 L176.3 235.4 L173.6 233.3 L178.5 234.4 L180 232.2 L181.5 234.4 L186.4 233.3 L183.7 235.4 Z" />
        </g>
        <g className="hm-mid">
          <path d="M78 138 L180 166 L180 224 L78 196 Z" />
          <path d="M180 166 L282 138 L282 196 L180 224 Z" />
          <path d="M78 138 L180 166 L282 138" />
          <path className="hm-detail" d="M86 143 L180 168 L274 143" />
          <path className="hm-detail" d="M78 143 L180 171 L282 143" />
          <path className="hm-detail" d="M78 196 L180 224 L282 196" />
          <path d="M89.7 199.2 L89.7 174.4 Q89.7 165.6 98.4 161.6 Q107.1 165.6 107.1 204 L107.1 204" />
          <path className="hm-detail" d="M91.6 199.7 L91.6 174.9 Q91.6 170.6 98.4 166.6 Q105.2 170.6 105.2 203.5" />
          <path className="hm-detail" d="M98.4 201.6 L98.4 166.6" />
          <path d="M191.7 220.8 L191.7 196 Q191.7 182.4 200.4 178.4 Q209.1 182.4 209.1 216 L209.1 216" />
          <path className="hm-detail" d="M193.6 220.3 L193.6 195.5 Q193.6 187.4 200.4 183.4 Q207.2 187.4 207.2 216.5" />
          <path className="hm-detail" d="M200.4 218.4 L200.4 183.4" />
          <path d="M120.3 207.6 L120.3 179.1 Q120.3 168 129 164 Q137.7 168 137.7 212.4 L137.7 212.4" />
          <path className="hm-detail" d="M122.2 208.1 L122.2 179.6 Q122.2 173 129 169 Q135.8 173 135.8 211.9" />
          <path className="hm-detail" d="M129 210 L129 169" />
          <path d="M222.3 212.4 L222.3 183.9 Q222.3 168 231 164 Q239.7 168 239.7 207.6 L239.7 207.6" />
          <path className="hm-detail" d="M224.2 211.9 L224.2 183.4 Q224.2 173 231 169 Q237.8 173 237.8 208.1" />
          <path className="hm-detail" d="M231 210 L231 169" />
          <path d="M150.9 216 L150.9 191.2 Q150.9 182.4 159.6 178.4 Q168.3 182.4 168.3 220.8 L168.3 220.8" />
          <path className="hm-detail" d="M152.8 216.5 L152.8 191.7 Q152.8 187.4 159.6 183.4 Q166.4 187.4 166.4 220.3" />
          <path className="hm-detail" d="M159.6 218.4 L159.6 183.4" />
          <path d="M252.9 204 L252.9 179.2 Q252.9 165.6 261.6 161.6 Q270.3 165.6 270.3 199.2 L270.3 199.2" />
          <path className="hm-detail" d="M254.8 203.5 L254.8 178.7 Q254.8 170.6 261.6 166.6 Q268.4 170.6 268.4 199.7" />
          <path className="hm-detail" d="M261.6 201.6 L261.6 166.6" />
          <path className="hm-detail" d="M176 165 L176 223" />
          <path className="hm-detail" d="M184 165 L184 223" />
          <path d="M90 142 A18 5 0 0 0 126 142" />
          <path className="hm-detail" d="M90 142 L90 136" />
          <path className="hm-detail" d="M126 142 L126 136" />
          <path className="hm-detail" d="M90 136 A18 5 0 0 0 126 136" />
          <path d="M90 136 C91 118 100 111 108 108 C116 111 125 118 126 136" />
          <path className="hm-detail" d="M96.8 135 Q101.2 118 108 108" />
          <path className="hm-detail" d="M102.2 135 Q104.5 118 108 108" />
          <path className="hm-detail" d="M108 135 Q108 118 108 108" />
          <path className="hm-detail" d="M113.8 135 Q111.5 118 108 108" />
          <path className="hm-detail" d="M119.2 135 Q114.8 118 108 108" />
          <path className="hm-detail" d="M108 108 L108 102" />
          <path className="hm-detail" d="M106.2 100 A1.8 1.8 0 1 0 109.8 100 A1.8 1.8 0 1 0 106.2 100 Z" />
          <path d="M234 142 A18 5 0 0 0 270 142" />
          <path className="hm-detail" d="M234 142 L234 136" />
          <path className="hm-detail" d="M270 142 L270 136" />
          <path className="hm-detail" d="M234 136 A18 5 0 0 0 270 136" />
          <path d="M234 136 C235 118 244 111 252 108 C260 111 269 118 270 136" />
          <path className="hm-detail" d="M240.8 135 Q245.2 118 252 108" />
          <path className="hm-detail" d="M246.2 135 Q248.5 118 252 108" />
          <path className="hm-detail" d="M252 135 Q252 118 252 108" />
          <path className="hm-detail" d="M257.8 135 Q255.5 118 252 108" />
          <path className="hm-detail" d="M263.2 135 Q258.8 118 252 108" />
          <path className="hm-detail" d="M252 108 L252 102" />
          <path className="hm-detail" d="M250.2 100 A1.8 1.8 0 1 0 253.8 100 A1.8 1.8 0 1 0 250.2 100 Z" />
          <path d="M120 140 L120 127" />
          <path d="M240 140 L240 127" />
          <path d="M120 140 A60 15 0 0 0 240 140" />
          <path className="hm-detail" d="M120 127 A60 15 0 0 0 240 127" />
          <path className="hm-detail" d="M126.6 147.3 L126.6 139.3 L130 135.8 L133.4 139.3 L133.4 147.3" />
          <path className="hm-detail" d="M139.1 150.7 L139.1 142.7 L142.5 139.2 L145.9 142.7 L145.9 150.7" />
          <path className="hm-detail" d="M151.6 152.6 L151.6 144.6 L155 141.1 L158.4 144.6 L158.4 152.6" />
          <path className="hm-detail" d="M164.1 153.7 L164.1 145.7 L167.5 142.2 L170.9 145.7 L170.9 153.7" />
          <path className="hm-detail" d="M176.6 154 L176.6 146 L180 142.5 L183.4 146 L183.4 154" />
          <path className="hm-detail" d="M189.1 153.7 L189.1 145.7 L192.5 142.2 L195.9 145.7 L195.9 153.7" />
          <path className="hm-detail" d="M201.6 152.6 L201.6 144.6 L205 141.1 L208.4 144.6 L208.4 152.6" />
          <path className="hm-detail" d="M214.1 150.7 L214.1 142.7 L217.5 139.2 L220.9 142.7 L220.9 150.7" />
          <path className="hm-detail" d="M226.6 147.3 L226.6 139.3 L230 135.8 L233.4 139.3 L233.4 147.3" />
          <path d="M120 127 C122 88 150 70 180 54 C210 70 238 88 240 127" />
          <path className="hm-detail" d="M129 129.7 Q133.1 82 180 54" />
          <path className="hm-detail" d="M141.6 131.4 Q144.7 82 180 54" />
          <path className="hm-detail" d="M154.2 132.3 Q156.3 82 180 54" />
          <path className="hm-detail" d="M167.4 132.8 Q168.4 82 180 54" />
          <path className="hm-detail" d="M180 133 Q180 82 180 54" />
          <path className="hm-detail" d="M192.6 132.8 Q191.6 82 180 54" />
          <path className="hm-detail" d="M205.8 132.3 Q203.7 82 180 54" />
          <path className="hm-detail" d="M218.4 131.4 Q215.3 82 180 54" />
          <path className="hm-detail" d="M231 129.7 Q226.9 82 180 54" />
          <path d="M180 54 L180 44" />
          <path d="M177 41 A3 3 0 1 0 183 41 A3 3 0 1 0 177 41 Z" />
          <path d="M186 24 A8 8 0 1 0 184 38 A6.4 6.4 0 1 1 186 24 Z" />
          <path d="M43 204 L45.5 92" />
          <path d="M61 204 L58.5 92" />
          <path d="M41 204 L63 204" />
          <path className="hm-detail" d="M41 196 L63 196" />
          <path className="hm-detail" d="M49 196 L49 183 L52 179 L55 183 L55 196" />
          <path className="hm-detail" d="M49 148 L49 135 L52 131 L55 135 L55 148" />
          <path d="M39 158 A13 3.8 0 1 0 65 158 A13 3.8 0 1 0 39 158 Z" />
          <path className="hm-detail" d="M39 158 L41 164" />
          <path className="hm-detail" d="M65 158 L63 164" />
          <path className="hm-detail" d="M41 164 A11 3.4 0 0 0 63 164" />
          <path className="hm-detail" d="M44 157 L44 151" />
          <path className="hm-detail" d="M48 157 L48 151" />
          <path className="hm-detail" d="M52 157 L52 151" />
          <path className="hm-detail" d="M56 157 L56 151" />
          <path className="hm-detail" d="M60 157 L60 151" />
          <path className="hm-detail" d="M43 151 A9 2.8 0 0 1 61 151" />
          <path d="M39 116 A13 3.8 0 1 0 65 116 A13 3.8 0 1 0 39 116 Z" />
          <path className="hm-detail" d="M39 116 L41 122" />
          <path className="hm-detail" d="M65 116 L63 122" />
          <path className="hm-detail" d="M41 122 A11 3.4 0 0 0 63 122" />
          <path className="hm-detail" d="M44 115 L44 109" />
          <path className="hm-detail" d="M48 115 L48 109" />
          <path className="hm-detail" d="M52 115 L52 109" />
          <path className="hm-detail" d="M56 115 L56 109" />
          <path className="hm-detail" d="M60 115 L60 109" />
          <path className="hm-detail" d="M43 109 A9 2.8 0 0 1 61 109" />
          <path d="M45.5 92 L45.5 74" />
          <path d="M58.5 92 L58.5 74" />
          <path d="M42 74 A10 3.2 0 1 0 62 74 A10 3.2 0 1 0 42 74 Z" />
          <path className="hm-detail" d="M46.2 90 L46.2 79 L48.4 75.5 L50.6 79 L50.6 90" />
          <path className="hm-detail" d="M53.4 90 L53.4 79 L55.6 75.5 L57.8 79 L57.8 90" />
          <path d="M42 74 L52 36 L62 74" />
          <path className="hm-detail" d="M47 74 Q49.5 54 52 36" />
          <path className="hm-detail" d="M52 74 Q52 54 52 36" />
          <path className="hm-detail" d="M57 74 Q54.5 54 52 36" />
          <path className="hm-detail" d="M52 36 L52 29" />
          <path className="hm-detail" d="M56.5 20 A5.5 5.5 0 1 0 55 29 A4.4 4.4 0 1 1 56.5 20 Z" />
          <path d="M299 204 L301.5 92" />
          <path d="M317 204 L314.5 92" />
          <path d="M297 204 L319 204" />
          <path className="hm-detail" d="M297 196 L319 196" />
          <path className="hm-detail" d="M305 196 L305 183 L308 179 L311 183 L311 196" />
          <path className="hm-detail" d="M305 148 L305 135 L308 131 L311 135 L311 148" />
          <path d="M295 158 A13 3.8 0 1 0 321 158 A13 3.8 0 1 0 295 158 Z" />
          <path className="hm-detail" d="M295 158 L297 164" />
          <path className="hm-detail" d="M321 158 L319 164" />
          <path className="hm-detail" d="M297 164 A11 3.4 0 0 0 319 164" />
          <path className="hm-detail" d="M300 157 L300 151" />
          <path className="hm-detail" d="M304 157 L304 151" />
          <path className="hm-detail" d="M308 157 L308 151" />
          <path className="hm-detail" d="M312 157 L312 151" />
          <path className="hm-detail" d="M316 157 L316 151" />
          <path className="hm-detail" d="M299 151 A9 2.8 0 0 1 317 151" />
          <path d="M295 116 A13 3.8 0 1 0 321 116 A13 3.8 0 1 0 295 116 Z" />
          <path className="hm-detail" d="M295 116 L297 122" />
          <path className="hm-detail" d="M321 116 L319 122" />
          <path className="hm-detail" d="M297 122 A11 3.4 0 0 0 319 122" />
          <path className="hm-detail" d="M300 115 L300 109" />
          <path className="hm-detail" d="M304 115 L304 109" />
          <path className="hm-detail" d="M308 115 L308 109" />
          <path className="hm-detail" d="M312 115 L312 109" />
          <path className="hm-detail" d="M316 115 L316 109" />
          <path className="hm-detail" d="M299 109 A9 2.8 0 0 1 317 109" />
          <path d="M301.5 92 L301.5 74" />
          <path d="M314.5 92 L314.5 74" />
          <path d="M298 74 A10 3.2 0 1 0 318 74 A10 3.2 0 1 0 298 74 Z" />
          <path className="hm-detail" d="M302.2 90 L302.2 79 L304.4 75.5 L306.6 79 L306.6 90" />
          <path className="hm-detail" d="M309.4 90 L309.4 79 L311.6 75.5 L313.8 79 L313.8 90" />
          <path d="M298 74 L308 36 L318 74" />
          <path className="hm-detail" d="M303 74 Q305.5 54 308 36" />
          <path className="hm-detail" d="M308 74 Q308 54 308 36" />
          <path className="hm-detail" d="M313 74 Q310.5 54 308 36" />
          <path className="hm-detail" d="M308 36 L308 29" />
          <path className="hm-detail" d="M312.5 20 A5.5 5.5 0 1 0 311 29 A4.4 4.4 0 1 1 312.5 20 Z" />
        </g>
        <g className="hm-front">
          <path d="M325.2 223.5 A3.3 3.3 0 1 0 331.8 223.5 A3.3 3.3 0 1 0 325.2 223.5 Z" />
          <path className="hm-detail" d="M326.7 222.5 A0.8 0.8 0 1 0 328.3 222.5 A0.8 0.8 0 1 0 326.7 222.5 Z" />
          <path d="M324.7 228.5 A3.3 3.3 0 1 0 331.3 228.5 A3.3 3.3 0 1 0 324.7 228.5 Z" />
          <path className="hm-detail" d="M326.2 227.5 A0.8 0.8 0 1 0 327.8 227.5 A0.8 0.8 0 1 0 326.2 227.5 Z" />
          <path d="M320.7 234 A3.3 3.3 0 1 0 327.3 234 A3.3 3.3 0 1 0 320.7 234 Z" />
          <path className="hm-detail" d="M322.2 233 A0.8 0.8 0 1 0 323.8 233 A0.8 0.8 0 1 0 322.2 233 Z" />
          <path d="M313.5 239.5 A3.3 3.3 0 1 0 320.1 239.5 A3.3 3.3 0 1 0 313.5 239.5 Z" />
          <path className="hm-detail" d="M315 238.5 A0.8 0.8 0 1 0 316.6 238.5 A0.8 0.8 0 1 0 315 238.5 Z" />
          <path d="M303.9 244.5 A3.3 3.3 0 1 0 310.5 244.5 A3.3 3.3 0 1 0 303.9 244.5 Z" />
          <path className="hm-detail" d="M305.4 243.5 A0.8 0.8 0 1 0 307 243.5 A0.8 0.8 0 1 0 305.4 243.5 Z" />
          <path d="M292.8 248.4 A3.3 3.3 0 1 0 299.4 248.4 A3.3 3.3 0 1 0 292.8 248.4 Z" />
          <path className="hm-detail" d="M294.3 247.4 A0.8 0.8 0 1 0 295.9 247.4 A0.8 0.8 0 1 0 294.3 247.4 Z" />
          <path d="M281.3 250.9 A3.3 3.3 0 1 0 287.9 250.9 A3.3 3.3 0 1 0 281.3 250.9 Z" />
          <path className="hm-detail" d="M282.8 249.9 A0.8 0.8 0 1 0 284.4 249.9 A0.8 0.8 0 1 0 282.8 249.9 Z" />
          <path d="M270.6 251.8 A3.3 3.3 0 1 0 277.2 251.8 A3.3 3.3 0 1 0 270.6 251.8 Z" />
          <path className="hm-detail" d="M272.1 250.8 A0.8 0.8 0 1 0 273.7 250.8 A0.8 0.8 0 1 0 272.1 250.8 Z" />
          <path d="M261.6 250.9 A3.3 3.3 0 1 0 268.2 250.9 A3.3 3.3 0 1 0 261.6 250.9 Z" />
          <path className="hm-detail" d="M263.1 249.9 A0.8 0.8 0 1 0 264.7 249.9 A0.8 0.8 0 1 0 263.1 249.9 Z" />
          <path d="M255.2 248.4 A3.3 3.3 0 1 0 261.8 248.4 A3.3 3.3 0 1 0 255.2 248.4 Z" />
          <path className="hm-detail" d="M256.7 247.4 A0.8 0.8 0 1 0 258.3 247.4 A0.8 0.8 0 1 0 256.7 247.4 Z" />
          <path d="M252.2 244.5 A3.3 3.3 0 1 0 258.8 244.5 A3.3 3.3 0 1 0 252.2 244.5 Z" />
          <path className="hm-detail" d="M253.7 243.5 A0.8 0.8 0 1 0 255.3 243.5 A0.8 0.8 0 1 0 253.7 243.5 Z" />
          <path d="M252.7 239.5 A3.3 3.3 0 1 0 259.3 239.5 A3.3 3.3 0 1 0 252.7 239.5 Z" />
          <path className="hm-detail" d="M254.2 238.5 A0.8 0.8 0 1 0 255.8 238.5 A0.8 0.8 0 1 0 254.2 238.5 Z" />
          <path d="M256.7 234 A3.3 3.3 0 1 0 263.3 234 A3.3 3.3 0 1 0 256.7 234 Z" />
          <path className="hm-detail" d="M258.2 233 A0.8 0.8 0 1 0 259.8 233 A0.8 0.8 0 1 0 258.2 233 Z" />
          <path d="M263.9 228.5 A3.3 3.3 0 1 0 270.5 228.5 A3.3 3.3 0 1 0 263.9 228.5 Z" />
          <path className="hm-detail" d="M265.4 227.5 A0.8 0.8 0 1 0 267 227.5 A0.8 0.8 0 1 0 265.4 227.5 Z" />
          <path d="M273.5 223.5 A3.3 3.3 0 1 0 280.1 223.5 A3.3 3.3 0 1 0 273.5 223.5 Z" />
          <path className="hm-detail" d="M275 222.5 A0.8 0.8 0 1 0 276.6 222.5 A0.8 0.8 0 1 0 275 222.5 Z" />
          <path d="M284.6 219.6 A3.3 3.3 0 1 0 291.2 219.6 A3.3 3.3 0 1 0 284.6 219.6 Z" />
          <path className="hm-detail" d="M286.1 218.6 A0.8 0.8 0 1 0 287.7 218.6 A0.8 0.8 0 1 0 286.1 218.6 Z" />
          <path d="M296.1 217.1 A3.3 3.3 0 1 0 302.7 217.1 A3.3 3.3 0 1 0 296.1 217.1 Z" />
          <path className="hm-detail" d="M297.6 216.1 A0.8 0.8 0 1 0 299.2 216.1 A0.8 0.8 0 1 0 297.6 216.1 Z" />
          <path d="M306.8 216.2 A3.3 3.3 0 1 0 313.4 216.2 A3.3 3.3 0 1 0 306.8 216.2 Z" />
          <path className="hm-detail" d="M308.3 215.2 A0.8 0.8 0 1 0 309.9 215.2 A0.8 0.8 0 1 0 308.3 215.2 Z" />
          <path d="M315.8 217.1 A3.3 3.3 0 1 0 322.4 217.1 A3.3 3.3 0 1 0 315.8 217.1 Z" />
          <path className="hm-detail" d="M317.3 216.1 A0.8 0.8 0 1 0 318.9 216.1 A0.8 0.8 0 1 0 317.3 216.1 Z" />
          <path d="M322.2 219.6 A3.3 3.3 0 1 0 328.8 219.6 A3.3 3.3 0 1 0 322.2 219.6 Z" />
          <path className="hm-detail" d="M323.7 218.6 A0.8 0.8 0 1 0 325.3 218.6 A0.8 0.8 0 1 0 323.7 218.6 Z" />
          <path d="M255.5 252.5 L248.5 259.5" />
          <path className="hm-detail" d="M248.5 259.5 Q244 267.5 237.5 274.5" />
          <path className="hm-detail" d="M248.5 259.5 Q245.5 267.5 240.5 274.5" />
          <path className="hm-detail" d="M248.5 259.5 Q247 267.5 243.5 274.5" />
          <path className="hm-detail" d="M248.5 259.5 Q248.5 267.5 246.5 274.5" />
          <path className="hm-detail" d="M248.5 259.5 Q250 267.5 249.5 274.5" />
        </g>
      </svg>
    </div>
  );
}
