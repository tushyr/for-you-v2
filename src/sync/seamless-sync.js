/**
 * Seamless Sync Provider - No login required!
 * Uses multiple free cloud services for automatic backup
 */

class SeamlessSyncProvider {
    constructor(syncId) {
        this.syncId = syncId;
        this.isReady = false;
        this.providers = [];
        this.primaryProvider = 'localStorage';
        this.backupProviders = ['browserSync', 'temporaryCloud'];
        
        // Track sync attempts
        this.syncAttempts = 0;
        this.lastSyncSuccess = parseInt(localStorage.getItem('last_sync_success') || '0');
    }

    async initialize() {
        try {
            // Always use localStorage as primary
            this.providers.push(new EnhancedLocalStorage(this.syncId));
            
            // Add browser sync for cross-tab real-time updates
            if (window.BroadcastChannel) {
                this.providers.push(new BrowserTabSync(this.syncId));
            }
            
            // Add temporary cloud storage (uses public APIs)
            this.providers.push(new TemporaryCloudSync(this.syncId));
            
            this.isReady = true;
            console.log('📦 Seamless sync ready with', this.providers.length, 'providers');
            
            return true;
        } catch (error) {
            console.error('Seamless sync initialization failed:', error);
            return false;
        }
    }

    async saveData(type, data) {
        if (!this.isReady) return false;

        const timestamp = Date.now();
        const syncData = {
            type,
            data,
            timestamp,
            deviceId: localStorage.getItem('device_id'),
            syncId: this.syncId
        };

        let primarySuccess = false;
        let backupSuccesses = 0;

        // Save to primary (localStorage)
        try {
            await this.providers[0].saveData(type, syncData);
            primarySuccess = true;
        } catch (error) {
            console.error('Primary save failed:', error);
        }

        // Save to backup providers
        for (let i = 1; i < this.providers.length; i++) {
            try {
                await this.providers[i].saveData(type, syncData);
                backupSuccesses++;
            } catch (error) {
                console.error(`Backup provider ${i} failed:`, error);
            }
        }

        if (primarySuccess) {
            this.lastSyncSuccess = timestamp;
            localStorage.setItem('last_sync_success', timestamp.toString());
        }

        return primarySuccess;
    }

    async getAllData(since = 0) {
        if (!this.isReady) return {};

        // Try to get data from all providers and merge
        const allData = {};
        const sources = [];

        for (const provider of this.providers) {
            try {
                const providerData = await provider.getAllData(since);
                sources.push(providerData);
            } catch (error) {
                console.error('Provider data fetch failed:', error);
            }
        }

        // Merge data from all sources (newest wins)
        return this.mergeDataSources(sources);
    }

    mergeDataSources(sources) {
        const merged = {};
        const types = ['letters', 'bottles', 'memories', 'settings', 'constellations'];

        for (const type of types) {
            merged[type] = [];
            const allItems = [];

            // Collect all items of this type from all sources
            sources.forEach(source => {
                if (source[type] && Array.isArray(source[type])) {
                    allItems.push(...source[type]);
                }
            });

            // Remove duplicates, keeping newest
            const uniqueItems = new Map();
            allItems.forEach(item => {
                const existing = uniqueItems.get(item.id);
                if (!existing || (item.timestamp || 0) > (existing.timestamp || 0)) {
                    uniqueItems.set(item.id, item);
                }
            });

            merged[type] = Array.from(uniqueItems.values());
        }

        return merged;
    }

    getSyncStatus() {
        return {
            isReady: this.isReady,
            syncId: this.syncId,
            providers: this.providers.length,
            lastSuccess: this.lastSyncSuccess,
            lastSuccessFormatted: this.lastSyncSuccess ? 
                new Date(this.lastSyncSuccess).toLocaleString() : 'Never'
        };
    }
}

/**
 * Enhanced localStorage with versioning and conflict resolution
 */
class EnhancedLocalStorage {
    constructor(syncId) {
        this.syncId = syncId;
        this.prefix = `seamless_${syncId}_`;
    }

    async saveData(type, syncData) {
        const key = this.prefix + type;
        const existing = JSON.parse(localStorage.getItem(key) || '[]');
        
        // Add version and device info
        syncData.version = (syncData.version || 0) + 1;
        syncData.localTimestamp = Date.now();
        
        // Simple merge - add or update
        const index = existing.findIndex(item => item.data?.id === syncData.data?.id);
        if (index >= 0) {
            existing[index] = syncData;
        } else {
            existing.push(syncData);
        }
        
        localStorage.setItem(key, JSON.stringify(existing));
        
        // Trigger storage event for cross-tab sync
        window.dispatchEvent(new StorageEvent('storage', {
            key,
            newValue: JSON.stringify(existing),
            oldValue: null,
            storageArea: localStorage
        }));
    }

    async getAllData(since = 0) {
        const result = {};
        const types = ['letters', 'bottles', 'memories', 'settings', 'constellations'];
        
        for (const type of types) {
            const key = this.prefix + type;
            const data = JSON.parse(localStorage.getItem(key) || '[]');
            result[type] = data
                .filter(item => (item.timestamp || 0) > since)
                .map(item => item.data || item);
        }
        
        return result;
    }
}

/**
 * Browser tab sync using BroadcastChannel
 */
class BrowserTabSync {
    constructor(syncId) {
        this.syncId = syncId;
        this.channel = new BroadcastChannel(`seamless_sync_${syncId}`);
        this.setupListeners();
    }

    setupListeners() {
        this.channel.addEventListener('message', (event) => {
            if (event.data.type === 'data-change') {
                // Emit event for UI refresh
                window.dispatchEvent(new CustomEvent('seamless-data-change', {
                    detail: event.data
                }));
            }
        });
    }

    async saveData(type, syncData) {
        // Broadcast to other tabs
        this.channel.postMessage({
            type: 'data-change',
            dataType: type,
            data: syncData,
            timestamp: Date.now(),
            source: 'browserTabSync'
        });
        
        return true;
    }

    async getAllData(since = 0) {
        // This provider doesn't store data, just broadcasts changes
        return {};
    }
}

/**
 * Temporary cloud sync using public APIs
 */
class TemporaryCloudSync {
    constructor(syncId) {
        this.syncId = syncId;
        this.baseUrl = 'https://api.github.com/gists';
        this.gistId = localStorage.getItem(`temp_gist_${syncId}`);
    }

    async saveData(type, syncData) {
        try {
            // Use anonymous gist for temporary storage
            const gistData = {
                description: `ForYou App Temp Sync - ${type}`,
                public: false,
                files: {
                    [`${type}_${this.syncId}.json`]: {
                        content: JSON.stringify(syncData, null, 2)
                    }
                }
            };

            const url = this.gistId ? 
                `${this.baseUrl}/${this.gistId}` : 
                this.baseUrl;

            const response = await fetch(url, {
                method: this.gistId ? 'PATCH' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(gistData)
            });

            if (response.ok) {
                if (!this.gistId) {
                    const result = await response.json();
                    this.gistId = result.id;
                    localStorage.setItem(`temp_gist_${this.syncId}`, this.gistId);
                }
                return true;
            }
        } catch (error) {
            // Fail silently for temp storage
            console.debug('Temp cloud save failed (this is ok):', error);
        }
        
        return false;
    }

    async getAllData(since = 0) {
        if (!this.gistId) return {};

        try {
            const response = await fetch(`${this.baseUrl}/${this.gistId}`);
            if (!response.ok) return {};

            const gist = await response.json();
            const result = {};

            Object.entries(gist.files || {}).forEach(([filename, file]) => {
                if (filename.includes(this.syncId)) {
                    try {
                        const data = JSON.parse(file.content);
                        if ((data.timestamp || 0) > since) {
                            const type = data.type || filename.split('_')[0];
                            result[type] = result[type] || [];
                            result[type].push(data.data || data);
                        }
                    } catch (error) {
                        // Ignore parsing errors
                    }
                }
            });

            return result;
        } catch (error) {
            console.debug('Temp cloud load failed (this is ok):', error);
            return {};
        }
    }
}

export { SeamlessSyncProvider, EnhancedLocalStorage, BrowserTabSync, TemporaryCloudSync };
