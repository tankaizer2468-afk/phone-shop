
export function generateCaption(data) {
    if (!data) return '';

    const sku = data.sku || 'SKU';
    const name = (data.name || 'DEVICE NAME').toUpperCase();
    const storage = (data.storage || 'STORAGE').toUpperCase();
    const color = (data.color || 'COLOR').toUpperCase();
    const price = data.price ? Number(data.price).toLocaleString('en-PH', { minimumFractionDigits: 2 }) : '0.00';

    // RAM isn't always present, if it is, show it like "12GB/256GB"
    const storageDisplay = data.ram ? `${data.ram}/${storage}` : storage;

    const hasIssues = data.issues && data.issues !== 'None' && !data.issues.toLowerCase().includes('no issue');
    const modelName = data.name || 'unit';

    const header = `${sku} - ${name} | ${storageDisplay} | ${color} 💰 Price: ₱${price}`;

    // --- DYNAMIC VARIATIONS ---

    // 1. INTRO / HOOK
    const intros = [
        `Kung gusto mo ng solid na performance at premium feel, panalo ang ${modelName}. Perfect condition at smooth gamitin — pang-work, pang-socials, at pang-entertainment, hindi ka bibitinin. Sulit ito lalo na sa presyong ganito. 💪🔥`,
        `Kung hanap mo ay stylish na dating flagship na kaya pa rin ang daily apps, solid choice pa rin ang ${modelName}. Pang-daily, pang-socials, pang-work — swak lahat. 💪`,
        `Kung trip mo ang astig at modern na phone, panalo pa rin ang ${modelName}. Ramdam ang premium experience kahit 2nd hand. Pang-style + function na hindi OA ang presyo. 💪✨`,
        `Kung hanap mo ay flagship experience na hindi masakit sa bulsa, ito na 'yon. Ang ${modelName} ay kilala sa solid performance at quality build. Swak na swak para sa daily use! 🔥`,
        `Looking for an upgrade? Ang ${modelName} ay solid na choice. Smooth sa apps, malinaw ang camera, at premium ang datingan. Value buy talaga! 👌`
    ];

    const introsWithIssues = [
        `Kung gusto mo ng ${modelName} na swak sa budget, ito na 'yon. Kahit may cosmetic issues, usable pa rin siya sa actual use at ramdam ang flagship performance. Pang-daily, pang-socials — pasok na pasok. 💪🔥`,
        `Kung trip mo ang ${modelName} pero ayaw gumastos ng brand new price, solid option ito. May honest issue man, hindi naman nakaka-apekto sa basic daily use. Sulit na sulit para sa specs! 💪`,
        `Kung hanap mo ay performance over cosmetics, panalo ito. Ang ${modelName} ay smooth pa rin gamitin para sa apps at calls kahit hindi perfect ang itsura. Value buy para sa praktikal! 👌`,
        `Kung di ka naman maarte sa cosmetics at habol mo ay functionality, swak itong ${modelName}. Usable pa rin sa work, socials, at light gaming. Malaki ang tipid mo dito! 🔥`
    ];

    const selectedIntro = hasIssues
        ? introsWithIssues[Math.floor(Math.random() * introsWithIssues.length)]
        : intros[Math.floor(Math.random() * intros.length)];

    // 2. SPECS 
    // We can randomize descriptions slightly too
    const storageDesc = [
        "malaking space para sa files, photos, at videos",
        "sapat para sa photos, videos, at daily apps",
        "maluwag para sa apps, photos, at videos",
        "pangmatagalan, di ka agad mauubusan ng space"
    ];
    const screenDesc = [
        "malinaw, vibrant, at solid sa panonood",
        "malinaw at premium ang viewing experience",
        "vivid colors at malinaw ang details",
        "malinaw at buhay ang kulay"
    ];

    const randomStorage = storageDesc[Math.floor(Math.random() * storageDesc.length)];
    const randomScreen = screenDesc[Math.floor(Math.random() * screenDesc.length)];

    const specs = `Best specs / value:
• Flagship-level performance — mabilis at stable sa apps at multitasking
• ${data.ram || ''} ${storage} storage — ${randomStorage}
• AMOLED display — ${randomScreen}
• Premium build — solid ang hawak, classy pa rin tingnan
• Open line — ready gamitin sa supported networks`;

    // 3. MARKET VALUE / CLOSER
    const closers = [
        `📈 Market value: Mataas pa rin ang value ng ${modelName} dahil sa specs at overall performance. Kahit 2nd hand, value buy pa rin ito para sa naghahanap ng flagship experience na mas abot-kaya. 👌`,
        `📈 Market value: Ang ${modelName} ay kilala pa rin sa performance at quality. Sa ganitong presyo, sulit na sulit na ito para sa gustong mag-upgrade nang hindi gumagastos ng malaki. 🔥`,
        `📈 Market value: Mahirap na makahanap ng ganitong specs sa ganitong presyo. Kung priority mo ang function at value for money, para sa'yo to! 👌`,
        `📈 Market value: Mataas pa rin ang demand para sa ${modelName}. Sa kondisyon na 'to, sobrang sulit na deal para sa daily driver o backup phone. 🔥`
    ];

    const selectedCloser = closers[Math.floor(Math.random() * closers.length)];

    // Handle issues
    // If "None" or "No issue", verify we list it as "No issue"
    // If there are real issues, list them.
    let issuesList = '• No issue\n• Open line';
    if (data.issues && data.issues !== 'None' && !data.issues.toLowerCase().includes('no issue')) {
        issuesList = data.issues.split(',')
            .map(i => i.trim())
            .filter(i => i && !i.toLowerCase().includes('openline') && !i.toLowerCase().includes('open line')) // Remove empty and 'open line'
            .map(i => `• ${i}`)
            .join('\n');

        issuesList += '\n• Open line';
    }

    const condition = `Condition / honest notes:
${issuesList}`;

    return `${header}\n\n${selectedIntro}\n\n${specs}\n\n${condition}\n\n${selectedCloser}`;
}

export function parseRawInventory(text) {
    if (!text) return null;

    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    const data = {};

    // Helper to find value by key (case insensitive)
    const findValue = (key) => {
        const line = lines.find(l => l.toLowerCase().startsWith(key.toLowerCase()));
        if (line) {
            // Remove the key and trimmed whitespace/tabs
            return line.substring(key.length).trim().replace(/^[:\t]+/, '').trim();
        }
        return '';
    };

    // 1. SKU - likely the first line if it's short and alphanumeric (KA...)
    if (lines[0] && lines[0].match(/^[A-Z]{2,}\d+$/)) {
        data.sku = lines[0];
    } else {
        data.sku = findValue('SKU') || 'KA' + Math.floor(1000 + Math.random() * 9000);
    }

    data.name = findValue('Unit name') || findValue('Model') || findValue('Brand') + ' ' + (findValue('Unit name') || ''); // Fallback
    data.storage = findValue('Storage');
    data.color = findValue('Color');

    // Price might have currency symbol
    const priceStr = findValue('Price');
    data.price = priceStr ? priceStr.replace(/[^\d.]/g, '') : '';

    // Condition - Map to issues
    data.issues = findValue('Condition') || findValue('Issues') || 'None';

    // Cleanup Name: Remove redundant Brand if present
    const brand = findValue('Brand');
    if (brand && data.name.toLowerCase().startsWith(brand.toLowerCase())) {
        // It's clean
    } else if (brand) {
        data.name = `${brand} ${data.name}`;
    }

    return data;
}
