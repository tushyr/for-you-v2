/**
 * Sync Control UI - Beautiful sync interface with personality
 */

class SyncControl {
    constructor() {
        this.syncInstance = null;
        this.syncStatus = null;
        this.isVisible = false;
        this.initializeUI();
    }

    async initializeUI() {
        // Wait for Google Drive sync to be available
        await this.waitForSyncInstance();
        
        this.createSyncButton();
        this.createSyncModal();
        this.setupEventListeners();
        this.updateSyncStatus();
        
        // Update status every 30 seconds
        setInterval(() => this.updateSyncStatus(), 30000);
    }

    async waitForSyncInstance() {
        return new Promise((resolve) => {
            const checkSync = () => {
                if (window.googleDriveSync) {
                    this.syncInstance = window.googleDriveSync;
                    resolve();
                } else {
                    setTimeout(checkSync, 100);
                }
            };
            checkSync();
        });
    }

    createSyncButton() {
        // Add sync button to the top UI area
        const topButtonsContainer = document.querySelector('.fixed.top-2.right-2');
        if (!topButtonsContainer) return;

        const syncButton = document.createElement('button');
        syncButton.id = 'sync-control-btn';
        syncButton.className = 'ui-button text-gray-800 dark:text-gray-200 hover:bg-gray-500/20 dark:hover:bg-white/20 focus:outline-none rounded-lg transition-colors ml-1 sm:ml-2';
        syncButton.title = 'Sync with Google Drive';
        syncButton.innerHTML = `
            <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            <div id="sync-status-dot" class="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-gray-400 hidden"></div>
        `;

        topButtonsContainer.appendChild(syncButton);
    }

    createSyncModal() {
        const modal = document.createElement('div');
        modal.id = 'sync-modal';
        modal.className = 'modal hidden fixed inset-0 flex items-center justify-center z-50 p-2 sm:p-4';
        modal.innerHTML = `
            <div class="glass-ui rounded-2xl shadow-2xl modal-content max-w-md w-full p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-100 font-handwriting">
                        Cloud Sync ☁️
                    </h3>
                    <button id="close-sync-modal" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-xl">
                        ×
                    </button>
                </div>

                <!-- Sync Status -->
                <div id="sync-status-section" class="mb-6">
                    <div class="flex items-center justify-between p-3 bg-white/20 dark:bg-black/20 rounded-lg">
                        <div class="flex items-center space-x-3">
                            <div id="sync-connection-indicator" class="w-3 h-3 rounded-full bg-gray-400"></div>
                            <div>
                                <div id="sync-status-text" class="text-sm font-medium text-gray-800 dark:text-gray-100">
                                    Checking connection...
                                </div>
                                <div id="sync-last-time" class="text-xs text-gray-600 dark:text-gray-400">
                                    Last sync: Never
                                </div>
                            </div>
                        </div>
                        <div id="sync-loading" class="hidden">
                            <svg class="animate-spin h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                    </div>
                </div>

                <!-- Actions -->
                <div class="space-y-3">
                    <!-- Seamless Sync Info -->
                    <div id="seamless-info" class="p-3 bg-gradient-to-r from-green-100/50 to-blue-100/50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg border border-white/30 mb-3">
                        <div class="text-center">
                            <div class="text-lg mb-1">✨ No Login Required!</div>
                            <div class="text-xs text-gray-700 dark:text-gray-300">
                                Your data syncs automatically across tabs and devices using seamless technology
                            </div>
                        </div>
                    </div>

                    <!-- Sync Actions -->
                    <div id="sync-actions" class="hidden space-y-2">
                        <button id="sync-manual-btn" class="w-full p-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors">
                            🔄 Manual Sync Now
                        </button>
                        <button id="sync-force-btn" class="w-full p-3 bg-purple-500 hover:bg-purple-600 text-white font-medium rounded-lg transition-colors">
                            ⚡ Force Full Resync
                        </button>
                        <div class="text-xs text-gray-600 dark:text-gray-400 text-center mt-2">
                            Auto-sync runs every 5 minutes in the background
                        </div>
                    </div>

                    <!-- Advanced Actions -->
                    <details class="border-t border-white/20 pt-3">
                        <summary class="text-sm text-gray-600 dark:text-gray-400 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200">
                            Advanced Options
                        </summary>
                        <div class="mt-3 space-y-2">
                            <button id="sync-export-btn" class="w-full p-2 text-sm bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors">
                                💾 Export Data
                            </button>
                            <button id="sync-signout-btn" class="w-full p-2 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors hidden">
                                🚪 Sign Out
                            </button>
                        </div>
                    </details>
                </div>

                <!-- Personality Message Area -->
                <div id="sync-personality-area" class="mt-4 p-3 bg-gradient-to-r from-blue-100/50 to-purple-100/50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-white/30 hidden">
                    <div class="text-xs text-gray-700 dark:text-gray-300 text-center" id="sync-personality-text">
                        <!-- Personality messages appear here -->
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    setupEventListeners() {
        // Modal controls
        document.getElementById('sync-control-btn').addEventListener('click', () => this.showModal());
        document.getElementById('close-sync-modal').addEventListener('click', () => this.hideModal());
        
        // Seamless sync actions
        document.getElementById('sync-manual-btn').addEventListener('click', () => this.handleManualSync());
        document.getElementById('sync-force-btn').addEventListener('click', () => this.handleForceSync());
        document.getElementById('sync-export-btn').addEventListener('click', () => this.handleExport());

        // Close modal on background click
        document.getElementById('sync-modal').addEventListener('click', (e) => {
            if (e.target.id === 'sync-modal') {
                this.hideModal();
            }
        });

        // Listen for data sync events
        window.addEventListener('data-synced', () => {
            this.updateSyncStatus();
            this.showPersonalityMessage("Your data just got synchronized across the multiverse! ✨", 3000);
        });
    }

    showModal() {
        this.updateSyncStatus();
        const modal = document.getElementById('sync-modal');
        modal.classList.remove('hidden');
        setTimeout(() => modal.classList.add('visible'), 10);
        this.isVisible = true;
    }

    hideModal() {
        const modal = document.getElementById('sync-modal');
        modal.classList.remove('visible');
        setTimeout(() => modal.classList.add('hidden'), 400);
        this.isVisible = false;
    }

    updateSyncStatus() {
        if (!this.syncInstance) return;

        const status = this.syncInstance.getSyncStatus();
        
        // Update status indicator
        const indicator = document.getElementById('sync-connection-indicator');
        const statusText = document.getElementById('sync-status-text');
        const lastTimeText = document.getElementById('sync-last-time');
        const statusDot = document.getElementById('sync-status-dot');

        if (status.isReady) {
            indicator.className = 'w-3 h-3 rounded-full bg-green-400';
            statusText.textContent = 'Seamless sync active - no login required!';
            statusDot.className = 'absolute -top-1 -right-1 w-3 h-3 rounded-full bg-green-400';
            
            // Show seamless sync actions
            document.getElementById('sync-signin-btn').classList.add('hidden');
            document.getElementById('sync-actions').classList.remove('hidden');
            document.getElementById('sync-signout-btn').classList.add('hidden');
        } else if (status.isInitialized) {
            indicator.className = 'w-3 h-3 rounded-full bg-blue-400';
            statusText.textContent = 'Setting up seamless sync...';
            statusDot.className = 'absolute -top-1 -right-1 w-3 h-3 rounded-full bg-blue-400';
            
            // Hide auth-based controls
            document.getElementById('sync-signin-btn').classList.add('hidden');
            document.getElementById('sync-actions').classList.add('hidden');
            document.getElementById('sync-signout-btn').classList.add('hidden');
        } else {
            indicator.className = 'w-3 h-3 rounded-full bg-gray-400';
            statusText.textContent = 'Initializing sync system...';
            statusDot.className = 'absolute -top-1 -right-1 w-3 h-3 rounded-full bg-gray-400 hidden';
        }

        lastTimeText.textContent = `Last sync: ${status.lastSyncFormatted || 'Never'}`;
        this.syncStatus = status;
    }

    showLoading(show = true) {
        const loading = document.getElementById('sync-loading');
        if (show) {
            loading.classList.remove('hidden');
        } else {
            loading.classList.add('hidden');
        }
    }

    showPersonalityMessage(message, duration = 5000) {
        const area = document.getElementById('sync-personality-area');
        const text = document.getElementById('sync-personality-text');
        
        if (!area || !text) return;

        text.textContent = message;
        area.classList.remove('hidden');
        
        setTimeout(() => {
            area.classList.add('hidden');
        }, duration);
    }

    async handleManualSync() {
        this.showLoading(true);
        
        try {
            await this.syncInstance.manualSync();
            this.updateSyncStatus();
            this.showPersonalityMessage("Manual sync complete! Your data is looking fresh ✨", 3000);
        } catch (error) {
            console.error('Manual sync failed:', error);
        } finally {
            this.showLoading(false);
        }
    }

    async handleForceSync() {
        this.showLoading(true);
        
        try {
            await this.syncInstance.forceFullSync();
            this.updateSyncStatus();
            this.showPersonalityMessage("Force sync complete! Everything's perfectly aligned now 🎯", 4000);
        } catch (error) {
            console.error('Force sync failed:', error);
        } finally {
            this.showLoading(false);
        }
    }

    async handleExport() {
        try {
            await this.syncInstance.exportData();
            this.showPersonalityMessage("Data exported successfully! Your memories are saved locally too 💾", 3000);
        } catch (error) {
            console.error('Export failed:', error);
        }
    }

    async handleSignOut() {
        try {
            await this.syncInstance.signOut();
            this.updateSyncStatus();
            this.showPersonalityMessage("Signed out successfully - your local vibes remain intact ✌️", 3000);
        } catch (error) {
            console.error('Sign out failed:', error);
        }
    }

    // Public method to trigger sync from external code
    async triggerSync() {
        if (!this.syncInstance?.isAuthenticated) {
            this.showModal();
            return;
        }

        return await this.handleFullSync();
    }

    // Get current sync status for external use
    getSyncStatus() {
        return this.syncStatus;
    }
}

// Initialize sync control when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.syncControl = new SyncControl();
    });
} else {
    window.syncControl = new SyncControl();
}

export default SyncControl;
