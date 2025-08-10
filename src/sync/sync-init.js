/**
 * Sync System Initialization Script
 * Ensures proper loading order and error handling for sync components
 */

class SyncInitializer {
    constructor() {
        this.initialized = false;
        this.components = {
            config: false,
            genzDict: false,
            seamlessSync: false,
            googleDriveSync: false,
            syncTester: false
        };
        this.errors = [];
    }

    async initialize() {
        console.log('🚀 Starting sync system initialization...');
        
        try {
            // Check for CONFIG
            if (typeof CONFIG !== 'undefined') {
                this.components.config = true;
                console.log('✅ CONFIG loaded');
            } else {
                this.errors.push('CONFIG not found');
                console.warn('⚠️ CONFIG not found - using defaults');
            }

            // Wait for other components to load
            await this.waitForGlobalComponents();
            
            // Initialize sync systems
            await this.initializeSyncSystems();
            
            this.initialized = true;
            console.log('✅ Sync system initialization complete');
            
            // Dispatch ready event
            window.dispatchEvent(new CustomEvent('sync-system-ready', {
                detail: { 
                    components: this.components,
                    errors: this.errors
                }
            }));
            
            return true;
        } catch (error) {
            console.error('❌ Sync system initialization failed:', error);
            this.errors.push(error.message);
            
            // Dispatch error event
            window.dispatchEvent(new CustomEvent('sync-system-error', {
                detail: { error: error.message, errors: this.errors }
            }));
            
            return false;
        }
    }

    async waitForGlobalComponents() {
        return new Promise((resolve) => {
            let attempts = 0;
            const maxAttempts = 30; // 3 seconds
            
            const checkComponents = () => {
                attempts++;
                
                // Check for personality system
                if (window.genzDict) {
                    this.components.genzDict = true;
                }
                
                // Check for sync components
                if (window.googleDriveSync) {
                    this.components.googleDriveSync = true;
                }
                
                if (window.syncTester) {
                    this.components.syncTester = true;
                }
                
                console.log(`🔍 Component check (${attempts}/${maxAttempts}):`, this.components);
                
                // We need at least googleDriveSync to proceed
                if (this.components.googleDriveSync || attempts >= maxAttempts) {
                    resolve();
                } else {
                    setTimeout(checkComponents, 100);
                }
            };
            
            checkComponents();
        });
    }

    async initializeSyncSystems() {
        // Initialize Google Drive Sync if available
        if (window.googleDriveSync && typeof window.googleDriveSync.initialize === 'function') {
            try {
                const initialized = await window.googleDriveSync.initialize();
                if (initialized) {
                    console.log('✅ Google Drive sync initialized');
                } else {
                    console.warn('⚠️ Google Drive sync initialization returned false');
                    this.errors.push('Google Drive sync initialization failed');
                }
            } catch (error) {
                console.error('❌ Google Drive sync initialization error:', error);
                this.errors.push(`Google Drive sync error: ${error.message}`);
            }
        } else {
            this.errors.push('Google Drive sync not available');
        }

        // Initialize Sync Tester if available
        if (window.syncTester && typeof window.syncTester.setTestMode === 'function') {
            try {
                window.syncTester.setTestMode(true);
                console.log('✅ Sync tester initialized');
            } catch (error) {
                console.error('❌ Sync tester initialization error:', error);
                this.errors.push(`Sync tester error: ${error.message}`);
            }
        }

        // Run initial health check
        await this.runInitialHealthCheck();
    }

    async runInitialHealthCheck() {
        try {
            console.log('🔍 Running initial sync health check...');
            
            const health = {
                localStorage: this.testLocalStorage(),
                crossTab: this.testCrossTabSupport(),
                syncSystem: this.testSyncSystem(),
                overall: false
            };

            const workingCount = Object.values(health).filter(Boolean).length - 1; // -1 for overall
            health.overall = workingCount >= 1; // At least localStorage should work

            console.log('📊 Initial health check results:', health);
            
            // Store health check results
            localStorage.setItem('sync_health_check', JSON.stringify({
                ...health,
                timestamp: Date.now(),
                errors: this.errors
            }));

            return health;
        } catch (error) {
            console.error('❌ Health check failed:', error);
            return { overall: false, error: error.message };
        }
    }

    testLocalStorage() {
        try {
            const testKey = 'sync_init_test';
            const testValue = { test: true, timestamp: Date.now() };
            localStorage.setItem(testKey, JSON.stringify(testValue));
            const retrieved = JSON.parse(localStorage.getItem(testKey));
            localStorage.removeItem(testKey);
            return retrieved && retrieved.test === true;
        } catch (error) {
            return false;
        }
    }

    testCrossTabSupport() {
        return typeof BroadcastChannel !== 'undefined';
    }

    testSyncSystem() {
        return window.googleDriveSync && 
               (window.googleDriveSync.isReady || window.googleDriveSync.isInitialized);
    }

    getStatus() {
        return {
            initialized: this.initialized,
            components: this.components,
            errors: this.errors,
            timestamp: Date.now()
        };
    }
}

// Initialize sync system when DOM is ready
const syncInitializer = new SyncInitializer();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        syncInitializer.initialize();
    });
} else {
    // DOM already loaded
    syncInitializer.initialize();
}

// Make it globally available
window.syncInitializer = syncInitializer;

export default SyncInitializer;
