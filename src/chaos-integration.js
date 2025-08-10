/**
 * Chaos Integration System
 * Strategic injection of Gen Z personality into the app
 * Because your app deserves to be iconic bestie ✨
 */

class ChaosIntegration {
    constructor() {
        this.initialized = false;
        this.originalTexts = new Map(); // Store original texts for fallback
        this.chaosElements = new Map(); // Track which elements are chaotic
        this.initializationTimeout = null;
        
        // Wait for page to load, then gradually introduce chaos
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initialize());
        } else {
            this.initialize();
        }
    }

    async initialize() {
        // Import GenZ dictionary
        if (!window.genzDict) {
            await import('./genz-dictionary.js');
        }

        this.setupChaosObserver();
        this.injectLoadingChaos();
        this.injectButtonChaos();
        this.injectWeatherChaos();
        this.injectErrorChaos();
        this.injectNotificationChaos();
        this.setupChaosToggle();
        
        this.initialized = true;
        console.log('✨ Chaos integration activated bestie! Your app now has PERSONALITY ✨');
    }

    /**
     * Setup mutation observer to catch dynamically added content
     */
    setupChaosObserver() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        this.processNewElement(node);
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    /**
     * Process newly added elements for chaos injection
     */
    processNewElement(element) {
        // Check for buttons
        const buttons = element.querySelectorAll ? element.querySelectorAll('button') : [];
        buttons.forEach(btn => this.chaosifyButton(btn));

        // Check for loading elements
        const loadingElements = element.querySelectorAll ? element.querySelectorAll('[data-loading], .loading') : [];
        loadingElements.forEach(el => this.chaosifyLoading(el));

        // Check if element itself is a button or loading
        if (element.tagName === 'BUTTON') this.chaosifyButton(element);
        if (element.classList && (element.classList.contains('loading') || element.hasAttribute('data-loading'))) {
            this.chaosifyLoading(element);
        }
    }

    /**
     * Inject chaos into loading states
     */
    injectLoadingChaos() {
        // Target common loading selectors
        const loadingSelectors = [
            '.loading',
            '[data-loading]',
            '#loading-text',
            '.loading-message',
            '.spinner-text'
        ];

        loadingSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => this.chaosifyLoading(element));
        });

        // Override common loading functions
        this.interceptLoadingFunctions();
    }

    /**
     * Chaosify individual loading element
     */
    chaosifyLoading(element) {
        if (this.chaosElements.has(element)) return; // Already chaotic

        const originalText = element.textContent || element.innerText || '';
        this.originalTexts.set(element, originalText);
        
        // Determine loading type from context
        let loadingType = 'general';
        if (originalText.toLowerCase().includes('memor')) loadingType = 'memories';
        else if (originalText.toLowerCase().includes('letter')) loadingType = 'letters';

        const chaosText = window.genzDict.getContextualText('loading', loadingType);
        
        element.textContent = chaosText;
        this.chaosElements.set(element, 'loading');
    }

    /**
     * Inject strategic button chaos (30% chance)
     */
    injectButtonChaos() {
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => this.chaosifyButton(button));
    }

    /**
     * Chaosify individual button
     */
    chaosifyButton(button) {
        if (this.chaosElements.has(button)) return;
        if (button.classList.contains('chaos-safe')) return; // Skip marked safe buttons

        const originalText = button.textContent || button.innerText || '';
        this.originalTexts.set(button, originalText);

        // Determine button action
        let action = this.determineButtonAction(originalText, button);
        
        // 30% chance of chaos unless it's a critical action
        const isCritical = this.isCriticalButton(button, originalText);
        const shouldChaos = !isCritical && Math.random() < 0.3;

        if (shouldChaos) {
            const chaosText = window.genzDict.getButtonText(action, true);
            button.textContent = chaosText;
            this.chaosElements.set(button, 'button');
        }
    }

    /**
     * Determine button action from text/context
     */
    determineButtonAction(text, button) {
        const lowerText = text.toLowerCase();
        
        if (lowerText.includes('save')) return 'save';
        if (lowerText.includes('delete') || lowerText.includes('remove')) return 'delete';
        if (lowerText.includes('send')) return 'send';
        if (lowerText.includes('close') || lowerText.includes('done') || lowerText.includes('finish')) return 'close';
        
        // Check button class/id for context
        const className = button.className.toLowerCase();
        const buttonId = button.id.toLowerCase();
        
        if (className.includes('save') || buttonId.includes('save')) return 'save';
        if (className.includes('delete') || buttonId.includes('delete')) return 'delete';
        if (className.includes('send') || buttonId.includes('send')) return 'send';
        if (className.includes('close') || buttonId.includes('close')) return 'close';
        
        return 'save'; // Default fallback
    }

    /**
     * Check if button is critical (don't chaosify critical actions)
     */
    isCriticalButton(button, text) {
        const criticalPatterns = [
            /delete.*forever/i,
            /permanently.*delete/i,
            /confirm.*delete/i,
            /logout/i,
            /sign.*out/i,
            /reset.*all/i,
            /clear.*all/i
        ];

        return criticalPatterns.some(pattern => pattern.test(text)) ||
               button.classList.contains('danger') ||
               button.classList.contains('critical');
    }

    /**
     * Inject weather chaos
     */
    injectWeatherChaos() {
        // Intercept weather display updates
        this.interceptWeatherFunctions();
        
        // Update existing weather displays
        const weatherSelectors = [
            '#weather-status',
            '.weather-display',
            '[data-weather]'
        ];

        weatherSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (element.textContent) {
                    this.chaosifyWeather(element);
                }
            });
        });
    }

    /**
     * Chaosify weather display
     */
    chaosifyWeather(element) {
        const originalText = element.textContent;
        this.originalTexts.set(element, originalText);

        // Determine weather condition
        let condition = 'sunny'; // default
        if (originalText.toLowerCase().includes('rain') || originalText.toLowerCase().includes('storm')) {
            condition = 'rainy';
        } else if (originalText.toLowerCase().includes('cloud') || originalText.toLowerCase().includes('overcast')) {
            condition = 'cloudy';
        }

        const chaosText = window.genzDict.getContextualText('weather', condition);
        element.textContent = chaosText;
        this.chaosElements.set(element, 'weather');
    }

    /**
     * Inject error message chaos
     */
    injectErrorChaos() {
        // Override console.error and alert for app errors
        this.interceptErrorFunctions();
    }

    /**
     * Inject notification chaos
     */
    injectNotificationChaos() {
        // This will be called when notifications are shown
        this.interceptNotificationFunctions();
    }

    /**
     * Intercept common loading functions
     */
    interceptLoadingFunctions() {
        // Intercept common loading patterns
        const originalSetTimeout = window.setTimeout;
        window.setTimeout = (callback, delay, ...args) => {
            return originalSetTimeout(() => {
                // Check if any loading elements appeared
                this.refreshLoadingElements();
                callback();
            }, delay, ...args);
        };
    }

    /**
     * Intercept weather functions
     */
    interceptWeatherFunctions() {
        // Look for weather update functions
        if (window.updateWeatherDisplay) {
            const original = window.updateWeatherDisplay;
            window.updateWeatherDisplay = (...args) => {
                const result = original.apply(this, args);
                setTimeout(() => this.injectWeatherChaos(), 100);
                return result;
            };
        }
    }

    /**
     * Intercept error display functions
     */
    interceptErrorFunctions() {
        // Override alert with chaos
        const originalAlert = window.alert;
        window.alert = (message) => {
            const chaosMessage = window.genzDict.getContextualText('error', 'general');
            return originalAlert(`${chaosMessage}\n\n(Original: ${message})`);
        };

        // Add chaos to error displays
        const originalConsoleError = console.error;
        console.error = (...args) => {
            const chaosError = window.genzDict.getContextualText('error', 'general');
            return originalConsoleError(chaosError, ...args);
        };
    }

    /**
     * Intercept notification functions
     */
    interceptNotificationFunctions() {
        // Look for notification functions
        if (window.showNotification) {
            const original = window.showNotification;
            window.showNotification = (message, type = 'success') => {
                const chaosMessage = window.genzDict.getContextualText('notification', type);
                return original(chaosMessage, type);
            };
        }
    }

    /**
     * Refresh loading elements (for dynamic content)
     */
    refreshLoadingElements() {
        setTimeout(() => {
            const newLoadingElements = document.querySelectorAll('.loading, [data-loading]');
            newLoadingElements.forEach(element => {
                if (!this.chaosElements.has(element)) {
                    this.chaosifyLoading(element);
                }
            });
        }, 50);
    }

    /**
     * Setup chaos level toggle
     */
    setupChaosToggle() {
        // Add chaos toggle to page
        const toggle = document.createElement('div');
        toggle.innerHTML = `
            <div id="chaos-toggle" style="
                position: fixed;
                bottom: 1rem;
                right: 1rem;
                background: rgba(255, 255, 255, 0.9);
                padding: 0.5rem;
                border-radius: 0.5rem;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                z-index: 10000;
                font-size: 0.8rem;
                cursor: pointer;
                backdrop-filter: blur(10px);
            ">
                <div>✨ Chaos: ${window.genzDict.getCurrentChaosLevel()}</div>
            </div>
        `;

        document.body.appendChild(toggle);

        // Cycle through chaos levels on click
        toggle.addEventListener('click', () => {
            const levels = ['off', 'low', 'medium', 'high'];
            const current = window.genzDict.getCurrentChaosLevel();
            const currentIndex = levels.indexOf(current);
            const newLevel = levels[(currentIndex + 1) % levels.length];
            
            window.genzDict.setChaosLevel(newLevel);
            toggle.querySelector('div').textContent = `✨ Chaos: ${newLevel}`;
            
            // Refresh page elements
            this.refreshAllChaos();
        });
    }

    /**
     * Refresh all chaotic elements
     */
    refreshAllChaos() {
        // Clear existing chaos
        this.chaosElements.forEach((type, element) => {
            const original = this.originalTexts.get(element);
            if (original) {
                element.textContent = original;
            }
        });
        
        this.chaosElements.clear();
        
        // Reapply chaos with new level
        setTimeout(() => {
            this.injectButtonChaos();
            this.injectLoadingChaos();
            this.injectWeatherChaos();
        }, 100);
    }

    /**
     * Add chaos to specific element
     */
    addChaosToElement(element, context, type, data = {}) {
        if (window.genzDict.getCurrentChaosLevel() === 'off') return;
        
        const originalText = element.textContent || element.innerText || '';
        this.originalTexts.set(element, originalText);
        
        const chaosText = window.genzDict.getContextualText(context, type, data);
        element.textContent = chaosText;
        this.chaosElements.set(element, context);
    }

    /**
     * Public API for manual chaos injection
     */
    getChaosText(context, type, data = {}) {
        return window.genzDict.getContextualText(context, type, data);
    }

    /**
     * Temporarily show greeting
     */
    showGreeting() {
        const greeting = window.genzDict.getTimeBasedGreeting();
        
        const greetingEl = document.createElement('div');
        greetingEl.style.cssText = `
            position: fixed;
            top: 2rem;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.95);
            color: #333;
            padding: 1rem 2rem;
            border-radius: 2rem;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            z-index: 10001;
            font-weight: 500;
            backdrop-filter: blur(10px);
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        greetingEl.textContent = greeting;
        
        document.body.appendChild(greetingEl);
        
        setTimeout(() => greetingEl.style.opacity = '1', 100);
        setTimeout(() => {
            greetingEl.style.opacity = '0';
            setTimeout(() => greetingEl.remove(), 300);
        }, 3000);
    }
}

// Initialize chaos when page loads
window.chaosIntegration = new ChaosIntegration();

// Show greeting after a short delay
setTimeout(() => {
    if (window.chaosIntegration && window.genzDict) {
        window.chaosIntegration.showGreeting();
    }
}, 2000);

export default ChaosIntegration;
