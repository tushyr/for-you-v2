/**
 * Personality Settings - Let users control how much personality they want
 */

class PersonalitySettings {
    constructor() {
        this.settings = this.loadSettings();
        this.createSettingsUI();
    }

    loadSettings() {
        const defaultSettings = {
            personalityLevel: 'medium', // off, low, medium, high
            surpriseFrequency: 'normal', // never, rare, normal, frequent
            contextualResponses: true,
            timeBasedPersonality: true,
            adaptivePersonality: true
        };

        const saved = localStorage.getItem('personality_settings');
        return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    }

    saveSettings() {
        localStorage.setItem('personality_settings', JSON.stringify(this.settings));
        
        // Update the GenZ dictionary with new settings
        if (window.genzDict) {
            window.genzDict.setChaosLevel(this.settings.personalityLevel);
        }
        
        this.applySettings();
    }

    applySettings() {
        // Update personality engine behavior
        if (window.personalityEngine) {
            // Apply surprise frequency
            const frequencyMultipliers = {
                never: 0,
                rare: 0.3,
                normal: 1,
                frequent: 2
            };
            
            window.personalityEngine.surpriseMultiplier = frequencyMultipliers[this.settings.surpriseFrequency];
        }
    }

    createSettingsUI() {
        // Add subtle settings access (only show when personality is active)
        const settingsButton = document.createElement('button');
        settingsButton.id = 'personality-settings-btn';
        settingsButton.className = 'fixed bottom-4 left-1/2 transform -translate-x-1/2 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors opacity-0 pointer-events-none';
        settingsButton.innerHTML = '⚙️ personality';
        settingsButton.style.fontSize = '10px';
        
        document.body.appendChild(settingsButton);

        // Show settings button after user has seen some personality
        setTimeout(() => {
            if (parseInt(localStorage.getItem('session_count') || '0') > 3) {
                settingsButton.style.opacity = '0.6';
                settingsButton.style.pointerEvents = 'auto';
            }
        }, 10000); // Show after 10 seconds if they're a returning user

        settingsButton.addEventListener('click', () => this.showSettingsModal());
    }

    showSettingsModal() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50';
        modal.innerHTML = `
            <div class="glass-ui rounded-2xl shadow-2xl max-w-md w-full p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-100 font-handwriting">
                        Personality Settings
                    </h3>
                    <button id="close-personality-settings" class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-xl">
                        ×
                    </button>
                </div>
                
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Personality Level
                        </label>
                        <select id="personality-level" class="w-full p-2 border rounded-lg bg-white/20 dark:bg-black/20 border-white/30 dark:border-white/10 text-gray-800 dark:text-gray-100">
                            <option value="off">Off - Keep it professional</option>
                            <option value="low">Low - Occasional personality</option>
                            <option value="medium">Medium - Balanced energy</option>
                            <option value="high">High - Full personality mode</option>
                        </select>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Surprise Frequency
                        </label>
                        <select id="surprise-frequency" class="w-full p-2 border rounded-lg bg-white/20 dark:bg-black/20 border-white/30 dark:border-white/10 text-gray-800 dark:text-gray-100">
                            <option value="never">Never - No surprises</option>
                            <option value="rare">Rare - Very occasional</option>
                            <option value="normal">Normal - Balanced surprises</option>
                            <option value="frequent">Frequent - Lots of personality</option>
                        </select>
                    </div>
                    
                    <div class="space-y-2">
                        <label class="flex items-center">
                            <input type="checkbox" id="contextual-responses" class="mr-2">
                            <span class="text-sm text-gray-700 dark:text-gray-300">Contextual responses based on my activity</span>
                        </label>
                        
                        <label class="flex items-center">
                            <input type="checkbox" id="time-based" class="mr-2">
                            <span class="text-sm text-gray-700 dark:text-gray-300">Time-based personality changes</span>
                        </label>
                        
                        <label class="flex items-center">
                            <input type="checkbox" id="adaptive" class="mr-2">
                            <span class="text-sm text-gray-700 dark:text-gray-300">Learn from my preferences</span>
                        </label>
                    </div>
                </div>
                
                <div class="flex justify-end space-x-3 mt-6">
                    <button id="reset-personality" class="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
                        Reset
                    </button>
                    <button id="save-personality-settings" class="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg">
                        Save Settings
                    </button>
                </div>
                
                <div class="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                    <p class="text-xs text-gray-600 dark:text-gray-400">
                        <strong>Current personality:</strong> ${window.genzDict?.personality_state || 'loading...'}<br>
                        <strong>Sessions:</strong> ${window.genzDict?.session_count || 0}<br>
                        <strong>Most used feature:</strong> ${this.getMostUsedFeature()}
                    </p>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.populateSettings(modal);
        this.attachSettingsEventListeners(modal);

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    populateSettings(modal) {
        modal.querySelector('#personality-level').value = this.settings.personalityLevel;
        modal.querySelector('#surprise-frequency').value = this.settings.surpriseFrequency;
        modal.querySelector('#contextual-responses').checked = this.settings.contextualResponses;
        modal.querySelector('#time-based').checked = this.settings.timeBasedPersonality;
        modal.querySelector('#adaptive').checked = this.settings.adaptivePersonality;
    }

    attachSettingsEventListeners(modal) {
        modal.querySelector('#close-personality-settings').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        modal.querySelector('#save-personality-settings').addEventListener('click', () => {
            this.settings.personalityLevel = modal.querySelector('#personality-level').value;
            this.settings.surpriseFrequency = modal.querySelector('#surprise-frequency').value;
            this.settings.contextualResponses = modal.querySelector('#contextual-responses').checked;
            this.settings.timeBasedPersonality = modal.querySelector('#time-based').checked;
            this.settings.adaptivePersonality = modal.querySelector('#adaptive').checked;
            
            this.saveSettings();
            document.body.removeChild(modal);
            
            // Show confirmation
            if (window.showNotification) {
                const message = this.settings.personalityLevel === 'off' ? 
                    'Personality settings saved - professional mode activated' :
                    window.genzDict?.getPersonalityText('notification', 'success') || 'Settings saved!';
                window.showNotification(message, 'success', 2000);
            }
        });

        modal.querySelector('#reset-personality').addEventListener('click', () => {
            if (confirm('Reset all personality settings to default?')) {
                localStorage.removeItem('personality_settings');
                localStorage.removeItem('user_patterns');
                localStorage.removeItem('personality_state');
                this.settings = this.loadSettings();
                this.populateSettings(modal);
            }
        });
    }

    getMostUsedFeature() {
        const patterns = JSON.parse(localStorage.getItem('user_patterns') || '{}');
        const features = patterns.favorite_features || {};
        
        if (Object.keys(features).length === 0) return 'exploring';
        
        const mostUsed = Object.entries(features).reduce((a, b) => 
            features[a[0]] > features[b[0]] ? a : b
        );
        
        return mostUsed[0].replace('_', ' ');
    }

    // Public method to check if personality should be active
    shouldShowPersonality() {
        return this.settings.personalityLevel !== 'off';
    }

    getPersonalityIntensity() {
        const intensities = {
            off: 0,
            low: 0.3,
            medium: 0.6,
            high: 1
        };
        return intensities[this.settings.personalityLevel] || 0.6;
    }
}

// Initialize settings when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.personalitySettings = new PersonalitySettings();
    });
} else {
    window.personalitySettings = new PersonalitySettings();
}

export default PersonalitySettings;
