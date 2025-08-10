/**
 * Local Development Sync Adapter
 * Provides working sync functionality when running locally
 */

class LocalSyncAdapter {
    constructor() {
        this.isLocal = this.detectLocalEnvironment();
        this.syncKey = 'foryou_local_sync';
        this.lastSyncTime = parseInt(localStorage.getItem('local_sync_time') || '0');
        
        console.log(`🏠 Local sync adapter initialized (local: ${this.isLocal})`);
    }

    detectLocalEnvironment() {
        const hostname = window.location.hostname;
        const protocol = window.location.protocol;
        
        return (
            hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname === '' ||
            protocol === 'file:' ||
            hostname.includes('192.168.') ||
            hostname.includes('10.0.') ||
            hostname.includes('172.')
        );
    }

    async initialize() {
        if (this.isLocal) {
            console.log('🔧 Initializing local sync mode...');
            
            // Setup enhanced localStorage sync
            this.setupLocalStorageSync();
            
            // Setup cross-tab communication
            this.setupCrossTabSync();
            
            // Setup simulated cloud backup
            this.setupSimulatedCloudBackup();
            
            return true;
        }
        
        return false;
    }

    setupLocalStorageSync() {
        // Enhanced localStorage with versioning
        this.localStore = {
            get: (key) => {
                try {
                    const data = localStorage.getItem(`${this.syncKey}_${key}`);
                    return data ? JSON.parse(data) : null;
                } catch (error) {
                    console.error('Local storage read error:', error);
                    return null;
                }
            },
            
            set: (key, value) => {
                try {
                    const dataWithMeta = {
                        data: value,
                        timestamp: Date.now(),
                        version: this.getNextVersion(key)
                    };
                    localStorage.setItem(`${this.syncKey}_${key}`, JSON.stringify(dataWithMeta));
                    
                    // Trigger sync event
                    this.triggerSyncEvent(key, value);
                    return true;
                } catch (error) {
                    console.error('Local storage write error:', error);
                    return false;
                }
            },
            
            remove: (key) => {
                try {
                    localStorage.removeItem(`${this.syncKey}_${key}`);
                    this.triggerSyncEvent(key, null, 'delete');
                    return true;
                } catch (error) {
                    console.error('Local storage remove error:', error);
                    return false;
                }
            }
        };
    }

    setupCrossTabSync() {
        if (typeof BroadcastChannel !== 'undefined') {
            this.broadcastChannel = new BroadcastChannel('foryou_local_sync');
            
            this.broadcastChannel.addEventListener('message', (event) => {
                console.log('📡 Cross-tab sync message received:', event.data);
                
                // Emit sync event for UI updates
                window.dispatchEvent(new CustomEvent('seamless-data-change', {
                    detail: event.data
                }));
            });
            
            console.log('✅ Cross-tab sync enabled via BroadcastChannel');
        } else {
            // Fallback to storage events
            window.addEventListener('storage', (e) => {
                if (e.key && e.key.startsWith(this.syncKey)) {
                    console.log('📡 Cross-tab sync via storage event:', e.key);
                    
                    window.dispatchEvent(new CustomEvent('seamless-data-change', {
                        detail: {
                            key: e.key,
                            newValue: e.newValue,
                            source: 'storage-event'
                        }
                    }));
                }
            });
            
            console.log('✅ Cross-tab sync enabled via storage events');
        }
    }

    setupSimulatedCloudBackup() {
        // Simulate cloud backup with IndexedDB for persistence
        this.simulatedCloud = {
            async save(key, data) {
                // Simulate network delay
                await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
                
                // Store in a separate "cloud" localStorage key
                const cloudKey = `cloud_backup_${key}`;
                const cloudData = {
                    data,
                    cloudTimestamp: Date.now(),
                    syncId: Math.random().toString(36).substr(2, 9)
                };
                
                localStorage.setItem(cloudKey, JSON.stringify(cloudData));
                
                console.log(`☁️ Simulated cloud backup for ${key}`);
                return true;
            },
            
            async get(key) {
                // Simulate network delay
                await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
                
                const cloudKey = `cloud_backup_${key}`;
                const data = localStorage.getItem(cloudKey);
                
                return data ? JSON.parse(data) : null;
            },
            
            async list() {
                const keys = [];
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key && key.startsWith('cloud_backup_')) {
                        keys.push(key.replace('cloud_backup_', ''));
                    }
                }
                return keys;
            }
        };
    }

    getNextVersion(key) {
        const current = this.localStore.get(key);
        return current ? (current.version || 0) + 1 : 1;
    }

    triggerSyncEvent(key, data, action = 'update') {
        const eventData = {
            key,
            data,
            action,
            timestamp: Date.now(),
            source: 'local-sync'
        };

        // Broadcast to other tabs
        if (this.broadcastChannel) {
            this.broadcastChannel.postMessage(eventData);
        }

        // Trigger cloud backup simulation
        if (data && action !== 'delete') {
            this.simulatedCloud.save(key, data).catch(console.error);
        }

        // Update last sync time
        this.lastSyncTime = Date.now();
        localStorage.setItem('local_sync_time', this.lastSyncTime.toString());
    }

    // Public API for compatibility with existing sync system
    async saveData(type, data) {
        return this.localStore.set(type, data);
    }

    async getAllData(since = 0) {
        const result = {};
        const types = ['letters', 'bottles', 'constellations', 'settings'];
        
        for (const type of types) {
            const stored = this.localStore.get(type);
            if (stored && stored.timestamp > since) {
                result[type] = Array.isArray(stored.data) ? stored.data : [stored.data];
            } else {
                result[type] = [];
            }
        }
        
        return result;
    }

    async deleteData(type, id) {
        const existing = this.localStore.get(type);
        if (existing && Array.isArray(existing.data)) {
            const filtered = existing.data.filter(item => item.id !== id);
            return this.localStore.set(type, filtered);
        }
        return true;
    }

    async testCloudBackup() {
        try {
            const testData = { test: true, timestamp: Date.now() };
            await this.simulatedCloud.save('test', testData);
            
            const retrieved = await this.simulatedCloud.get('test');
            const success = retrieved && retrieved.data.test === true;
            
            if (success) {
                console.log('✅ Simulated cloud backup test passed');
            }
            
            return success;
        } catch (error) {
            console.error('❌ Simulated cloud backup test failed:', error);
            return false;
        }
    }

    getSyncStatus() {
        return {
            isLocal: this.isLocal,
            isReady: true,
            lastSyncTime: this.lastSyncTime,
            crossTabEnabled: !!this.broadcastChannel || typeof BroadcastChannel !== 'undefined',
            cloudBackupEnabled: true, // Always enabled in local mode (simulated)
            storageUsed: this.getStorageUsage()
        };
    }

    getStorageUsage() {
        let totalSize = 0;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(this.syncKey)) {
                totalSize += localStorage.getItem(key).length;
            }
        }
        return `${(totalSize / 1024).toFixed(2)} KB`;
    }

    // Cleanup method for development
    clearAllLocalData() {
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith(this.syncKey) || key.startsWith('cloud_backup_'))) {
                keysToRemove.push(key);
            }
        }
        
        keysToRemove.forEach(key => localStorage.removeItem(key));
        console.log(`🧹 Cleared ${keysToRemove.length} local sync items`);
    }
}

// Initialize for local development
const localSyncAdapter = new LocalSyncAdapter();

// Auto-initialize if running locally
if (localSyncAdapter.isLocal) {
    localSyncAdapter.initialize().then(() => {
        console.log('🏠 Local sync adapter ready');
        
        // Make available globally for testing
        window.localSyncAdapter = localSyncAdapter;
        
        // Emit ready event
        window.dispatchEvent(new CustomEvent('local-sync-ready', {
            detail: localSyncAdapter.getSyncStatus()
        }));
    });
}

export default LocalSyncAdapter;
