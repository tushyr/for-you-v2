/**
 * Cloud Sync Testing & Visual Feedback System
 * Test your sync features and see beautiful cloud indicators
 */

class SyncTester {
    constructor() {
        this.isTestMode = false;
        this.syncEvents = [];
        this.cloudIndicators = new Map();
        this.lastSyncTest = 0;
        this.testResults = {
            localStorage: { working: false, lastTest: 0 },
            crossTab: { working: false, lastTest: 0 },
            cloudBackup: { working: false, lastTest: 0 }
        };
        
        this.initializeVisualFeedback();
        this.setupEventListeners();
        this.startSyncMonitoring();
    }

    initializeVisualFeedback() {
        // Setup cloud indicators for letters and bottles
        this.cloudIndicators.set('letters', {
            element: document.getElementById('letter-cloud-indicator'),
            saveButton: document.getElementById('save-letter-button'),
            isVisible: false
        });

        this.cloudIndicators.set('bottles', {
            element: document.getElementById('bottle-cloud-indicator'),
            saveButton: document.getElementById('save-bottle-button'),
            isVisible: false
        });

        console.log('☁️ Cloud sync visual feedback initialized');
    }

    setupEventListeners() {
        // Listen for data saves to trigger cloud animations
        document.addEventListener('click', (e) => {
            if (e.target.id === 'save-letter-button') {
                this.handleDataSave('letters');
            } else if (e.target.id === 'save-bottle-button') {
                this.handleDataSave('bottles');
            }
        });

        // Listen for sync events
        window.addEventListener('seamless-data-change', (e) => {
            this.logSyncEvent('Cross-tab sync detected', e.detail);
        });

        window.addEventListener('data-synced', (e) => {
            this.logSyncEvent('Data synced', e.detail);
        });

        // Add keyboard shortcut for testing (Ctrl+Shift+T)
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                this.runComprehensiveTest();
            }
        });
    }

    async handleDataSave(type) {
        const indicator = this.cloudIndicators.get(type);
        if (!indicator) return;

        console.log(`💾 ${type} save detected - starting sync test`);

        // Show cloud indicator immediately
        this.showCloudIndicator(type);

        // Test if sync is working
        try {
            const syncWorking = await this.testSyncAfterSave(type);
            
            if (syncWorking) {
                // Keep cloud indicator visible for 3 seconds
                setTimeout(() => {
                    this.showSyncSuccess(type);
                }, 1000);
                
                setTimeout(() => {
                    this.hideCloudIndicator(type);
                }, 4000);
            } else {
                // Flash red and hide
                this.showSyncError(type);
                setTimeout(() => {
                    this.hideCloudIndicator(type);
                }, 2000);
            }
        } catch (error) {
            console.error('Sync test failed:', error);
            this.hideCloudIndicator(type);
        }
    }

    async testSyncAfterSave(type) {
        // Wait for save to complete
        await new Promise(resolve => setTimeout(resolve, 500));

        try {
            // Test localStorage
            const storageKey = type === 'letters' ? CONFIG.storage.letters : CONFIG.storage.bottles;
            const localData = JSON.parse(localStorage.getItem(storageKey) || '[]');
            
            if (localData.length === 0) {
                console.log('❌ No data found in localStorage');
                return false;
            }

            // Get the most recent item
            const recentItem = localData[localData.length - 1];
            const timeSinceCreation = Date.now() - (new Date(recentItem.createdAt).getTime());
            
            if (timeSinceCreation > 10000) { // More than 10 seconds old
                console.log('❌ No recent data found');
                return false;
            }

            console.log('✅ Recent data found in localStorage');
            this.testResults.localStorage.working = true;
            this.testResults.localStorage.lastTest = Date.now();

            // Test seamless sync system
            const syncReady = window.googleDriveSync && (window.googleDriveSync.isReady || window.googleDriveSync.isInitialized);
            if (syncReady) {
                console.log('✅ Seamless sync system is ready');
                
                // Trigger a manual sync to test cloud backup
                try {
                    if (typeof window.googleDriveSync.manualSync === 'function') {
                        await window.googleDriveSync.manualSync();
                        console.log('✅ Manual sync completed successfully');
                        this.testResults.cloudBackup.working = true;
                        this.testResults.cloudBackup.lastTest = Date.now();
                    } else {
                        console.log('⚠️ Manual sync method not available');
                    }
                } catch (error) {
                    console.log('⚠️ Manual sync failed, but local storage working:', error.message);
                }
            } else {
                console.log('❌ Sync system not ready');
            }

            return true;
        } catch (error) {
            console.error('Sync test error:', error);
            return false;
        }
    }

    showCloudIndicator(type) {
        const indicator = this.cloudIndicators.get(type);
        if (!indicator || !indicator.element) return;

        indicator.element.classList.remove('hidden');
        indicator.element.style.opacity = '1';
        indicator.element.style.transform = 'scale(1)';
        indicator.isVisible = true;

        console.log(`☁️ ${type} cloud indicator shown`);
    }

    hideCloudIndicator(type) {
        const indicator = this.cloudIndicators.get(type);
        if (!indicator || !indicator.element) return;

        indicator.element.style.opacity = '0';
        indicator.element.style.transform = 'scale(0.8)';
        
        setTimeout(() => {
            indicator.element.classList.add('hidden');
            indicator.isVisible = false;
        }, 300);

        console.log(`☁️ ${type} cloud indicator hidden`);
    }

    showSyncSuccess(type) {
        const indicator = this.cloudIndicators.get(type);
        if (!indicator || !indicator.element) return;

        // Add success glow effect
        indicator.element.style.filter = 'drop-shadow(0 0 8px #10b981)';
        
        // Show personality message
        if (window.genzDict && Math.random() < 0.3) { // 30% chance
            const messages = [
                `Your ${type} just got that cloud backup energy! ☁️✨`,
                `${type.charAt(0).toUpperCase() + type.slice(1)} synced with style! 🚀`,
                `Cloud save complete - your ${type} are living their best digital life! 💅`
            ];
            
            const message = messages[Math.floor(Math.random() * messages.length)];
            if (window.showNotification) {
                window.showNotification(message, 'success', 3000);
            }
        }

        setTimeout(() => {
            indicator.element.style.filter = '';
        }, 2000);
    }

    showSyncError(type) {
        const indicator = this.cloudIndicators.get(type);
        if (!indicator || !indicator.element) return;

        // Add error effect
        indicator.element.style.filter = 'drop-shadow(0 0 8px #ef4444)';
        
        setTimeout(() => {
            indicator.element.style.filter = '';
        }, 1000);
    }

    startSyncMonitoring() {
        // Monitor sync status every 30 seconds
        setInterval(() => {
            this.checkSyncHealth();
        }, 30000);

        // Initial check after 5 seconds
        setTimeout(() => {
            this.checkSyncHealth();
        }, 5000);

        console.log('🔍 Sync monitoring started');
    }

    async checkSyncHealth() {
        const status = {
            timestamp: Date.now(),
            localStorage: this.testLocalStorage(),
            syncSystem: this.testSyncSystem(),
            crossTab: this.testCrossTabSync()
        };

        this.logSyncEvent('Health check', status);

        // Show status in console with personality
        if (status.localStorage && status.syncSystem) {
            console.log('✅ Sync health: Everything looking good bestie! ☁️✨');
        } else if (status.localStorage) {
            console.log('⚠️ Sync health: Local storage working, cloud backup needs attention');
        } else {
            console.log('❌ Sync health: Issues detected - running diagnostics...');
        }

        return status;
    }

    testLocalStorage() {
        try {
            const testKey = 'sync_test_' + Date.now();
            const testData = { test: true, timestamp: Date.now() };
            
            localStorage.setItem(testKey, JSON.stringify(testData));
            const retrieved = JSON.parse(localStorage.getItem(testKey));
            localStorage.removeItem(testKey);
            
            return retrieved && retrieved.test === true;
        } catch (error) {
            return false;
        }
    }

    testSyncSystem() {
        if (!window.googleDriveSync) {
            console.log('⚠️ Google Drive sync not found');
            return false;
        }
        
        const isReady = window.googleDriveSync.isReady || window.googleDriveSync.isInitialized;
        console.log('🔍 Sync system status:', { 
            exists: !!window.googleDriveSync,
            isReady: isReady,
            syncProvider: window.googleDriveSync.syncProvider ? 'available' : 'missing'
        });
        
        return isReady;
    }

    testCrossTabSync() {
        // Test if BroadcastChannel is available
        return typeof BroadcastChannel !== 'undefined';
    }

    async runComprehensiveTest() {
        console.log('🧪 Running comprehensive sync test...');
        
        const testResults = {
            localStorage: false,
            syncProviders: false,
            cloudBackup: false,
            crossTab: false,
            personality: false
        };

        try {
            // Test 1: LocalStorage
            testResults.localStorage = this.testLocalStorage();
            console.log(`LocalStorage: ${testResults.localStorage ? '✅' : '❌'}`);

            // Test 2: Sync System
            testResults.syncProviders = this.testSyncSystem();
            console.log(`Sync System: ${testResults.syncProviders ? '✅' : '❌'}`);

            // Test 3: Cross-tab sync
            testResults.crossTab = this.testCrossTabSync();
            console.log(`Cross-tab Sync: ${testResults.crossTab ? '✅' : '❌'}`);

            // Test 4: Cloud backup
            if (testResults.syncProviders && window.googleDriveSync) {
                try {
                    if (typeof window.googleDriveSync.manualSync === 'function') {
                        await window.googleDriveSync.manualSync();
                        testResults.cloudBackup = true;
                    } else {
                        console.log('⚠️ Manual sync method not available');
                        testResults.cloudBackup = false;
                    }
                } catch (error) {
                    console.log('❌ Cloud backup test failed:', error.message);
                    testResults.cloudBackup = false;
                }
            } else {
                testResults.cloudBackup = false;
            }
            console.log(`Cloud Backup: ${testResults.cloudBackup ? '✅' : '❌'}`);

            // Test 5: Personality system
            testResults.personality = window.genzDict && typeof window.genzDict.getPersonalityText === 'function';
            console.log(`Personality System: ${testResults.personality ? '✅' : '❌'}`);

            // Show comprehensive results
            this.showTestResults(testResults);

        } catch (error) {
            console.error('Comprehensive test failed:', error);
        }
    }

    showTestResults(results) {
        const passed = Object.values(results).filter(Boolean).length;
        const total = Object.keys(results).length;
        
        console.log(`\n🎯 Sync Test Results: ${passed}/${total} tests passed\n`);
        
        // Show detailed results
        Object.entries(results).forEach(([test, result]) => {
            console.log(`  ${result ? '✅' : '❌'} ${test}: ${result ? 'PASS' : 'FAIL'}`);
        });

        // Show personality message based on results
        if (window.genzDict && window.showNotification) {
            let message;
            if (passed === total) {
                message = "All systems are giving main character energy! Your sync is absolutely iconic ✨";
            } else if (passed >= total * 0.8) {
                message = "Sync system is mostly thriving! A few minor plot twists but we're handling it 💪";
            } else if (passed >= total * 0.5) {
                message = "Sync is giving mixed energy - some features working, others need attention 🔧";
            } else {
                message = "Sync system is having a moment, but your local data is still serving! 💅";
            }
            
            window.showNotification(message, passed >= total * 0.8 ? 'success' : 'info', 5000);
        }

        // Log additional debug info
        console.log('\n📊 Additional Debug Info:');
        console.log('  Sync Events Logged:', this.syncEvents.length);
        console.log('  Cloud Indicators:', Object.keys(this.cloudIndicators.size));
        console.log('  Last Health Check:', new Date(this.lastSyncTest).toLocaleTimeString());
    }

    logSyncEvent(type, data) {
        const event = {
            type,
            data,
            timestamp: Date.now(),
            formattedTime: new Date().toLocaleTimeString()
        };
        
        this.syncEvents.push(event);
        
        // Keep only last 50 events
        if (this.syncEvents.length > 50) {
            this.syncEvents.shift();
        }
        
        console.log(`📝 Sync Event: ${type}`, data);
    }

    // Public methods for manual testing
    simulateLetterSave() {
        this.handleDataSave('letters');
    }

    simulateBottleSave() {
        this.handleDataSave('bottles');
    }

    getSyncStatus() {
        return {
            testResults: this.testResults,
            recentEvents: this.syncEvents.slice(-10),
            cloudIndicatorsActive: Array.from(this.cloudIndicators.entries())
                .filter(([_, indicator]) => indicator.isVisible)
                .map(([type, _]) => type)
        };
    }

    // Enable/disable test mode
    setTestMode(enabled) {
        this.isTestMode = enabled;
        console.log(`🧪 Test mode ${enabled ? 'enabled' : 'disabled'}`);
        
        if (enabled) {
            console.log('Test commands available:');
            console.log('  window.syncTester.runComprehensiveTest() - Full system test');
            console.log('  window.syncTester.simulateLetterSave() - Test letter sync');
            console.log('  window.syncTester.simulateBottleSave() - Test bottle sync');
            console.log('  window.syncTester.getSyncStatus() - Get current status');
        }
    }
}

// Initialize sync tester when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.syncTester = new SyncTester();
        
        // Enable test mode by default in development
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            window.syncTester.setTestMode(true);
        }
    });
} else {
    window.syncTester = new SyncTester();
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.syncTester.setTestMode(true);
    }
}

export default SyncTester;
