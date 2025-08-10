/**
 * Journal Management System
 * Handles personal journal entries with avatar and font integration
 */

class JournalManager {
    constructor() {
        this.journals = [];
        this.currentEntry = null;
        this.isInitialized = false;
        
        this.init();
    }

    async init() {
        this.loadJournals();
        this.setupEventListeners();
        
        this.isInitialized = true;
        console.log('📔 Journal Manager initialized');
    }

    /**
     * Load journals from storage
     */
    loadJournals() {
        const saved = localStorage.getItem('journal_entries');
        if (saved) {
            try {
                this.journals = JSON.parse(saved);
                console.log(`📔 Loaded ${this.journals.length} journal entries`);
            } catch (error) {
                console.error('Failed to load journals:', error);
                this.journals = [];
            }
        }
    }

    /**
     * Save journals to storage
     */
    saveJournals() {
        try {
            localStorage.setItem('journal_entries', JSON.stringify(this.journals));
            
            // Trigger sync if available
            if (window.googleDriveSync && window.googleDriveSync.isReady) {
                window.googleDriveSync.manualSync();
            }
            
            console.log('📔 Journals saved');
        } catch (error) {
            console.error('Failed to save journals:', error);
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Listen for font changes
        window.addEventListener('font-changed', (e) => {
            this.updateActiveEntryFont(e.detail.font);
        });

        // Listen for avatar selection
        window.addEventListener('avatar-selected', (e) => {
            this.updateActiveEntryAvatar(e.detail);
        });
    }

    /**
     * Create new journal entry
     */
    createNewEntry() {
        const entry = {
            id: Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            title: '',
            content: '',
            createdAt: new Date().toISOString(),
            lastModifiedAt: new Date().toISOString(),
            mood: null,
            tags: [],
            font: window.fontManager ? window.fontManager.currentFont : 'Caveat',
            avatar: window.avatarManager ? window.avatarManager.getCurrentAvatar() : null,
            wordCount: 0,
            readingTime: 0
        };

        this.currentEntry = entry;
        return entry;
    }

    /**
     * Save journal entry
     */
    saveEntry(entryData) {
        if (!entryData.content.trim()) {
            console.log('📔 Empty entry, not saving');
            return false;
        }

        // Update metadata
        entryData.lastModifiedAt = new Date().toISOString();
        entryData.wordCount = this.calculateWordCount(entryData.content);
        entryData.readingTime = this.calculateReadingTime(entryData.content);

        // Add or update entry
        const existingIndex = this.journals.findIndex(j => j.id === entryData.id);
        if (existingIndex >= 0) {
            this.journals[existingIndex] = entryData;
        } else {
            this.journals.unshift(entryData); // Add to beginning
        }

        this.saveJournals();
        
        // Emit event
        window.dispatchEvent(new CustomEvent('journal-saved', {
            detail: entryData
        }));

        console.log('📔 Journal entry saved:', entryData.title || 'Untitled');
        return true;
    }

    /**
     * Delete journal entry
     */
    deleteEntry(entryId) {
        const index = this.journals.findIndex(j => j.id === entryId);
        if (index >= 0) {
            const deleted = this.journals.splice(index, 1)[0];
            this.saveJournals();
            
            window.dispatchEvent(new CustomEvent('journal-deleted', {
                detail: deleted
            }));

            console.log('📔 Journal entry deleted');
            return true;
        }
        return false;
    }

    /**
     * Get all journal entries
     */
    getAllEntries() {
        return [...this.journals].sort((a, b) => 
            new Date(b.lastModifiedAt) - new Date(a.lastModifiedAt)
        );
    }

    /**
     * Search journal entries
     */
    searchEntries(query) {
        const searchTerm = query.toLowerCase();
        return this.journals.filter(entry => 
            entry.title.toLowerCase().includes(searchTerm) ||
            entry.content.toLowerCase().includes(searchTerm) ||
            entry.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }

    /**
     * Calculate word count
     */
    calculateWordCount(text) {
        return text.trim().split(/\s+/).filter(word => word.length > 0).length;
    }

    /**
     * Calculate reading time (average 200 words per minute)
     */
    calculateReadingTime(text) {
        const wordCount = this.calculateWordCount(text);
        return Math.ceil(wordCount / 200);
    }

    /**
     * Update active entry font
     */
    updateActiveEntryFont(font) {
        if (this.currentEntry) {
            this.currentEntry.font = font.name;
        }
    }

    /**
     * Update active entry avatar
     */
    updateActiveEntryAvatar(avatar) {
        if (this.currentEntry) {
            this.currentEntry.avatar = avatar;
        }
    }

    /**
     * Create journal writing interface
     */
    createJournalInterface() {
        const entry = this.createNewEntry();
        
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.onclick = (e) => {
            if (e.target === modal) {
                this.handleJournalClose(modal, entry);
            }
        };

        modal.innerHTML = `
            <div class="glass-ui rounded-2xl shadow-2xl max-w-4xl w-full h-[90vh] flex flex-col">
                <!-- Header -->
                <div class="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-600">
                    <div class="flex items-center space-x-3">
                        ${entry.avatar ? window.avatarManager.getAvatarHTML('medium') : ''}
                        <div>
                            <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-100 font-handwriting">
                                My Journal 📔
                            </h3>
                            <p class="text-xs text-gray-500 dark:text-gray-400">
                                ${new Date().toLocaleDateString()} • Private thoughts
                            </p>
                        </div>
                    </div>
                    
                    <div class="flex items-center space-x-2">
                        <button id="journal-font-btn" class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors" title="Change Font">
                            ✍️
                        </button>
                        <button id="journal-mood-btn" class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors" title="Set Mood">
                            😊
                        </button>
                        <button id="journal-close-btn" class="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors text-xl">
                            ×
                        </button>
                    </div>
                </div>

                <!-- Title Input -->
                <div class="p-4 border-b border-gray-200 dark:border-gray-600">
                    <input 
                        type="text" 
                        id="journal-title" 
                        placeholder="Give your entry a title..."
                        class="w-full text-lg font-semibold bg-transparent border-none outline-none text-gray-800 dark:text-gray-100 placeholder-gray-500"
                        maxlength="100"
                    />
                </div>

                <!-- Writing Area -->
                <div class="flex-1 p-4 overflow-hidden">
                    <textarea 
                        id="journal-textarea"
                        placeholder="Dear journal... What's on your mind today? Write freely about your thoughts, dreams, experiences, or anything you want to remember..."
                        class="w-full h-full resize-none border-none outline-none bg-transparent text-gray-800 dark:text-gray-100 placeholder-gray-500 leading-relaxed"
                        style="font-family: ${entry.font}, cursive; font-size: 16px; line-height: 1.6;"
                    ></textarea>
                </div>

                <!-- Footer -->
                <div class="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-600">
                    <div class="flex items-center space-x-4 text-xs text-gray-500">
                        <span id="word-count">0 words</span>
                        <span id="reading-time">0 min read</span>
                        <span id="current-mood" class="hidden"></span>
                    </div>
                    
                    <div class="flex space-x-2">
                        <button id="journal-save-btn" class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium">
                            Save Entry 💾
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Add event listeners
        this.setupJournalEventListeners(modal, entry);

        return modal;
    }

    /**
     * Setup event listeners for journal interface
     */
    setupJournalEventListeners(modal, entry) {
        const titleInput = modal.querySelector('#journal-title');
        const textarea = modal.querySelector('#journal-textarea');
        const wordCountEl = modal.querySelector('#word-count');
        const readingTimeEl = modal.querySelector('#reading-time');
        const saveBtn = modal.querySelector('#journal-save-btn');
        const closeBtn = modal.querySelector('#journal-close-btn');
        const fontBtn = modal.querySelector('#journal-font-btn');
        const moodBtn = modal.querySelector('#journal-mood-btn');

        // Auto-update stats
        const updateStats = () => {
            const content = textarea.value;
            const wordCount = this.calculateWordCount(content);
            const readingTime = this.calculateReadingTime(content);
            
            wordCountEl.textContent = `${wordCount} words`;
            readingTimeEl.textContent = `${readingTime} min read`;
            
            // Update entry
            entry.title = titleInput.value;
            entry.content = content;
            entry.wordCount = wordCount;
            entry.readingTime = readingTime;
        };

        titleInput.addEventListener('input', updateStats);
        textarea.addEventListener('input', updateStats);

        // Save button
        saveBtn.addEventListener('click', () => {
            if (this.saveEntry(entry)) {
                modal.remove();
                if (window.showNotification) {
                    window.showNotification('Journal entry saved! 📔✨', 'success', 3000);
                }
            }
        });

        // Close button
        closeBtn.addEventListener('click', () => {
            this.handleJournalClose(modal, entry);
        });

        // Font selector
        fontBtn.addEventListener('click', () => {
            if (window.fontManager) {
                window.fontManager.showFontSelector();
            }
        });

        // Mood selector
        moodBtn.addEventListener('click', () => {
            this.showMoodSelector(modal, entry);
        });

        // Auto-save every 30 seconds
        const autoSaveInterval = setInterval(() => {
            if (entry.content.trim()) {
                entry.title = titleInput.value;
                entry.content = textarea.value;
                this.saveEntry(entry);
                console.log('📔 Auto-saved journal entry');
            }
        }, 30000);

        // Clear interval when modal is removed
        const originalRemove = modal.remove;
        modal.remove = function() {
            clearInterval(autoSaveInterval);
            originalRemove.call(this);
        };

        // Focus on textarea
        setTimeout(() => textarea.focus(), 100);
    }

    /**
     * Handle journal close with save prompt
     */
    handleJournalClose(modal, entry) {
        const title = modal.querySelector('#journal-title').value;
        const content = modal.querySelector('#journal-textarea').value;
        
        if (content.trim() && !confirm('You have unsaved changes. Close without saving?')) {
            return;
        }
        
        if (content.trim()) {
            entry.title = title;
            entry.content = content;
            this.saveEntry(entry);
        }
        
        modal.remove();
    }

    /**
     * Show mood selector
     */
    showMoodSelector(parentModal, entry) {
        const moods = [
            { emoji: '😊', name: 'Happy', color: '#FFD700' },
            { emoji: '😢', name: 'Sad', color: '#87CEEB' },
            { emoji: '😡', name: 'Angry', color: '#FF6B6B' },
            { emoji: '😴', name: 'Tired', color: '#DDA0DD' },
            { emoji: '😍', name: 'Excited', color: '#FF69B4' },
            { emoji: '😰', name: 'Anxious', color: '#FFA500' },
            { emoji: '🤔', name: 'Thoughtful', color: '#20B2AA' },
            { emoji: '😎', name: 'Confident', color: '#32CD32' },
            { emoji: '🥰', name: 'Grateful', color: '#FFB6C1' },
            { emoji: '😐', name: 'Neutral', color: '#A9A9A9' }
        ];

        const moodModal = document.createElement('div');
        moodModal.className = 'fixed inset-0 bg-black bg-opacity-30 z-60 flex items-center justify-center p-4';
        moodModal.onclick = (e) => {
            if (e.target === moodModal) {
                moodModal.remove();
            }
        };

        moodModal.innerHTML = `
            <div class="glass-ui rounded-xl shadow-lg max-w-sm w-full p-4">
                <h4 class="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4 text-center font-handwriting">
                    How are you feeling? 💭
                </h4>
                <div class="grid grid-cols-5 gap-2">
                    ${moods.map(mood => `
                        <button class="mood-option p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 text-center group" 
                                data-mood='${JSON.stringify(mood)}'>
                            <div class="text-2xl mb-1">${mood.emoji}</div>
                            <div class="text-xs text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200">${mood.name}</div>
                        </button>
                    `).join('')}
                </div>
                <div class="text-center mt-4">
                    <button id="clear-mood" class="text-xs text-gray-500 hover:text-gray-700">Clear mood</button>
                </div>
            </div>
        `;

        // Add event listeners
        moodModal.querySelectorAll('.mood-option').forEach(btn => {
            btn.addEventListener('click', () => {
                const mood = JSON.parse(btn.dataset.mood);
                entry.mood = mood;
                
                // Update mood display in parent modal
                const moodDisplay = parentModal.querySelector('#current-mood');
                moodDisplay.innerHTML = `${mood.emoji} ${mood.name}`;
                moodDisplay.classList.remove('hidden');
                
                moodModal.remove();
                
                if (window.showNotification) {
                    window.showNotification(`Mood set to ${mood.emoji} ${mood.name}`, 'success', 2000);
                }
            });
        });

        moodModal.querySelector('#clear-mood').addEventListener('click', () => {
            entry.mood = null;
            parentModal.querySelector('#current-mood').classList.add('hidden');
            moodModal.remove();
        });

        document.body.appendChild(moodModal);
    }

    /**
     * Create journal entries list
     */
    createJournalList() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.onclick = (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        };

        const entries = this.getAllEntries();

        modal.innerHTML = `
            <div class="glass-ui rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
                <div class="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-600">
                    <h3 class="text-2xl font-semibold text-gray-800 dark:text-gray-100 font-handwriting">
                        My Journal 📔
                    </h3>
                    <div class="flex space-x-2">
                        <button id="new-journal-btn" class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors">
                            New Entry ✏️
                        </button>
                        <button id="close-journal-list" class="p-2 text-gray-600 hover:text-gray-800 text-xl">×</button>
                    </div>
                </div>
                
                <div class="p-4 border-b border-gray-200 dark:border-gray-600">
                    <input type="text" id="journal-search" placeholder="Search your journal..." 
                           class="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100">
                </div>
                
                <div class="flex-1 overflow-y-auto p-4">
                    <div id="journal-entries" class="space-y-3">
                        ${entries.length === 0 ? `
                            <div class="text-center py-12 text-gray-500 dark:text-gray-400">
                                <div class="text-6xl mb-4">📔</div>
                                <h4 class="text-lg font-semibold mb-2">No journal entries yet</h4>
                                <p class="text-sm">Start writing your first journal entry!</p>
                            </div>
                        ` : entries.map(entry => `
                            <div class="journal-entry-card p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                                 data-entry-id="${entry.id}">
                                <div class="flex items-start justify-between mb-2">
                                    <div class="flex items-center space-x-2">
                                        ${entry.avatar ? window.avatarManager.getAvatarHTML('small') : ''}
                                        <div>
                                            <h4 class="font-semibold text-gray-800 dark:text-gray-100 truncate">
                                                ${entry.title || 'Untitled Entry'}
                                            </h4>
                                            <p class="text-xs text-gray-500 dark:text-gray-400">
                                                ${new Date(entry.lastModifiedAt).toLocaleDateString()}
                                                ${entry.mood ? ` • ${entry.mood.emoji} ${entry.mood.name}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                    <div class="text-xs text-gray-500 flex flex-col items-end">
                                        <span>${entry.wordCount} words</span>
                                        <span>${entry.readingTime} min</span>
                                    </div>
                                </div>
                                <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                    ${entry.content.substring(0, 150)}${entry.content.length > 150 ? '...' : ''}
                                </p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        // Add event listeners
        modal.querySelector('#close-journal-list').addEventListener('click', () => modal.remove());
        
        modal.querySelector('#new-journal-btn').addEventListener('click', () => {
            modal.remove();
            this.showJournalInterface();
        });

        // Entry click handler
        modal.querySelectorAll('.journal-entry-card').forEach(card => {
            card.addEventListener('click', () => {
                const entryId = card.dataset.entryId;
                const entry = this.journals.find(j => j.id === entryId);
                if (entry) {
                    modal.remove();
                    this.editJournalEntry(entry);
                }
            });
        });

        // Search functionality
        const searchInput = modal.querySelector('#journal-search');
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value;
            const results = query ? this.searchEntries(query) : this.getAllEntries();
            this.updateJournalList(modal, results);
        });

        return modal;
    }

    /**
     * Update journal list with filtered results
     */
    updateJournalList(modal, entries) {
        const container = modal.querySelector('#journal-entries');
        
        if (entries.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8 text-gray-500 dark:text-gray-400">
                    <div class="text-4xl mb-2">🔍</div>
                    <p>No matching entries found</p>
                </div>
            `;
            return;
        }

        container.innerHTML = entries.map(entry => `
            <div class="journal-entry-card p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                 data-entry-id="${entry.id}">
                <div class="flex items-start justify-between mb-2">
                    <div class="flex items-center space-x-2">
                        ${entry.avatar ? window.avatarManager.getAvatarHTML('small') : ''}
                        <div>
                            <h4 class="font-semibold text-gray-800 dark:text-gray-100 truncate">
                                ${entry.title || 'Untitled Entry'}
                            </h4>
                            <p class="text-xs text-gray-500 dark:text-gray-400">
                                ${new Date(entry.lastModifiedAt).toLocaleDateString()}
                                ${entry.mood ? ` • ${entry.mood.emoji} ${entry.mood.name}` : ''}
                            </p>
                        </div>
                    </div>
                    <div class="text-xs text-gray-500 flex flex-col items-end">
                        <span>${entry.wordCount} words</span>
                        <span>${entry.readingTime} min</span>
                    </div>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                    ${entry.content.substring(0, 150)}${entry.content.length > 150 ? '...' : ''}
                </p>
            </div>
        `).join('');

        // Re-add click listeners
        container.querySelectorAll('.journal-entry-card').forEach(card => {
            card.addEventListener('click', () => {
                const entryId = card.dataset.entryId;
                const entry = this.journals.find(j => j.id === entryId);
                if (entry) {
                    modal.remove();
                    this.editJournalEntry(entry);
                }
            });
        });
    }

    /**
     * Edit existing journal entry
     */
    editJournalEntry(entry) {
        // Similar to createJournalInterface but with pre-filled data
        const modal = this.createJournalInterface();
        
        // Pre-fill the form
        setTimeout(() => {
            modal.querySelector('#journal-title').value = entry.title || '';
            modal.querySelector('#journal-textarea').value = entry.content || '';
            
            if (entry.mood) {
                const moodDisplay = modal.querySelector('#current-mood');
                moodDisplay.innerHTML = `${entry.mood.emoji} ${entry.mood.name}`;
                moodDisplay.classList.remove('hidden');
            }
            
            // Update current entry reference
            this.currentEntry = entry;
        }, 100);
        
        document.body.appendChild(modal);
    }

    /**
     * Show journal interface
     */
    showJournalInterface() {
        console.log('📔 showJournalInterface called');
        try {
            const modal = this.createJournalInterface();
            console.log('📔 Modal created:', modal);
            document.body.appendChild(modal);
            console.log('📔 Modal added to DOM');
        } catch (error) {
            console.error('📔 Error in showJournalInterface:', error);
        }
    }

    /**
     * Show journal list
     */
    showJournalList() {
        const modal = this.createJournalList();
        document.body.appendChild(modal);
    }
}

// Initialize journal manager
const journalManager = new JournalManager();

// Make globally available
window.journalManager = journalManager;

// Emit ready event when DOM is ready
function emitJournalManagerReady() {
    window.dispatchEvent(new CustomEvent('journal-manager-ready', {
        detail: journalManager
    }));
    console.log('📔 Journal manager emitted ready event');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', emitJournalManagerReady);
} else {
    // DOM already loaded
    setTimeout(emitJournalManagerReady, 100);
}

export default JournalManager;
