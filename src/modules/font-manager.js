/**
 * Enhanced Font Management System
 * Manages handwriting fonts and web fonts for messages, letters, and journal
 */

class FontManager {
    constructor() {
        this.handwritingFonts = [];
        this.webFonts = [];
        this.loadedFonts = new Set();
        this.currentFont = 'Caveat'; // Default font
        
        this.init();
    }

    async init() {
        await this.discoverHandwritingFonts();
        this.initializeWebFonts();
        this.loadSavedFont();
        
        console.log('✍️ Font Manager initialized');
    }

    /**
     * Discover available handwriting fonts (now using Google Fonts only)
     */
    async discoverHandwritingFonts() {
        // No local handwriting fonts - using Google Fonts instead
        this.handwritingFonts = [];
        console.log(`✍️ Using Google Fonts for handwriting - no local fonts loaded`);
    }

    /**
     * Initialize web fonts collection
     */
    initializeWebFonts() {
        this.webFonts = [
            {
                name: 'Caveat',
                family: 'Caveat, cursive',
                category: 'handwriting',
                preview: 'Beautiful handwritten style',
                googleFont: true,
                weight: ['400', '700']
            },
            {
                name: 'Pacifico',
                family: 'Pacifico, cursive',
                category: 'fun',
                preview: 'Playful and friendly',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Dancing Script',
                family: 'Dancing Script, cursive',
                category: 'elegant',
                preview: 'Elegant dancing letters',
                googleFont: true,
                weight: ['400', '700']
            },
            {
                name: 'Indie Flower',
                family: 'Indie Flower, cursive',
                category: 'casual',
                preview: 'Relaxed handwriting style',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Kalam',
                family: 'Kalam, cursive',
                category: 'friendly',
                preview: 'Warm and approachable',
                googleFont: true,
                weight: ['300', '400', '700']
            },
            {
                name: 'Patrick Hand',
                family: 'Patrick Hand, cursive',
                category: 'casual',
                preview: 'Natural handwriting feel',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Satisfy',
                family: 'Satisfy, cursive',
                category: 'script',
                preview: 'Flowing script style',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Shadows Into Light',
                family: 'Shadows Into Light, cursive',
                category: 'playful',
                preview: 'Light and airy feeling',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Amatic SC',
                family: 'Amatic SC, cursive',
                category: 'hand-drawn',
                preview: 'Hand-drawn marker style',
                googleFont: true,
                weight: ['400', '700']
            },
            {
                name: 'Comic Neue',
                family: 'Comic Neue, cursive',
                category: 'comic',
                preview: 'Modern comic book style',
                googleFont: true,
                weight: ['300', '400', '700']
            },
            {
                name: 'Great Vibes',
                family: 'Great Vibes, cursive',
                category: 'elegant',
                preview: 'Luxurious script writing',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Handlee',
                family: 'Handlee, cursive',
                category: 'handwriting',
                preview: 'Friendly handwritten notes',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Marck Script',
                family: 'Marck Script, cursive',
                category: 'script',
                preview: 'Stylish marker writing',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Permanent Marker',
                family: 'Permanent Marker, cursive',
                category: 'bold',
                preview: 'Bold marker style',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Courgette',
                family: 'Courgette, cursive',
                category: 'elegant',
                preview: 'Sophisticated handwriting',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Loved by the King',
                family: 'Loved by the King, cursive',
                category: 'romantic',
                preview: 'Romantic love letters',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Allura',
                family: 'Allura, cursive',
                category: 'elegant',
                preview: 'Graceful calligraphy',
                googleFont: true,
                weight: ['400']
            },
            {
                name: 'Reenie Beanie',
                family: 'Reenie Beanie, cursive',
                category: 'casual',
                preview: 'Casual notebook writing',
                googleFont: true,
                weight: ['400']
            }
        ];

        console.log(`✍️ Loaded ${this.webFonts.length} beautiful web fonts`);
    }

    /**
     * Get font name from filename
     */
    getFontNameFromFile(filename) {
        return filename
            .replace(/\.ttf$/i, '')
            .replace(/QE/g, '') // Remove QE prefix
            .replace(/([A-Z])/g, ' $1') // Add spaces before capitals
            .trim()
            .replace(/\s+/g, ' ') // Clean up multiple spaces
            || 'Custom Font';
    }

    /**
     * Load Google Font dynamically
     */
    async loadGoogleFont(font) {
        if (this.loadedFonts.has(font.name)) {
            return true;
        }

        try {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font.name)}:wght@${font.weight.join(';')}&display=swap`;
            
            document.head.appendChild(link);
            
            // Wait for font to load
            await document.fonts.ready;
            
            this.loadedFonts.add(font.name);
            console.log(`✅ Loaded Google Font: ${font.name}`);
            return true;
        } catch (error) {
            console.error(`Failed to load Google Font: ${font.name}`, error);
            return false;
        }
    }

    /**
     * Load custom handwriting font
     */
    async loadHandwritingFont(font) {
        if (this.loadedFonts.has(font.name)) {
            return true;
        }

        try {
            const fontFace = new FontFace(font.name, `url(${font.path})`);
            await fontFace.load();
            document.fonts.add(fontFace);
            
            this.loadedFonts.add(font.name);
            console.log(`✅ Loaded handwriting font: ${font.name}`);
            return true;
        } catch (error) {
            console.error(`Failed to load handwriting font: ${font.name}`, error);
            return false;
        }
    }

    /**
     * Get all available fonts
     */
    getAllFonts() {
        return [
            ...this.webFonts,
            ...this.handwritingFonts
        ];
    }

    /**
     * Get fonts by category
     */
    getFontsByCategory() {
        const categories = {};
        const allFonts = this.getAllFonts();

        allFonts.forEach(font => {
            const category = font.category || 'other';
            if (!categories[category]) {
                categories[category] = [];
            }
            categories[category].push(font);
        });

        return categories;
    }

    /**
     * Set current font
     */
    async setFont(fontName) {
        const font = this.getAllFonts().find(f => f.name === fontName);
        if (!font) {
            console.error(`Font not found: ${fontName}`);
            return false;
        }

        // Load the font if needed
        let loaded = false;
        if (font.googleFont) {
            loaded = await this.loadGoogleFont(font);
        } else if (font.category === 'handwriting') {
            loaded = await this.loadHandwritingFont(font);
        } else {
            loaded = true; // System fonts
        }

        if (loaded) {
            this.currentFont = fontName;
            this.saveCurrentFont();
            
            // Apply font to writing areas
            this.applyFontToWritingAreas(font);
            
            // Emit font change event
            window.dispatchEvent(new CustomEvent('font-changed', {
                detail: { font, fontName }
            }));

            console.log(`✍️ Font changed to: ${fontName}`);
            return true;
        }

        return false;
    }

    /**
     * Apply font to writing areas
     */
    applyFontToWritingAreas(font) {
        const selectors = [
            '#letter-textarea',
            '#bottle-textarea', 
            '#journal-textarea',
            '.writing-area',
            '.message-content',
            '.letter-content'
        ];

        selectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (font.googleFont || font.category === 'handwriting') {
                    element.style.fontFamily = font.family || font.name;
                } else {
                    element.style.fontFamily = font.name;
                }
            });
        });
    }

    /**
     * Create font selection modal
     */
    createFontSelectionModal() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.onclick = (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        };

        const categories = this.getFontsByCategory();

        modal.innerHTML = `
            <div class="glass-ui rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-2xl font-semibold text-gray-800 dark:text-gray-100 font-handwriting">
                        Choose Your Writing Font ✍️
                    </h3>
                    <button id="close-font-modal" class="text-gray-500 hover:text-gray-700 text-2xl">×</button>
                </div>
                
                <div class="mb-4">
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Select a font that matches your writing style. This will be used for all your messages, letters, and journal entries.
                    </p>
                    
                    <div class="flex flex-wrap gap-2 mb-4">
                        ${Object.keys(categories).map(category => `
                            <button class="category-filter px-3 py-1 text-xs bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-blue-200 dark:hover:bg-blue-600 transition-colors" data-category="${category}">
                                ${category.charAt(0).toUpperCase() + category.slice(1)}
                            </button>
                        `).join('')}
                        <button class="category-filter px-3 py-1 text-xs bg-blue-200 dark:bg-blue-600 rounded-full" data-category="all">
                            All Fonts
                        </button>
                    </div>
                </div>
                
                <div id="font-list" class="space-y-3 max-h-96 overflow-y-auto">
                    ${this.getAllFonts().map(font => `
                        <div class="font-option cursor-pointer p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors" 
                             data-font='${JSON.stringify(font)}' data-category="${font.category}">
                            <div class="flex items-center justify-between">
                                <div class="flex-1">
                                    <h4 class="font-medium text-gray-800 dark:text-gray-100 mb-1">${font.name}</h4>
                                    <p class="text-sm text-gray-600 dark:text-gray-400 font-preview" 
                                       style="font-family: ${font.family || font.name};">
                                        ${font.preview}
                                    </p>
                                </div>
                                <div class="ml-4">
                                    <span class="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-600 rounded">${font.category}</span>
                                    ${font.googleFont ? '<span class="ml-2 text-xs text-blue-500">📦</span>' : ''}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="mt-6 text-center">
                    <p class="text-xs text-gray-500 dark:text-gray-400">
                        Current font: <span class="font-semibold">${this.currentFont}</span>
                    </p>
                </div>
            </div>
        `;

        // Add event listeners
        modal.querySelector('#close-font-modal').addEventListener('click', () => {
            modal.remove();
        });

        // Category filters
        modal.querySelectorAll('.category-filter').forEach(button => {
            button.addEventListener('click', () => {
                const category = button.dataset.category;
                const fontOptions = modal.querySelectorAll('.font-option');
                
                // Update active button
                modal.querySelectorAll('.category-filter').forEach(b => {
                    b.classList.remove('bg-blue-200', 'dark:bg-blue-600');
                    b.classList.add('bg-gray-200', 'dark:bg-gray-700');
                });
                button.classList.remove('bg-gray-200', 'dark:bg-gray-700');
                button.classList.add('bg-blue-200', 'dark:bg-blue-600');
                
                // Filter fonts
                fontOptions.forEach(option => {
                    if (category === 'all' || option.dataset.category === category) {
                        option.style.display = '';
                    } else {
                        option.style.display = 'none';
                    }
                });
            });
        });

        // Font selection
        modal.querySelectorAll('.font-option').forEach(option => {
            option.addEventListener('click', async () => {
                const font = JSON.parse(option.dataset.font);
                
                // Show loading state
                option.style.opacity = '0.5';
                option.style.pointerEvents = 'none';
                
                const success = await this.setFont(font.name);
                if (success) {
                    modal.remove();
                    if (window.showNotification) {
                        window.showNotification(`Font changed to "${font.name}"! ✍️`, 'success', 3000);
                    }
                } else {
                    option.style.opacity = '1';
                    option.style.pointerEvents = 'auto';
                    if (window.showNotification) {
                        window.showNotification(`Failed to load font "${font.name}"`, 'error', 3000);
                    }
                }
            });
        });

        return modal;
    }

    /**
     * Save current font to storage
     */
    saveCurrentFont() {
        localStorage.setItem('selected_font', this.currentFont);
    }

    /**
     * Load saved font from storage
     */
    loadSavedFont() {
        const saved = localStorage.getItem('selected_font');
        if (saved) {
            this.setFont(saved);
        }
    }

    /**
     * Get current font info
     */
    getCurrentFont() {
        return this.getAllFonts().find(f => f.name === this.currentFont);
    }

    /**
     * Show font selection modal
     */
    showFontSelector() {
        const modal = this.createFontSelectionModal();
        document.body.appendChild(modal);
    }
}

// Initialize font manager
const fontManager = new FontManager();

// Make globally available
window.fontManager = fontManager;

// Emit ready event when DOM is ready
function emitFontManagerReady() {
    window.dispatchEvent(new CustomEvent('font-manager-ready', {
        detail: fontManager
    }));
    console.log('✍️ Font manager emitted ready event');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', emitFontManagerReady);
} else {
    // DOM already loaded
    setTimeout(emitFontManagerReady, 100);
}

export default FontManager;
