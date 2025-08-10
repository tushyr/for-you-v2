/**
 * Avatar Management System
 * Handles one-time avatar selection and user identity
 */

class AvatarManager {
    constructor() {
        this.selectedAvatar = null;
        this.availableAvatars = [];
        this.isInitialized = false;
        
        this.init();
    }

    async init() {
        // Load existing avatar selection
        this.loadSelectedAvatar();
        
        // Discover available avatars
        await this.discoverAvatars();
        
        this.isInitialized = true;
        console.log('🎭 Avatar Manager initialized');
    }

    /**
     * Discover available avatar images
     */
    async discoverAvatars() {
        // List of known avatar files (simplified names for better compatibility)
        const knownAvatars = [
            '_ (1).jpeg',
            '#Cat_#Sherlock.jpeg',
            'Funny reaction pictures - Memes.jpeg',
            'Hello_.jpeg',
            'Oil-lander.jpeg',
            'plankton tiktok meme.jpeg',
            'sigma_.jpeg',
            'srk.jpeg'
        ];

        // Create available avatars list with fallback
        this.availableAvatars = [];
        
        for (const avatar of knownAvatars) {
            this.availableAvatars.push({
                filename: avatar,
                path: `resources/avatar/${encodeURIComponent(avatar)}`,
                name: this.getDisplayName(avatar)
            });
        }

        // Test availability asynchronously (non-blocking)
        this.testAvatarAvailability();

        console.log(`🎭 Configured ${this.availableAvatars.length} avatars (testing availability...)`);
    }

    /**
     * Test avatar availability (non-blocking)
     */
    async testAvatarAvailability() {
        const workingAvatars = [];
        
        for (const avatar of this.availableAvatars) {
            try {
                const response = await fetch(avatar.path, { method: 'HEAD' });
                if (response.ok) {
                    workingAvatars.push(avatar);
                } else {
                    console.debug(`Avatar not accessible: ${avatar.filename}`);
                }
            } catch (error) {
                console.debug(`Avatar failed test: ${avatar.filename}`, error);
            }
        }

        if (workingAvatars.length > 0) {
            this.availableAvatars = workingAvatars;
            console.log(`🎭 Verified ${workingAvatars.length} working avatars`);
        } else {
            console.warn(`⚠️ No avatars could be verified, keeping all ${this.availableAvatars.length} configured`);
        }
    }

    /**
     * Get display name from filename
     */
    getDisplayName(filename) {
        const name = filename.replace(/\.(jpeg|jpg|png|gif)$/i, '');
        
        // Clean up special characters and make more readable
        return name
            .replace(/[#_]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .slice(0, 3) // Take first 3 words
            .join(' ') || 'Avatar';
    }

    /**
     * Load selected avatar from storage
     */
    loadSelectedAvatar() {
        const saved = localStorage.getItem('selected_avatar');
        if (saved) {
            try {
                this.selectedAvatar = JSON.parse(saved);
                console.log('🎭 Loaded existing avatar:', this.selectedAvatar.name);
            } catch (error) {
                console.error('Failed to load avatar:', error);
                this.selectedAvatar = null;
            }
        }
    }

    /**
     * Save selected avatar to storage
     */
    saveSelectedAvatar() {
        if (this.selectedAvatar) {
            localStorage.setItem('selected_avatar', JSON.stringify(this.selectedAvatar));
            console.log('🎭 Avatar saved:', this.selectedAvatar.name);
        }
    }

    /**
     * Check if user has selected an avatar
     */
    hasSelectedAvatar() {
        return this.selectedAvatar !== null;
    }

    /**
     * Get current avatar info
     */
    getCurrentAvatar() {
        return this.selectedAvatar;
    }

    /**
     * Set selected avatar (one-time selection)
     */
    selectAvatar(avatar) {
        if (this.hasSelectedAvatar()) {
            console.warn('🎭 Avatar already selected. Cannot change.');
            return false;
        }

        this.selectedAvatar = avatar;
        this.saveSelectedAvatar();
        
        // Emit avatar selected event
        window.dispatchEvent(new CustomEvent('avatar-selected', {
            detail: avatar
        }));

        console.log('🎭 Avatar selected:', avatar.name);
        return true;
    }

    /**
     * Get available avatars for selection
     */
    getAvailableAvatars() {
        return this.availableAvatars;
    }

    /**
     * Create avatar selection modal
     */
    createAvatarSelectionModal() {
        if (this.hasSelectedAvatar()) {
            console.log('🎭 Avatar already selected');
            return null;
        }

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4';
        modal.onclick = (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        };

        modal.innerHTML = `
            <div class="glass-ui rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                <div class="text-center mb-6">
                    <h3 class="text-2xl font-semibold text-gray-800 dark:text-gray-100 font-handwriting mb-2">
                        Choose Your Avatar 🎭
                    </h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400">
                        Select an avatar to represent you. This choice is permanent and will appear on all your messages, letters, and journal entries.
                    </p>
                </div>
                
                <div id="avatar-grid" class="grid grid-cols-3 gap-4 mb-6">
                    ${this.availableAvatars.length > 0 ? this.availableAvatars.map(avatar => `
                        <div class="avatar-option cursor-pointer group" data-avatar='${JSON.stringify(avatar)}'>
                            <div class="relative">
                                <img 
                                    src="${avatar.path}" 
                                    alt="${avatar.name}"
                                    class="w-20 h-20 rounded-full object-cover border-4 border-transparent group-hover:border-blue-400 transition-all duration-300 group-hover:scale-110"
                                    onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iNDAiIGN5PSI0MCIgcj0iNDAiIGZpbGw9IiNFNUU3RUIiLz4KPHN2ZyB4PSIyNCIgeT0iMjQiIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIj4KPHA+VGhpcyBhdmF0YXIgY291bGQgbm90IGJlIGxvYWRlZDwvcD4KPHN2Zz4KPC9zdmc+Cg=='"
                                />
                                <div class="absolute inset-0 bg-blue-500 bg-opacity-0 group-hover:bg-opacity-20 rounded-full transition-all duration-300"></div>
                            </div>
                            <p class="text-xs text-center mt-2 text-gray-600 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-gray-200 truncate">
                                ${avatar.name}
                            </p>
                        </div>
                    `).join('') : `
                        <div class="col-span-3 text-center py-8">
                            <div class="text-4xl mb-4">🎭</div>
                            <p class="text-gray-600">No avatars available</p>
                            <p class="text-xs text-gray-500 mt-2">Check that avatar files are in resources/avatar/ folder</p>
                        </div>
                    `}
                </div>
                
                <div class="text-center">
                    <button id="cancel-avatar" class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors">
                        Skip for now
                    </button>
                </div>
            </div>
        `;

        // Add event listeners
        modal.querySelectorAll('.avatar-option').forEach(option => {
            option.addEventListener('click', () => {
                const avatarData = JSON.parse(option.dataset.avatar);
                if (this.selectAvatar(avatarData)) {
                    modal.remove();
                    this.showSuccessMessage(avatarData);
                }
            });
        });

        modal.querySelector('#cancel-avatar').addEventListener('click', () => {
            modal.remove();
        });

        return modal;
    }

    /**
     * Show avatar in small circular format
     */
    createAvatarDisplay(size = 'small') {
        if (!this.selectedAvatar) return null;

        const sizes = {
            tiny: 'w-6 h-6',
            small: 'w-8 h-8', 
            medium: 'w-12 h-12',
            large: 'w-16 h-16'
        };

        const avatarEl = document.createElement('div');
        avatarEl.className = `${sizes[size]} rounded-full overflow-hidden border-2 border-white shadow-lg inline-block`;
        avatarEl.innerHTML = `
            <img 
                src="${this.selectedAvatar.path}" 
                alt="${this.selectedAvatar.name}"
                class="w-full h-full object-cover"
                title="${this.selectedAvatar.name}"
            />
        `;

        return avatarEl;
    }

    /**
     * Show success message after avatar selection
     */
    showSuccessMessage(avatar) {
        if (window.showNotification) {
            window.showNotification(
                `Perfect! You've chosen "${avatar.name}" as your avatar. This will appear on all your writings! 🎭✨`,
                'success',
                5000
            );
        }
    }

    /**
     * Prompt user to select avatar if not done
     */
    promptAvatarSelection() {
        if (!this.hasSelectedAvatar() && this.isInitialized) {
            const modal = this.createAvatarSelectionModal();
            if (modal) {
                document.body.appendChild(modal);
                return true;
            }
        }
        return false;
    }

    /**
     * Reset avatar selection (for testing/admin)
     */
    resetAvatar() {
        if (confirm('Are you sure you want to reset your avatar? This will allow you to choose a new one.')) {
            this.selectedAvatar = null;
            localStorage.removeItem('selected_avatar');
            console.log('🎭 Avatar reset');
            
            window.dispatchEvent(new CustomEvent('avatar-reset'));
            return true;
        }
        return false;
    }

    /**
     * Get avatar HTML for embedding in writing interfaces
     */
    getAvatarHTML(size = 'small') {
        if (!this.selectedAvatar) return '';
        
        const sizes = {
            tiny: 'w-6 h-6',
            small: 'w-8 h-8',
            medium: 'w-12 h-12', 
            large: 'w-16 h-16'
        };

        return `
            <div class="${sizes[size]} rounded-full overflow-hidden border-2 border-white shadow-lg inline-block">
                <img 
                    src="${this.selectedAvatar.path}" 
                    alt="${this.selectedAvatar.name}"
                    class="w-full h-full object-cover"
                    title="${this.selectedAvatar.name}"
                />
            </div>
        `;
    }
}

// Initialize avatar manager
const avatarManager = new AvatarManager();

// Make globally available
window.avatarManager = avatarManager;

// Emit ready event when DOM is ready
function emitAvatarManagerReady() {
    window.dispatchEvent(new CustomEvent('avatar-manager-ready', {
        detail: avatarManager
    }));
    console.log('🎭 Avatar manager emitted ready event');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', emitAvatarManagerReady);
} else {
    // DOM already loaded
    setTimeout(emitAvatarManagerReady, 100);
}

export default AvatarManager;
