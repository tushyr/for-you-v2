/**
 * Personality Engine - Human-like app personality that surprises naturally
 * Integrates with existing features without being overwhelming
 */

class PersonalityEngine {
    constructor() {
        this.isInitialized = false;
        this.originalTexts = new Map();
        this.personalityActiveElements = new Set();
        this.sessionStartTime = Date.now();
        
        // Initialize session tracking
        localStorage.setItem('session_start_time', this.sessionStartTime.toString());
        
        this.initializeEngine();
    }

    async initializeEngine() {
        // Wait for GenZDictionary to be available
        await this.waitForDependencies();
        
        this.setupPersonalityIntegration();
        this.setupEventListeners();
        this.startPeriodicChecks();
        
        this.isInitialized = true;
        console.log(`🎭 Personality Engine initialized - Current mood: ${window.genzDict.personality_state}`);
    }

    async waitForDependencies() {
        return new Promise((resolve) => {
            const checkDependencies = () => {
                if (window.genzDict && typeof window.genzDict.getPersonalityText === 'function') {
                    resolve();
                } else {
                    setTimeout(checkDependencies, 100);
                }
            };
            checkDependencies();
        });
    }

    /**
     * Integrate personality into existing UI elements naturally
     */
    setupPersonalityIntegration() {
        // Enhance weather status with personality
        this.enhanceWeatherStatus();
        
        // Add personality to button texts occasionally
        this.enhanceButtons();
        
        // Add personality to notifications
        this.enhanceNotifications();
        
        // Add personality to loading states
        this.enhanceLoadingStates();
        
        // Add personality to empty states
        this.enhanceEmptyStates();
    }

    enhanceWeatherStatus() {
        const weatherElement = document.getElementById('weather-status');
        if (!weatherElement) return;

        // Store original text
        const originalObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList' || mutation.type === 'characterData') {
                    const text = weatherElement.textContent;
                    if (text && !text.includes('bestie') && !text.includes('energy')) {
                        this.originalTexts.set('weather-status', text);
                        
                        // Maybe add personality to weather (15% chance)
                        if (Math.random() < 0.15) {
                            const weatherCondition = this.extractWeatherCondition(text);
                            const personalityText = window.genzDict.getPersonalityText('weather', weatherCondition);
                            
                            if (personalityText !== text) {
                                weatherElement.textContent = personalityText;
                                this.personalityActiveElements.add('weather-status');
                                
                                // Revert after some time
                                setTimeout(() => {
                                    if (this.originalTexts.has('weather-status')) {
                                        weatherElement.textContent = this.originalTexts.get('weather-status');
                                        this.personalityActiveElements.delete('weather-status');
                                    }
                                }, 8000 + Math.random() * 7000); // 8-15 seconds
                            }
                        }
                    }
                }
            });
        });

        originalObserver.observe(weatherElement, { 
            childList: true, 
            characterData: true, 
            subtree: true 
        });
    }

    enhanceButtons() {
        const buttonSelectors = [
            '#save-letter-button',
            '#save-bottle-button',
            '#close-letter-modal',
            '#close-bottle-modal'
        ];

        buttonSelectors.forEach(selector => {
            const button = document.querySelector(selector);
            if (!button) return;

            const originalText = button.textContent.trim();
            this.originalTexts.set(selector, originalText);

            // Add personality on hover/focus occasionally
            const addPersonalityEvent = () => {
                if (Math.random() < 0.1 && !this.personalityActiveElements.has(selector)) { // 10% chance
                    const action = this.extractButtonAction(originalText);
                    const personalityText = window.genzDict.getPersonalityText('button', action);
                    
                    if (personalityText !== originalText) {
                        button.textContent = personalityText;
                        this.personalityActiveElements.add(selector);
                        
                        // Revert when mouse leaves
                        const revertText = () => {
                            button.textContent = originalText;
                            this.personalityActiveElements.delete(selector);
                            button.removeEventListener('mouseleave', revertText);
                            button.removeEventListener('blur', revertText);
                        };
                        
                        button.addEventListener('mouseleave', revertText, { once: true });
                        button.addEventListener('blur', revertText, { once: true });
                    }
                }
            };

            button.addEventListener('mouseenter', addPersonalityEvent);
            button.addEventListener('focus', addPersonalityEvent);
        });
    }

    enhanceNotifications() {
        // Override any existing notification systems
        const originalAlert = window.alert;
        window.alert = (message) => {
            const personalityMessage = window.genzDict.getPersonalityText('notification', 'success');
            originalAlert(personalityMessage);
        };

        // Create a notification system if none exists
        if (!window.showNotification) {
            window.showNotification = (message, type = 'success', duration = 3000) => {
                const notification = document.createElement('div');
                notification.className = 'fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 transform translate-x-full';
                notification.style.backgroundColor = type === 'success' ? '#10b981' : '#ef4444';
                notification.style.color = 'white';
                
                const personalityMessage = window.genzDict.getPersonalityText('notification', type);
                notification.textContent = personalityMessage;
                
                document.body.appendChild(notification);
                
                // Animate in
                setTimeout(() => {
                    notification.style.transform = 'translateX(0)';
                }, 10);
                
                // Remove after duration
                setTimeout(() => {
                    notification.style.transform = 'translateX(full)';
                    setTimeout(() => {
                        document.body.removeChild(notification);
                    }, 300);
                }, duration);
            };
        }
    }

    enhanceLoadingStates() {
        // Look for loading elements and enhance them
        const loadingObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        // Check if element has loading indicators
                        if (node.textContent && node.textContent.toLowerCase().includes('loading')) {
                            this.maybeAddPersonalityToLoading(node);
                        }
                        
                        // Check children too
                        const loadingElements = node.querySelectorAll && node.querySelectorAll('[class*="loading"], [data-loading]');
                        loadingElements && loadingElements.forEach(el => this.maybeAddPersonalityToLoading(el));
                    }
                });
            });
        });

        loadingObserver.observe(document.body, { childList: true, subtree: true });
    }

    maybeAddPersonalityToLoading(element) {
        if (Math.random() < 0.3 && !this.personalityActiveElements.has(element)) { // 30% chance
            const originalText = element.textContent;
            const loadingType = this.inferLoadingType(originalText);
            const personalityText = window.genzDict.getPersonalityText('loading', loadingType);
            
            if (personalityText !== originalText) {
                element.textContent = personalityText;
                this.personalityActiveElements.add(element);
            }
        }
    }

    enhanceEmptyStates() {
        // Monitor for empty state messages
        const checkEmptyStates = () => {
            const emptyMessages = [
                'No letters written yet.',
                'No bottles sent yet.',
                'No memories yet'
            ];

            emptyMessages.forEach(message => {
                const elements = Array.from(document.querySelectorAll('*')).filter(el => 
                    el.textContent.trim().includes(message.substring(0, 10))
                );

                elements.forEach(el => {
                    if (Math.random() < 0.4 && !this.personalityActiveElements.has(el)) { // 40% chance
                        const type = message.includes('letters') ? 'letters' : 
                                   message.includes('bottles') ? 'bottles' : 'memories';
                        const personalityText = window.genzDict.getPersonalityText('empty', type);
                        
                        if (personalityText !== el.textContent.trim()) {
                            el.textContent = personalityText;
                            this.personalityActiveElements.add(el);
                        }
                    }
                });
            });
        };

        // Check periodically
        setInterval(checkEmptyStates, 5000);
    }

    setupEventListeners() {
        // Add subtle personality to new letters/bottles
        document.addEventListener('click', (e) => {
            if (e.target.id === 'save-letter-button' || e.target.id === 'save-bottle-button') {
                setTimeout(() => {
                    const successMessage = window.genzDict.checkLongSession() || 
                                         window.genzDict.getPersonalityText('notification', 'success');
                    if (successMessage && window.showNotification) {
                        window.showNotification(successMessage, 'success', 2000);
                    }
                }, 100);
            }
        });

        // Theme change personality
        document.addEventListener('click', (e) => {
            if (e.target.closest('#theme-toggle')) {
                setTimeout(() => {
                    const isDark = document.documentElement.classList.contains('dark');
                    if (isDark && Math.random() < 0.2) { // 20% chance for dark mode comment
                        const rareResponse = window.genzDict.getSurpriseResponse('night_mode', 'rare');
                        if (rareResponse && window.showNotification) {
                            window.showNotification(rareResponse, 'success', 3000);
                        }
                    }
                }, 200);
            }
        });
    }

    startPeriodicChecks() {
        // Check for long sessions and maybe surprise the user
        setInterval(() => {
            const longSessionMessage = window.genzDict.checkLongSession();
            if (longSessionMessage && window.showNotification) {
                window.showNotification(longSessionMessage, 'success', 4000);
            }
        }, 10 * 60 * 1000); // Every 10 minutes

        // Occasionally change personality state
        setInterval(() => {
            if (Math.random() < 0.1) { // 10% chance every 5 minutes
                const currentState = window.genzDict.personality_state;
                window.genzDict.getPersonalityState(); // This will potentially change the state
                const newState = window.genzDict.personality_state;
                
                if (currentState !== newState) {
                    console.log(`🎭 Personality shift: ${currentState} → ${newState}`);
                }
            }
        }, 5 * 60 * 1000); // Every 5 minutes
    }

    // Utility methods
    extractWeatherCondition(text) {
        if (text.toLowerCase().includes('rain') || text.toLowerCase().includes('drizzle')) return 'rainy';
        if (text.toLowerCase().includes('cloud')) return 'cloudy';
        if (text.toLowerCase().includes('clear') || text.toLowerCase().includes('sunny')) return 'sunny';
        return 'general';
    }

    extractButtonAction(text) {
        const lowerText = text.toLowerCase();
        if (lowerText.includes('save')) return 'save';
        if (lowerText.includes('delete') || lowerText.includes('remove')) return 'delete';
        if (lowerText.includes('send')) return 'send';
        if (lowerText.includes('close') || lowerText.includes('done')) return 'close';
        return 'general';
    }

    inferLoadingType(text) {
        const lowerText = text.toLowerCase();
        if (lowerText.includes('letter')) return 'letters';
        if (lowerText.includes('memor')) return 'memories';
        if (lowerText.includes('bottle')) return 'letters'; // bottles are like letters
        return 'general';
    }

    /**
     * Manual trigger for personality moments (for testing)
     */
    triggerSurprise(context = 'notification', type = 'success') {
        const surprise = window.genzDict.getSurpriseResponse(context, type) ||
                        window.genzDict.getPersonalityText(context, type);
        
        if (window.showNotification) {
            window.showNotification(surprise, 'success', 3000);
        }
        
        return surprise;
    }

    /**
     * Get current personality state for debugging
     */
    getPersonalityStatus() {
        return {
            state: window.genzDict.personality_state,
            traits: window.genzDict.personality_traits[window.genzDict.personality_state],
            sessionCount: window.genzDict.session_count,
            activeElements: Array.from(this.personalityActiveElements),
            lastSurprise: new Date(window.genzDict.surprise_moments.last_surprise)
        };
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.personalityEngine = new PersonalityEngine();
    });
} else {
    window.personalityEngine = new PersonalityEngine();
}

export default PersonalityEngine;
