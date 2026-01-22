
function normalizeColor(color) {
    const map = {
        'maroon': 'Burgundy',
        'gray': 'Grey',
        'phantom black': 'Black',
        'phantom white': 'White',
        'phantom silver': 'Silver',
    };
    return map[color.toLowerCase()] || color.charAt(0).toUpperCase() + color.slice(1);
}

export function parseSmartPaste(text) {
    if (!text) return null;

    // Split by newline but KEEP empty lines so description paragraphs are preserved
    // We only trim lines to remove whitespace, but valid empty lines become ''
    const lines = text.split('\n').map(l => l.trim());

    // Filter out empty lines ONLY IF they are at the very start (leading whitespace)
    while (lines.length > 0 && lines[0] === '') {
        lines.shift();
    }

    if (lines.length === 0) return null;

    const data = {
        name: '',
        price: '',
        storage: '',
        ram: '',
        batteryHealth: '',
        color: '',
        issues: '',
        description: '',
        type: 'android',
    };

    // 1. DATA EXTRACTION FROM FIRST LINE (Name, Color, Storage, SKU, Price)
    let firstLine = lines[0];
    let startIdx = 1;

    // Check if second line is part of name (e.g. "SAMSUNG" \n "GALAXY S22...")
    if (lines[1]) {
        const isSpec = lines[1].match(/\d+gb|\d+tb|gb\s*ram/i) || lines[1].match(/^\d+$/) || lines[1].match(/price/i);
        const isBrand = ['samsung', 'iphone', 'google', 'xiaomi', 'huawei', 'oppo', 'vivo', 'realme', 'honor', 'oneplus'].some(b => firstLine.toLowerCase().includes(b));

        if (!isSpec && (isBrand || firstLine.split(' ').length <= 2)) {
            firstLine += ' ' + lines[1];
            startIdx = 2;
        }
    }

    let sku = '';

    // Extract and Remove SKU prefix (e.g. "KA5056 - ")
    // Extract and Remove SKU prefix (e.g. "KA5056 - ")
    const skuMatch = firstLine.match(/^([A-Z]{2,}\d+)\s*-\s*/);
    if (skuMatch) {
        sku = skuMatch[1];
        firstLine = firstLine.replace(skuMatch[0], '');
    }
    data.sku = sku;

    // Extract proper Name from pipe format (Name | Storage | Color)
    if (firstLine.includes('|')) {
        const parts = firstLine.split('|').map(p => p.trim());
        data.name = parts[0];

        // Check other parts for specs
        const colors = ['white', 'black', 'gold', 'silver', 'blue', 'grey', 'gray', 'pink', 'cream', 'violet', 'green', 'red', 'burgundy', 'phantom', 'titanium', 'natural', 'purple', 'graphite', 'maroon', 'mint'];

        for (let i = 1; i < parts.length; i++) {
            const part = parts[i];
            const lowerPart = part.toLowerCase();

            // Combo Format (e.g. 4/64GB or 8/128GB)
            const comboMatch = part.match(/^(\d+)\s*\/\s*(\d+)\s*(gb|tb)/i);
            if (comboMatch) {
                data.ram = comboMatch[1] + comboMatch[3].toUpperCase();
                data.storage = comboMatch[2] + comboMatch[3].toUpperCase();
                continue;
            }

            // Storage
            if (part.match(/\d+(gb|tb)/i)) {
                data.storage = part.toUpperCase();
            }

            // Color (Extract specific word)
            const matchedColor = colors.find(c => lowerPart.includes(c));
            if (matchedColor) {
                data.color = normalizeColor(matchedColor);
            }

            // Price in First Line (e.g. "Burgundy 💰 price: 10,290")
            const priceInPart = part.match(/[\d,]+\.\d{2}|[\d,]+/);
            // Ensure it's not the storage (128) or year (2024)
            if (priceInPart) {
                const val = Number(priceInPart[0].replace(/,/g, ''));
                if (val > 2000 && !lowerPart.includes('gb') && !lowerPart.includes('tb')) {
                    data.price = priceInPart[0].replace(/,/g, '');
                }
            }
        }
    } else {
        data.name = firstLine;
    }

    // 2. DETECT TYPE
    const lowerText = text.toLowerCase();
    if (lowerText.includes('iphone') || lowerText.includes('ios') || lowerText.includes('bh ')) {
        data.type = 'ios';
    }

    // 3. EXTRACT SECTIONS
    let issueSection = '';
    let descriptionLines = [];
    let currentSection = 'description'; // default

    for (let i = startIdx; i < lines.length; i++) {
        const line = lines[i];
        const lowerLine = line.toLowerCase();

        // Headers
        if (lowerLine.includes('condition / honest notes') || lowerLine.startsWith('issues') || lowerLine.startsWith('honest issue')) {
            currentSection = 'issues';
            continue;
        } else if (lowerLine.includes('market value') || lowerLine.startsWith('description') || lowerLine.includes('best specs')) {
            currentSection = 'description';
            descriptionLines.push(line);
            continue;
        }

        // Price Extraction (greedy, can happen anywhere, but check if we already found it)
        const labeledPriceMatch = lowerLine.match(/price\s*[:\.]?\s*₱?\s*([\d,]+)/);
        if (labeledPriceMatch && !data.price) {
            const val = Number(labeledPriceMatch[1].replace(/,/g, ''));
            if (val > 1000 && val < 300000) {
                data.price = labeledPriceMatch[1].replace(/,/g, '');
                continue; // Consumed price line
            }
        }

        if (currentSection === 'issues') {
            // Remove 'open line' from positive keywords so it stays in extraction
            const positiveKeywords = ['ntc', 'smooth', 'good condition', 'all working'];
            if (!positiveKeywords.some(pk => lowerLine.includes(pk)) && line.length > 2) {
                const cleanLine = line.replace(/^[•\-\*]\s*/, ''); // Remove bullets
                issueSection += (issueSection ? ', ' : '') + cleanLine;
            }
        } else {
            // General parsing
            // Strict number line check as fallback for Price
            const strictPriceMatch = line.match(/^₱?\s*(\d{1,3}(?:,\d{3})*|\d{3,})(?:\.\d{2})?\s*(?:php|pesos)?$/i);
            if (strictPriceMatch && !data.price) {
                const rawVal = strictPriceMatch[0].replace(/[^\d.]/g, ''); // Extract just numbers and dot
                const val = Number(rawVal);
                if (val > 2000 && val < 300000 && rawVal.split('.')[0].length < 14) {
                    data.price = rawVal;
                    continue;
                }
            }

            descriptionLines.push(line);
        }
    }

    // Fallback Issues
    if (!issueSection) {
        const issueKeywords = ['face id issue', 'lcd issue', 'crack', 'dent', 'scratch', 'lines on screen', 'flickering', 'ghost touch', 'dead pixel', 'line on lcd'];
        const foundLines = descriptionLines.filter(l => issueKeywords.some(k => l.toLowerCase().includes(k)));
        if (foundLines.length > 0) {
            issueSection = foundLines.join(', ');
        } else {
            issueSection = 'None';
        }
    }

    data.issues = issueSection.replace(/^,\s*/, '').trim() || 'None';

    // Join description lines, preserving empty strings as newlines
    data.description = descriptionLines
        .join('\n')
        .trim();

    // Add SKU to description if found
    if (sku) {
        data.description = `SKU: ${sku}\n\n` + data.description;
    }

    // 4. MISSING FIELDS & CLEANUP
    // Storage
    if (!data.storage) {
        const match = text.match(/(\d+)(gb|tb)/i);
        if (match) data.storage = match[0].toUpperCase();
    }

    // RAM - explicit search
    if (data.type === 'android' && !data.ram) {
        const ramMatch = text.match(/(\d+)\s*gb\s*ram/i) || text.match(/(\d+)\s*gb(?!\s*(storage|rom))/i);
        if (ramMatch) {
            const val = parseInt(ramMatch[1]);
            if (val <= 24 && (val + 'GB').toUpperCase() !== data.storage) {
                data.ram = val + 'GB';
            }
        }
    }

    // Clean Name (remove storage/color from name if leaked)
    if (data.storage) data.name = data.name.replace(new RegExp(data.storage, 'i'), '').replace(/\|\s*\|/g, '|').trim();
    data.name = data.name.replace(/\|\s*$/, '').trim();

    // Color fallback (Run before cleanup so we can filter it out)
    if (!data.color) {
        const colors = ['titanium', 'natural', 'grey', 'gray', 'black', 'white', 'gold', 'silver', 'purple', 'blue', 'green', 'red', 'cream', 'violet', 'graphite', 'burgundy', 'maroon', 'mint'];
        const colorLine = descriptionLines.find(l => colors.some(c => l.toLowerCase().includes(c)));
        if (colorLine) {
            const match = colors.find(c => colorLine.toLowerCase().includes(c));
            if (match) data.color = normalizeColor(match);
        }
    }

    // Final Description Cleanup
    data.description = data.description
        .split('\n')
        .filter(line => {
            const lower = line.toLowerCase().trim();
            // Exact match checks
            if (lower === data.name.toLowerCase()) return false;
            if (data.storage && lower === data.storage.toLowerCase()) return false;
            if (data.color && lower === data.color.toLowerCase()) return false;
            if (data.price && line.replace(/[₱,]/g, '') === data.price) return false; // Match raw price lines
            if (data.issues && data.issues.includes(line.trim())) return false; // Remove identified issues
            if (line.replace(/\D/g, '').length >= 14 && line.replace(/\D/g, '').length <= 16) return false; // Remove standalone IMEI lines
            return true;
        })
        .join('\n')
        .trim();

    return data;
}

export function parseBulkPaste(text) {
    if (!text) return [];

    let rawBlocks = [];

    // Strategy 1: Split by "SKU:" if multiple SKUs are found (Best for this user's format)
    if ((text.match(/SKU\s*[:#]/gi) || []).length > 0) {
        rawBlocks = text.split(/(?=SKU\s*[:#])/i).filter(b => b.trim().length > 0);
    }
    // Strategy 2: Intelligent merging for non-SKU texts
    else {
        const chunks = text.split(/\n\s*\n+/).filter(c => c.trim());
        if (chunks.length === 0) return [];

        rawBlocks = [chunks[0]];

        for (let i = 1; i < chunks.length; i++) {
            const chunk = chunks[i];
            const lowerChunk = chunk.toLowerCase();
            const firstLine = chunk.split('\n')[0].trim();

            // Heuristic to decide if 'chunk' is a NEW item or continuation of previous:

            // Negative checks: things that definitely make it NOT a new item
            const startsWithBullet = /^[•\-\*]/.test(firstLine);
            const isHeader = /:$/.test(firstLine); // Ends with colon like "Specs:"
            const startsWithGarbage = /^(best specs|condition|market value|description)/i.test(firstLine);

            if (startsWithBullet || isHeader || startsWithGarbage) {
                rawBlocks[rawBlocks.length - 1] += '\n\n' + chunk;
                continue;
            }

            // Positive checks: things that suggest it IS a new item
            const hasPrice = /price|₱|php|pesos/i.test(chunk) && /\d{3,}/.test(chunk);

            // Stricter Brand+Storage check:
            // Must have both AND the first line shouldn't be too long (unless it's a pipe format)
            const hasStorage = /\d+(gb|tb)/i.test(chunk);
            const hasBrand = ['samsung', 'iphone', 'pixel', 'galaxy', 'android', 'ios'].some(b => lowerChunk.includes(b));
            const isPipeFormat = firstLine.includes('|');

            if (hasPrice || (hasStorage && hasBrand && (isPipeFormat || firstLine.split(' ').length < 15))) {
                // Likely a new item
                rawBlocks.push(chunk);
            } else {
                // Likely a description paragraph for the previous item
                rawBlocks[rawBlocks.length - 1] += '\n\n' + chunk;
            }
        }
    }

    const phones = rawBlocks
        .map(block => {
            const parsed = parseSmartPaste(block);
            return parsed;
        })
        .filter(p => {
            // Validations
            if (!p || !p.name) return false;
            // Ensure it has at least some specs or price to be valid
            if (!p.price && !p.storage && !p.ram) return false;

            // Check for garbage header names
            const garbageHeaders = ['condition', 'description', 'issues', 'honest issue', 'specs', 'smart paste'];
            if (garbageHeaders.some(h => p.name.toLowerCase().includes(h))) return false;

            return true;
        });

    return phones;
}
