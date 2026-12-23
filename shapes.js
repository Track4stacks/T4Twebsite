// The groovy shapes: wave dividers, blobs, hand-drawn rings and icons.
// Colors are the class names in styles.css (cream, mustard, choc, butter, coral, white).

// Each wave is a back line (the ribbon) and a front line (the next section), left to right.
const waves = {
  1: ['M0 96C170 10 330 0 540 58S930 176 1130 120 1370 6 1440 22', 'M0 70C200 40 360 74 590 132S1010 200 1190 160 1390 78 1440 92'],
  2: ['M0 20C200 0 330 96 560 122S960 20 1160 26 1380 96 1440 120', 'M0 118C160 60 330 128 540 160S930 150 1090 92 1340 88 1440 150'],
  3: ['M0 130C140 150 260 40 470 24S850 120 1040 110 1330 0 1440 16', 'M0 110C190 190 330 150 520 92S900 134 1080 166 1340 130 1440 60'],
  4: ['M0 60C240 110 420 120 700 60S1220 10 1440 70', 'M0 74C260 150 470 140 720 100S1230 50 1440 104'],
};

const blobs = [
  'M36 168C22 84 88 18 172 24S288 96 278 172 206 284 132 276 46 244 36 168Z',
  'M30 130C40 50 120 10 196 34S300 130 270 204 160 296 92 262 22 206 30 130Z',
];
const rings = '<g class="rings"><path d="M150 16C76 18 18 78 20 152S84 284 156 280 282 216 280 142 224 14 150 16Z"/><path d="M168 30C92 24 34 74 34 146S82 272 152 274 270 220 272 150 240 36 168 30Z"/></g>';

const icons = {
  house: '<path d="M96 154L150 104L204 154M112 146V200H188V146M138 200V168H162V200"/>',
  snow: '<path d="M150 98V202M105 124L195 176M195 124L105 176M136 108L150 120L164 108M136 192L150 180L164 192"/>',
  paw: '<g class="solid"><ellipse cx="112" cy="146" rx="11" ry="15"/><ellipse cx="136" cy="118" rx="12" ry="17"/><ellipse cx="166" cy="118" rx="12" ry="17"/><ellipse cx="190" cy="146" rx="11" ry="15"/><path d="M151 146C130 146 112 176 122 190S142 190 151 190 170 204 180 190 172 146 151 146Z"/></g>',
  tree: '<path d="M150 206V152M150 178L172 160M150 100C122 98 110 118 118 132C98 142 108 172 132 168C142 176 160 176 168 168C194 172 202 142 182 132C190 116 176 98 150 100Z"/>',
  bowl: '<path d="M102 156H198L186 196H114ZM120 140C124 126 140 132 144 124C152 114 164 122 164 130C176 126 182 134 180 140M104 206L196 106"/>',
  harness: '<path d="M124 98C106 128 106 172 124 204M176 98C194 128 194 172 176 204M112 130H188M112 174H188M150 130V174"/><circle class="solid" cx="150" cy="152" r="11"/>',
};

export default function (config) {
  // {% wave "cream", "mustard", "choc", 1 %}: from the section above, through a ribbon, to the section below.
  config.addShortcode('wave', (from, ribbon, to, shape = 1, extra = '') => {
    const [back, front] = waves[shape];
    return `<svg class="wave ${from} ${extra}" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="f-${ribbon}" d="${back}V202H0Z"/><path class="f-${to}" d="${front}V202H0Z"/></svg>`;
  });
  // {% deco "top right", "coral" %}: a color blob with double rings, bleeding off a section's edge.
  config.addShortcode('deco', (place, color = 'coral', shape = 0) =>
    `<svg class="deco ${place}" viewBox="0 0 300 300" aria-hidden="true" focusable="false">${color === 'none' ? '' : `<path class="f-${color}" d="${blobs[shape]}"/>`}<g class="ring-shift">${rings}</g></svg>`);
  // {% icon "paw" %}: a simple drawing inside double rings.
  config.addShortcode('icon', name =>
    `<svg class="icon" viewBox="0 0 300 300" aria-hidden="true" focusable="false"><path class="blob" d="${blobs[1]}"/>${rings}<g class="drawing">${icons[name]}</g></svg>`);
}
