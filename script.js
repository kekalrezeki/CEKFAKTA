// CEKFAKTA-KU - Dual Analyzer Engine
// Refactored for Festika 2025 Competition
// Senior Web Developer & National Coding Competition Judge
// Advanced Heuristic Analysis Engine

document.addEventListener('DOMContentLoaded', () => {
    // DOM References
    const refs = {
        inputHoax: document.getElementById('inputHoax'),
        inputAI: document.getElementById('inputAI'),
        resultHoax: document.getElementById('resultHoax'),
        resultAI: document.getElementById('resultAI'),
        loadingOverlay: document.getElementById('loadingOverlay')
    };

    /* =========================================
       CORE ANALYSIS ENGINES
       ========================================= */

    // Hoax Detection Engine
    const hoaxEngine = {
        // Enhanced dictionary with local context and weighted scoring
        dictionary: {
            // High-risk keywords
            "viralkan": { weight: 15, category: "viral" },
            "sebarkan": { weight: 15, category: "viral" },
            "bagikan": { weight: 10, category: "viral" },
            "jangan keluar": { weight: 12, category: "panic" },
            "darurat": { weight: 10, category: "panic" },
            "mencekam": { weight: 10, category: "panic" },
            "nyawa": { weight: 10, category: "panic" },
            "korban": { weight: 8, category: "panic" },
            "acak": { weight: 8, category: "panic" },
            
            // Local Malang context
            "sniper": { weight: 25, category: "malang" },
            "penembak jitu": { weight: 25, category: "malang" },
            "malang kota": { weight: 8, category: "malang" },
            "polres malang": { weight: 5, category: "malang" },
            "saiful anwar": { weight: 5, category: "malang" },
            "matos": { weight: 5, category: "malang" },
            "mog": { weight: 5, category: "malang" },
            "ub": { weight: 5, category: "malang" },
            "umm": { weight: 5, category: "malang" },
            "begawan": { weight: 5, category: "malang" },
            "trio indah": { weight: 5, category: "malang" },
            "dieng plaza": { weight: 5, category: "malang" },
            "bca blimbing": { weight: 5, category: "malang" },
            
            // Fraud/scam indicators
            "info a1": { weight: 8, category: "scam" },
            "valid": { weight: 5, category: "scam" },
            "orang dalam": { weight: 7, category: "scam" },
            "rahasia": { weight: 7, category: "scam" },
            "kuota gratis": { weight: 12, category: "scam" },
            "hadiah": { weight: 10, category: "scam" },
            "klik link": { weight: 10, category: "scam" },
            
            // Emotional manipulation
            "sungguh mengerikan": { weight: 15, category: "emotional" },
            "tidak percaya": { weight: 10, category: "emotional" },
            "wajib baca": { weight: 12, category: "emotional" },
            "wajib tahu": { weight: 12, category: "emotional" },
            "jangan diabaikan": { weight: 12, category: "emotional" },
            
            // Urgency indicators
            "segera sebarkan": { weight: 18, category: "urgent" },
            "segera bagikan": { weight: 18, category: "urgent" },
            "segera beri tahu": { weight: 15, category: "urgent" },
            "segera hubungi": { weight: 15, category: "urgent" }
        },

        // Calculate caps lock usage as aggression indicator
        calculateCapsScore: (text) => {
            const clean = text.replace(/[^a-zA-Z]/g, '');
            if (!clean) return 0;
            
            const upper = clean.replace(/[^A-Z]/g, '').length;
            const ratio = upper / clean.length;
            
            if (ratio > 0.5) return 25;  // Very high caps
            if (ratio > 0.3) return 15;  // High caps
            if (ratio > 0.15) return 8;  // Moderate caps
            return 0;
        },

        // Calculate exclamation mark density
        calculateExclamationScore: (text) => {
            const count = (text.match(/!/g) || []).length;
            const totalChars = text.length;
            
            if (totalChars === 0) return 0;
            const density = count / totalChars;
            
            if (density > 0.03) return 20;  // Very high density
            if (density > 0.015) return 12; // High density
            if (density > 0.008) return 6;  // Moderate density
            return 0;
        },

        // Detect emotional trigger words
        calculateEmotionalScore: (text) => {
            const emotionalWords = [
                "shock", "terkejut", "mengejutkan", "mengerikan", 
                "menakutkan", "heboh", "gempar", "panik", "ketakutan"
            ];
            
            const lowerText = text.toLowerCase();
            let score = 0;
            
            emotionalWords.forEach(word => {
                if (lowerText.includes(word)) {
                    score += 5;
                }
            });
            
            return score;
        },

        // Analyze text structure for hoax patterns
        analyzeStructure: (text) => {
            const lines = text.split('\n');
            const lineCount = lines.length;
            const avgLineLength = text.length / lineCount;
            
            // Check for list patterns (common in hoax)
            const listPattern = lines.filter(line => 
                line.trim().startsWith('•') || 
                line.trim().startsWith('-') || 
                /^\d+\./.test(line.trim())
            ).length;
            
            let score = 0;
            if (listPattern > 3) score += 10;
            if (lineCount > 10 && avgLineLength < 20) score += 8; // Short lines = list pattern
            
            return score;
        },

        // Main analysis function
        analyze: (text) => {
            if (!text.trim()) return { score: 0, triggers: [] };
            
            const lowerText = text.toLowerCase();
            let score = 0;
            const triggers = [];
            const categories = {};
            
            // Keyword matching
            for (const [keyword, data] of Object.entries(hoaxEngine.dictionary)) {
                if (lowerText.includes(keyword)) {
                    score += data.weight;
                    triggers.push({
                        term: keyword,
                        weight: data.weight,
                        category: data.category
                    });
                    
                    // Track category counts
                    categories[data.category] = (categories[data.category] || 0) + 1;
                }
            }
            
            // Additional heuristic checks
            score += hoaxEngine.calculateCapsScore(text);
            score += hoaxEngine.calculateExclamationScore(text);
            score += hoaxEngine.calculateEmotionalScore(text);
            score += hoaxEngine.analyzeStructure(text);
            
            // Bonus for local context detection
            if (categories.malang > 0) {
                score += 10; // Additional weight for local hoax
            }
            
            // Deduplicate triggers
            const uniqueTriggers = [];
            const seen = new Set();
            
            triggers.forEach(trigger => {
                if (!seen.has(trigger.term)) {
                    seen.add(trigger.term);
                    uniqueTriggers.push(trigger);
                }
            });
            
            return {
                score: Math.min(score, 100), // Cap at 100
                triggers: uniqueTriggers,
                categories: categories
            };
        }
    };

    // AI Detection Engine
    const aiEngine = {
        // Enhanced dictionary with linguistic patterns
        linguisticPatterns: [
            { pattern: /berikut beberapa/i, weight: 12, description: "Kata pembuka khas AI" },
            { pattern: /berikut adalah/i, weight: 12, description: "Kata pembuka khas AI" },
            { pattern: /merujuk pada/i, weight: 10, description: "Kata sambung kaku" },
            { pattern: /kondisi di mana/i, weight: 10, description: "Kata sambung kaku" },
            { pattern: /secara umum/i, weight: 8, description: "Kata sambung kaku" },
            { pattern: /pada dasarnya/i, weight: 8, description: "Kata sambung kaku" },
            { pattern: /hal berikut:/i, weight: 10, description: "Format khas AI" },
            { pattern: /langkah-langkah:/i, weight: 10, description: "Format khas AI" },
            { pattern: /sebagai kesimpulan/i, weight: 12, description: "Kata penutup khas AI" },
            { pattern: /penting untuk diingat/i, weight: 10, description: "Frasa kaku" },
            { pattern: /dapat disimpulkan/i, weight: 10, description: "Frasa kaku" },
            { pattern: /tentu saja/i, weight: 6, description: "Frasa kaku" },
            { pattern: /halo!/i, weight: 8, description: "Frasa kaku" },
            { pattern: /semoga membantu/i, weight: 8, description: "Frasa kaku" },
            { pattern: /dalam konteks ini/i, weight: 8, description: "Frasa kaku" }
        ],

        // Calculate sentence length variation (standard deviation)
        calculateSentenceVariation: (text) => {
            // Split text into sentences
            const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
            
            if (sentences.length < 2) return 0;
            
            // Calculate lengths
            const lengths = sentences.map(s => s.trim().length);
            const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
            
            // Calculate standard deviation
            const squaredDiffs = lengths.map(len => Math.pow(len - avgLength, 2));
            const variance = squaredDiffs.reduce((a, b) => a + b, 0) / lengths.length;
            const stdDev = Math.sqrt(variance);
            
            // Normalize score (0-100)
            // Low variation = more AI-like
            const normalized = (1 - (stdDev / (avgLength || 1))) * 100;
            return Math.max(0, Math.min(100, normalized));
        },

        // Calculate word repetition
        calculateRepetitionScore: (text) => {
            const words = text.toLowerCase().match(/\b\w+\b/g) || [];
            const wordCount = {};
            let maxRepetition = 0;
            
            words.forEach(word => {
                wordCount[word] = (wordCount[word] || 0) + 1;
                maxRepetition = Math.max(maxRepetition, wordCount[word]);
            });
            
            // Calculate repetition density
            const uniqueWords = Object.keys(wordCount).length;
            const totalWords = words.length;
            
            if (totalWords === 0) return 0;
            
            const repetitionDensity = (totalWords - uniqueWords) / totalWords;
            return Math.min(100, repetitionDensity * 200);
        },

        // Calculate entropy (diversity of word usage)
        calculateEntropy: (text) => {
            const words = text.toLowerCase().match(/\b\w+\b/g) || [];
            const wordCount = {};
            
            words.forEach(word => {
                wordCount[word] = (wordCount[word] || 0) + 1;
            });
            
            const totalWords = words.length;
            if (totalWords === 0) return 0;
            
            let entropy = 0;
            for (const word in wordCount) {
                const probability = wordCount[word] / totalWords;
                entropy -= probability * Math.log2(probability);
            }
            
            // Normalize entropy score (0-100)
            // Lower entropy = more predictable (AI-like)
            const maxEntropy = Math.log2(totalWords);
            const normalizedEntropy = maxEntropy > 0 ? (1 - entropy / maxEntropy) * 100 : 0;
            
            return Math.min(100, normalizedEntropy);
        },

        // Analyze structure patterns
        analyzeStructure: (text) => {
            let score = 0;
            
            // Check for numbered lists
            const numberedLists = text.match(/^\s*\d+\.\s/gm);
            if (numberedLists && numberedLists.length > 2) {
                score += numberedLists.length * 5;
            }
            
            // Check for bullet points
            const bulletPoints = text.match(/^\s*[•\-]\s/gm);
            if (bulletPoints && bulletPoints.length > 2) {
                score += bulletPoints.length * 5;
            }
            
            // Check for colon usage (common in AI explanations)
            const colonCount = (text.match(/:\s/g) || []).length;
            if (colonCount > 3) {
                score += Math.min(30, colonCount * 3);
            }
            
            return score;
        },

        // Main analysis function
        analyze: (text) => {
            if (!text.trim()) return { score: 0, patterns: [] };
            
            let score = 0;
            const patterns = [];
            
            // Linguistic pattern matching
            aiEngine.linguisticPatterns.forEach(item => {
                if (item.pattern.test(text)) {
                    score += item.weight;
                    patterns.push({
                        term: item.pattern.source,
                        weight: item.weight,
                        description: item.description
                    });
                }
            });
            
            // Heuristic analysis
            const sentenceVariation = aiEngine.calculateSentenceVariation(text);
            const repetitionScore = aiEngine.calculateRepetitionScore(text);
            const entropyScore = aiEngine.calculateEntropy(text);
            const structureScore = aiEngine.analyzeStructure(text);
            
            // Add heuristic scores
            score += sentenceVariation * 0.5;  // Higher variation = lower AI score
            score += repetitionScore * 0.7;    // Higher repetition = higher AI score
            score += entropyScore * 0.6;       // Lower entropy = higher AI score
            score += structureScore;
            
            // Adjust score based on sentence variation (inversely)
            score = Math.max(0, score - (sentenceVariation * 0.3));
            
            // Normalize score
            score = Math.min(100, Math.max(0, score));
            
            return {
                score: score,
                patterns: patterns,
                details: {
                    sentenceVariation: sentenceVariation,
                    repetitionScore: repetitionScore,
                    entropyScore: entropyScore,
                    structureScore: structureScore
                }
            };
        }
    };

    /* =========================================
       UI RENDERING FUNCTIONS
       ========================================= */

    // Show loading overlay
    const showLoading = () => {
        refs.loadingOverlay.classList.remove('hidden');
    };

    // Hide loading overlay
    const hideLoading = () => {
        refs.loadingOverlay.classList.add('hidden');
    };

    // Render hoax results
    const renderHoaxResult = (result) => {
        let status, color, width;
        
        // Determine status based on score
        if (result.score >= 70) {
            status = "BAHAYA TINGGI (HOAX)";
            color = "bg-red-600";
            width = result.score;
        } else if (result.score >= 40) {
            status = "WASPADA";
            color = "bg-yellow-500";
            width = result.score;
        } else if (result.score >= 20) {
            status = "PERINGATAN";
            color = "bg-orange-500";
            width = result.score;
        } else {
            status = "AMAN";
            color = "bg-green-500";
            width = Math.max(5, result.score); // Ensure minimum width for visibility
        }

        // Generate signature tags
        const signatureTags = result.triggers.map(trigger => {
            let tagClass = 'signature-general';
            if (trigger.category === 'malang') tagClass = 'signature-malang';
            else if (trigger.category === 'scam') tagClass = 'signature-hoax';
            else if (trigger.category === 'panic') tagClass = 'signature-hoax';
            else if (trigger.category === 'emotional') tagClass = 'signature-hoax';
            else if (trigger.category === 'urgent') tagClass = 'signature-hoax';
            else if (trigger.category === 'viral') tagClass = 'signature-hoax';
            
            return <span class="signature-tag ${tagClass}">${trigger.term}</span>;
        }).join('');

        refs.resultHoax.innerHTML = `
            <div class="bg-gray-700/80 p-5 rounded-xl border border-gray-600 shadow-lg result-card">
                <div class="flex justify-between items-center mb-3">
                    <span class="text-gray-400 font-bold">Risk Level:</span>
                    <span class="text-xl font-bold ${status === 'BAHAYA TINGGI (HOAX)' ? 'text-red-400' : status === 'WASPADA' ? 'text-yellow-400' : status === 'PERINGATAN' ? 'text-orange-400' : 'text-green-400'}">${status}</span>
                </div>
                
                <div class="w-full bg-gray-900 rounded-full h-3 mb-4 overflow-hidden">
                    <div class="${color} h-3 rounded-full progress-fill" style="width: 0%"></div>
                </div>
                
                <div class="mb-4">
                    <p class="text-sm text-gray-300 mb-1">Skor Deteksi: <span class="font-bold">${result.score}%</span></p>
                    <p class="text-xs text-gray-500">Berdasarkan analisis kata kunci, struktur, dan konteks lokal</p>
                </div>
                
                <div class="bg-gray-800 p-3 rounded border border-gray-600">
                    <p class="text-xs text-gray-500 uppercase mb-2 flex items-center">
                        <i class="fas fa-fingerprint mr-2"></i> Deteksi Tanda Tangan:
                    </p>
                    <div class="flex flex-wrap gap-2 min-h-[40px]">
                        ${signatureTags || '<span class="text-gray-500 text-xs italic">Tidak ditemukan tanda tangan spesifik</span>'}
                    </div>
                </div>
                
                <div class="mt-4 bg-gray-800/50 p-3 rounded border border-gray-600">
                    <p class="text-xs text-gray-500 uppercase mb-2 flex items-center">
                        <i class="fas fa-info-circle mr-2"></i> Kategori Terdeteksi:
                    </p>
                    <div class="flex flex-wrap gap-2">
                        ${Object.entries(result.categories).map(([cat, count]) => {
                            let catClass = 'signature-general';
                            if (cat === 'malang') catClass = 'signature-malang';
                            else if (cat === 'scam') catClass = 'signature-hoax';
                            else if (cat === 'panic') catClass = 'signature-hoax';
                            else if (cat === 'emotional') catClass = 'signature-hoax';
                            else if (cat === 'urgent') catClass = 'signature-hoax';
                            else if (cat === 'viral') catClass = 'signature-hoax';
                            
                            return <span class="signature-tag ${catClass}">${cat} (${count})</span>;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;

        // Animate progress bar
        setTimeout(() => {
            const progressBar = refs.resultHoax.querySelector('.progress-fill');
            if (progressBar) {
                progressBar.style.width = ${width}%;
            }
        }, 100);
    };

    // Render AI results
    const renderAIResult = (result) => {
        let status, width;
        
        // Determine status based on score
        if (result.score >= 75) {
            status = "DOMINAN AI";
        } else if (result.score >= 50) {
            status = "TERINDIKASI AI";
        } else if (result.score >= 25) {
            status = "KECIL KEMUNGKINAN AI";
        } else {
            status = "MANUSIA";
        }
        
        width = result.score > 5 ? result.score : 5; // Ensure minimum width

        // Generate pattern tags
        const patternTags = result.patterns.map(pattern => {
            return <span class="signature-tag signature-ai">${pattern.description}</span>;
        }).join('');

        refs.resultAI.innerHTML = `
            <div class="bg-gray-700/80 p-5 rounded-xl border border-gray-600 shadow-lg result-card">
                <div class="flex justify-between items-center mb-3">
                    <span class="text-gray-400 font-bold">AI Probability:</span>
                    <span class="text-xl font-bold text-purple-400">${status} (${result.score}%)</span>
                </div>
                
                <div class="w-full bg-gray-900 rounded-full h-3 mb-4 overflow-hidden">
                    <div class="bg-gradient-to-r from-purple-600 to-pink-500 h-3 rounded-full progress-fill" style="width: 0%"></div>
                </div>
                
                <div class="mb-4">
                    <p class="text-sm text-gray-300 mb-1">Skor Deteksi: <span class="font-bold">${result.score}%</span></p>
                    <p class="text-xs text-gray-500">Berdasarkan analisis pola linguistik dan struktur kalimat</p>
                </div>
                
                <div class="bg-gray-800 p-3 rounded border border-gray-600">
                    <p class="text-xs text-gray-500 uppercase mb-2 flex items-center">
                        <i class="fas fa-brain mr-2"></i> Pola Terdeteksi:
                    </p>
                    <div class="flex flex-wrap gap-2 min-h-[40px]">
                        ${patternTags || '<span class="text-gray-500 text-xs italic">Tidak ditemukan pola AI</span>'}
                    </div>
                </div>
                
                <div class="mt-4 grid grid-cols-2 gap-4">
                    <div class="bg-gray-800/50 p-3 rounded border border-gray-600">
                        <p class="text-xs text-gray-500 uppercase mb-1">Variasi Kalimat</p>
                        <p class="text-lg font-bold">${Math.round(result.details.sentenceVariation)}%</p>
                        <p class="text-xs text-gray-400">${result.details.sentenceVariation > 50 ? 'Tinggi (Manusia)' : 'Rendah (AI)'}</p>
                    </div>
                    
                    <div class="bg-gray-800/50 p-3 rounded border border-gray-600">
                        <p class="text-xs text-gray-500 uppercase mb-1">Repetisi Kata</p>
                        <p class="text-lg font-bold">${Math.round(result.details.repetitionScore)}%</p>
                        <p class="text-xs text-gray-400">${result.details.repetitionScore > 30 ? 'Tinggi (AI)' : 'Rendah (Manusia)'}</p>
                    </div>
                </div>
                
                <div class="mt-4 bg-gray-800/50 p-3 rounded border border-gray-600">
                    <p class="text-xs text-gray-500 uppercase mb-2 flex items-center">
                        <i class="fas fa-chart-bar mr-2"></i> Analisis Struktur:
                    </p>
                    <div class="text-sm text-gray-300">
                        <p>• Entropi Kata: ${Math.round(result.details.entropyScore)}% ${result.details.entropyScore > 60 ? '(Tinggi - Manusia)' : '(Rendah - AI)'}</p>
                        <p>• Struktur Formal: ${Math.round(result.details.structureScore)}% ${result.details.structureScore > 20 ? '(Tinggi - AI)' : '(Rendah - Manusia)'}</p>
                    </div>
                </div>
            </div>
        `;

        // Animate progress bar
        setTimeout(() => {
            const progressBar = refs.resultAI.querySelector('.progress-fill');
            if (progressBar) {
                progressBar.style.width = ${width}%;
            }
        }, 100);
    };

    /* =========================================
       PUBLIC API FUNCTIONS
       ========================================= */

    // Hoax analysis function
    window.analisisHoax = function() {
        const text = refs.inputHoax.value;
        
        if (!text.trim()) {
            alert("Mohon masukkan teks untuk dianalisis!");
            return;
        }
        
        if (text.length > 5000) {
            alert("Teks terlalu panjang! Maksimal 5000 karakter.");
            return;
        }
        
        showLoading();
        
        // Simulate processing time for better UX
        setTimeout(() => {
            const result = hoaxEngine.analyze(text);
            hideLoading();
            renderHoaxResult(result);
            refs.resultHoax.classList.remove('hidden');
        }, 800);
    };

    // AI analysis function
    window.analisisAI = function() {
        const text = refs.inputAI.value;
        
        if (!text.trim()) {
            alert("Mohon masukkan teks untuk dianalisis!");
            return;
        }
        
        if (text.length > 5000) {
            alert("Teks terlalu panjang! Maksimal 5000 karakter.");
            return;
        }
        
        showLoading();
        
        // Simulate processing time for better UX
        setTimeout(() => {
            const result = aiEngine.analyze(text);
            hideLoading();
            renderAIResult(result);
            refs.resultAI.classList.remove('hidden');
        }, 1000);
    };

    // Mode switching function
    window.switchMode = (mode) => {
        const pHoax = document.getElementById('panelHoax');
        const pAI = document.getElementById('panelAI');
        const btnHoax = document.getElementById('tabHoax');
        const btnAI = document.getElementById('tabAI');

        if (mode === 'hoax') {
            pHoax.classList.remove('hidden');
            pAI.classList.add('hidden');
            
            btnHoax.classList.add('tab-active', 'text-blue-400');
            btnAI.classList.remove('tab-active', 'text-blue-400');
            btnAI.classList.add('text-gray-400');
        } else {
            pHoax.classList.add('hidden');
            pAI.classList.remove('hidden');
            
            btnAI.classList.add('tab-active', 'text-purple-400');
            btnHoax.classList.remove('tab-active', 'text-purple-400');
            btnHoax.classList.add('text-gray-400');
        }
    };

    // Initialize with hoax mode
    window.switchMode('hoax');
});