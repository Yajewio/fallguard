const sharp = require('sharp');
const path = require('path');

// FallGuard icon: navy background, white shield with a person silhouette

const iconSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="1024" height="1024" rx="180" fill="#1a1a2e"/>

  <!-- Shield -->
  <path d="M512 160
    L740 260
    L740 480
    C740 620 640 730 512 800
    C384 730 284 620 284 480
    L284 260
    Z"
    fill="#1a73e8" opacity="0.95"/>

  <!-- Person silhouette (head) -->
  <circle cx="512" cy="390" r="62" fill="white"/>

  <!-- Person silhouette (body) -->
  <path d="M390 580
    C390 510 440 470 512 470
    C584 470 634 510 634 580
    L634 650
    Q634 670 614 670
    L410 670
    Q390 670 390 650
    Z"
    fill="white"/>

  <!-- Alert pulse ring -->
  <circle cx="512" cy="512" r="340" fill="none" stroke="#4caf50" stroke-width="18" opacity="0.4"/>
</svg>
`;

const splashSvg = `
<svg width="1284" height="2778" viewBox="0 0 1284 2778" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="1284" height="2778" fill="#1a1a2e"/>

  <!-- Shield -->
  <path d="M642 1020
    L870 1120
    L870 1340
    C870 1480 770 1590 642 1660
    C514 1590 414 1480 414 1340
    L414 1120
    Z"
    fill="#1a73e8" opacity="0.95"/>

  <!-- Person silhouette (head) -->
  <circle cx="642" cy="1250" r="62" fill="white"/>

  <!-- Person silhouette (body) -->
  <path d="M520 1440
    C520 1370 570 1330 642 1330
    C714 1330 764 1370 764 1440
    L764 1510
    Q764 1530 744 1530
    L540 1530
    Q520 1530 520 1510
    Z"
    fill="white"/>

  <!-- App name -->
  <text x="642" y="1780" font-family="Arial, sans-serif" font-size="96" font-weight="bold" fill="white" text-anchor="middle">FallGuard</text>
  <text x="642" y="1870" font-family="Arial, sans-serif" font-size="44" fill="#1a73e8" text-anchor="middle">Your safety companion</text>
</svg>
`;

const androidForegroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <!-- Shield (centered for adaptive icon safe zone) -->
  <path d="M512 220
    L720 310
    L720 510
    C720 630 630 730 512 800
    C394 730 304 630 304 510
    L304 310
    Z"
    fill="#1a73e8"/>

  <!-- Person silhouette (head) -->
  <circle cx="512" cy="420" r="58" fill="white"/>

  <!-- Person silhouette (body) -->
  <path d="M400 600
    C400 535 448 498 512 498
    C576 498 624 535 624 600
    L624 665
    Q624 683 606 683
    L418 683
    Q400 683 400 665
    Z"
    fill="white"/>
</svg>
`;

const androidBackgroundSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="#1a1a2e"/>
  <circle cx="512" cy="512" r="380" fill="#0d1117" opacity="0.5"/>
</svg>
`;

const androidMonochromeSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <path d="M512 220
    L720 310
    L720 510
    C720 630 630 730 512 800
    C394 730 304 630 304 510
    L304 310
    Z"
    fill="white"/>
  <circle cx="512" cy="420" r="58" fill="#1a1a2e"/>
  <path d="M400 600
    C400 535 448 498 512 498
    C576 498 624 535 624 600
    L624 665
    Q624 683 606 683
    L418 683
    Q400 683 400 665
    Z"
    fill="#1a1a2e"/>
</svg>
`;

async function generate() {
  const assetsDir = path.join(__dirname, 'assets');

  await sharp(Buffer.from(iconSvg)).resize(1024, 1024).png().toFile(path.join(assetsDir, 'icon.png'));
  console.log('✓ icon.png');

  await sharp(Buffer.from(splashSvg)).resize(1284, 2778).png().toFile(path.join(assetsDir, 'splash-icon.png'));
  console.log('✓ splash-icon.png');

  await sharp(Buffer.from(androidForegroundSvg)).resize(1024, 1024).png().toFile(path.join(assetsDir, 'android-icon-foreground.png'));
  console.log('✓ android-icon-foreground.png');

  await sharp(Buffer.from(androidBackgroundSvg)).resize(1024, 1024).png().toFile(path.join(assetsDir, 'android-icon-background.png'));
  console.log('✓ android-icon-background.png');

  await sharp(Buffer.from(androidMonochromeSvg)).resize(1024, 1024).png().toFile(path.join(assetsDir, 'android-icon-monochrome.png'));
  console.log('✓ android-icon-monochrome.png');

  console.log('\nAll assets generated successfully!');
}

generate().catch(console.error);
