/**
 * Multi-Cloud Strategy - Smart fallback system
 * Maximum reliability, zero user complexity
 */

class MultiCloudStrategy {
    constructor() {
        this.providers = [];
        this.activeProviders = [];
        this.failedProviders = new Set();
        this.lastHealthCheck = 0;
        this.healthCheckInterval = 5 * 60 * 1000; // 5 minutes
        
        this.setupProviders();
    }

    async setupProviders() {
        // Import all available providers
        const { 
            EnhancedLocalStorage, 
            BrowserTabSync, 
            TemporaryCloudSync 
        } = await import('./seamless-sync.js');
        
        const { 
            GitHubGistProvider,
            FirebaseProvider 
        } = await import('./cloud-providers.js');

        // Setup provider hierarchy (order matters - fastest first)
        this.providers = [
            {
                name: 'localStorage',
                instance: new EnhancedLocalStorage('multi_sync'),
                priority: 1,
                reliability: 1.0,
                speed: 'instant'
            },
            {
                name: 'browserSync',
                instance: new BrowserTabSync('multi_sync'),
                priority: 2,
                reliability: 1.0,
                speed: 'instant'
            },
            {
                name: 'firebase',
                instance: new FirebaseProvider(),
                priority: 3,
                reliability: 0.95,
                speed: 'fast',
                credentials: {
                    apiKey: 'AIzaSyDummy_Firebase_Key', // Add real Firebase key here
                    projectId: 'foryou-sync-project'
                }
            },
            {
                name: 'githubGist',
                instance: new GitHubGistProvider(),
                priority: 4,
                reliability: 0.90,
                speed: 'medium',
                anonymous: true
            },
            {
                name: 'temporaryCloud',
                instance: new TemporaryCloudSync('multi_sync'),
                priority: 5,
                reliability: 0.85,
                speed: 'medium'
            }
        ];

        await this.initializeProviders();
    }

    async initializeProviders() {
        for (const provider of this.providers) {
            try {
                if (provider.credentials) {
                    await provider.instance.authenticate(provider.credentials);
                }
                
                await provider.instance.testConnection?.();
                this.activeProviders.push(provider);
                
                console.log(`✅ ${provider.name} provider ready (${provider.speed})`);
            } catch (error) {
                console.log(`⚠️ ${provider.name} provider unavailable:`, error.message);
                this.failedProviders.add(provider.name);
            }
        }

        console.log(`🌩️ Multi-cloud ready: ${this.activeProviders.length}/${this.providers.length} providers active`);
    }

    async saveData(type, data) {
        const results = [];
        const errors = [];

        // Save to all active providers in parallel
        const savePromises = this.activeProviders.map(async (provider) => {
            try {
                await provider.instance.saveData(type, data);
                results.push({
                    provider: provider.name,
                    success: true,
                    speed: provider.speed
                });
            } catch (error) {
                errors.push({
                    provider: provider.name,
                    error: error.message
                });
                
                // Mark provider as failed temporarily
                this.failedProviders.add(provider.name);
            }
        });

        await Promise.all(savePromises);

        // Return success if at least primary (localStorage) succeeded
        const primarySuccess = results.some(r => r.provider === 'localStorage');
        
        if (primarySuccess) {
            this.logSyncSuccess(results, errors);
            return true;
        } else {
            this.logSyncFailure(errors);
            return false;
        }
    }

    async getAllData(since = 0) {
        // Try providers in priority order until we get data
        for (const provider of this.activeProviders.sort((a, b) => a.priority - b.priority)) {
            try {
                const data = await provider.instance.getAllData(since);
                
                if (this.hasValidData(data)) {
                    console.log(`📥 Data retrieved from ${provider.name}`);
                    return data;
                }
            } catch (error) {
                console.log(`❌ ${provider.name} data fetch failed:`, error.message);
                this.failedProviders.add(provider.name);
            }
        }

        console.log('⚠️ No providers returned valid data');
        return {};
    }

    hasValidData(data) {
        return data && Object.keys(data).length > 0 && 
               Object.values(data).some(arr => Array.isArray(arr) && arr.length > 0);
    }

    async performHealthCheck() {
        const now = Date.now();
        if (now - this.lastHealthCheck < this.healthCheckInterval) {
            return;
        }

        this.lastHealthCheck = now;
        console.log('🔍 Multi-cloud health check...');

        // Test failed providers to see if they're back online
        const recoveredProviders = [];
        
        for (const failedName of this.failedProviders) {
            const provider = this.providers.find(p => p.name === failedName);
            if (!provider) continue;

            try {
                await provider.instance.testConnection?.();
                this.failedProviders.delete(failedName);
                
                if (!this.activeProviders.find(p => p.name === failedName)) {
                    this.activeProviders.push(provider);
                    recoveredProviders.push(failedName);
                }
            } catch (error) {
                // Still failed, keep in failed set
            }
        }

        if (recoveredProviders.length > 0) {
            console.log(`🔄 Recovered providers: ${recoveredProviders.join(', ')}`);
            
            // Show personality message about recovery
            if (window.genzDict && recoveredProviders.length > 1) {
                const message = "Your sync providers just had their comeback era! Everything's working together again ✨";
                this.showPersonalityMessage(message);
            }
        }

        // Remove providers that have been failing too long
        this.pruneFailedProviders();
    }

    pruneFailedProviders() {
        this.activeProviders = this.activeProviders.filter(provider => 
            !this.failedProviders.has(provider.name)
        );
    }

    logSyncSuccess(results, errors) {
        const successCount = results.length;
        const totalCount = this.activeProviders.length;
        
        console.log(`✅ Multi-cloud sync: ${successCount}/${totalCount} providers succeeded`);
        
        if (errors.length > 0 && errors.length < totalCount) {
            console.log('⚠️ Some providers failed:', errors.map(e => e.provider).join(', '));
        }

        // Show personality message for major sync achievements
        if (successCount >= 3 && Math.random() < 0.05) { // 5% chance with 3+ providers
            const messages = [
                "Your data just achieved multi-cloud legendary status! 🌩️✨",
                "Triple redundancy activated - your memories are EVERYWHERE bestie! 🚀",
                "Multi-cloud sync complete - your data has that distributed energy! 💫"
            ];
            
            const message = messages[Math.floor(Math.random() * messages.length)];
            this.showPersonalityMessage(message);
        }
    }

    logSyncFailure(errors) {
        console.error('❌ Multi-cloud sync failed:', errors);
        
        // Show encouraging personality message
        if (window.genzDict) {
            const message = "Multi-cloud sync had a moment, but your local data is still serving main character energy! 💪";
            this.showPersonalityMessage(message);
        }
    }

    showPersonalityMessage(message) {
        if (window.showNotification) {
            window.showNotification(message, 'success', 4000);
        }
    }

    getStatus() {
        return {
            totalProviders: this.providers.length,
            activeProviders: this.activeProviders.length,
            failedProviders: this.failedProviders.size,
            providerDetails: this.activeProviders.map(p => ({
                name: p.name,
                speed: p.speed,
                reliability: p.reliability,
                priority: p.priority
            })),
            healthCheckDue: Date.now() - this.lastHealthCheck > this.healthCheckInterval
        };
    }

    // Get personality status message
    getPersonalityStatus() {
        const active = this.activeProviders.length;
        const total = this.providers.length;
        
        if (active === total) {
            return "All systems go! Your data is living its best distributed life 🌍✨";
        } else if (active >= 3) {
            return "Multi-cloud squad is mostly assembled and thriving! 💪";
        } else if (active >= 2) {
            return "Core sync providers are serving reliability energy! 🔄";
        } else if (active === 1) {
            return "Running on local power - still got those main character vibes! 💅";
        } else {
            return "Sync system is taking a breather but your data is safe! 🛡️";
        }
    }
}

export default MultiCloudStrategy;
