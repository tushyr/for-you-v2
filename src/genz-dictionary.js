/**
 * Gen Z Slang Dictionary - Strategic Chaos Implementation
 * Because your app deserves PERSONALITY 💅✨
 */

class GenZDictionary {
    constructor() {
        this.chaos_level = this.getChaosLevel();
        this.session_count = this.getSessionCount();
        this.personality_state = this.getPersonalityState();
        this.user_patterns = this.getUserPatterns();
        this.initializeDictionary();
        this.initializePersonalitySystem();
    }

    /**
     * Get user's chaos tolerance level
     */
    getChaosLevel() {
        return localStorage.getItem('chaos_level') || 'medium';
    }

    /**
     * Track how many times user has used the app
     */
    getSessionCount() {
        let count = parseInt(localStorage.getItem('session_count') || '0');
        count++;
        localStorage.setItem('session_count', count.toString());
        return count;
    }

    /**
     * Get current personality state (mood of the app)
     */
    getPersonalityState() {
        const states = ['chill', 'excited', 'mysterious', 'supportive', 'playful', 'focused'];
        const savedState = localStorage.getItem('personality_state');
        const lastStateTime = parseInt(localStorage.getItem('personality_state_time') || '0');
        const now = Date.now();
        
        // Change personality state every 2-6 hours randomly
        const stateChangeInterval = (2 + Math.random() * 4) * 60 * 60 * 1000;
        
        if (!savedState || (now - lastStateTime) > stateChangeInterval) {
            const newState = states[Math.floor(Math.random() * states.length)];
            localStorage.setItem('personality_state', newState);
            localStorage.setItem('personality_state_time', now.toString());
            return newState;
        }
        
        return savedState;
    }

    /**
     * Track user behavior patterns
     */
    getUserPatterns() {
        const patterns = JSON.parse(localStorage.getItem('user_patterns') || '{}');
        const hour = new Date().getHours();
        
        // Track usage patterns
        patterns.current_hour = hour;
        patterns.recent_hours = patterns.recent_hours || [];
        patterns.recent_hours.push(hour);
        if (patterns.recent_hours.length > 50) patterns.recent_hours.shift();
        
        patterns.favorite_features = patterns.favorite_features || {};
        patterns.session_lengths = patterns.session_lengths || [];
        
        localStorage.setItem('user_patterns', JSON.stringify(patterns));
        return patterns;
    }

    /**
     * Initialize dynamic personality system
     */
    initializePersonalitySystem() {
        this.personality_traits = {
            chill: { formality: 0.2, energy: 0.3, slang_chance: 0.2 },
            excited: { formality: 0.1, energy: 0.9, slang_chance: 0.8 },
            mysterious: { formality: 0.7, energy: 0.4, slang_chance: 0.1 },
            supportive: { formality: 0.3, energy: 0.6, slang_chance: 0.4 },
            playful: { formality: 0.1, energy: 0.8, slang_chance: 0.7 },
            focused: { formality: 0.8, energy: 0.5, slang_chance: 0.1 }
        };
        
        this.surprise_moments = {
            last_surprise: parseInt(localStorage.getItem('last_surprise_time') || '0'),
            surprise_cooldown: 15 * 60 * 1000, // 15 minutes minimum between surprises
            rare_responses: this.initializeRareResponses()
        };
    }

    /**
     * Initialize rare/surprise responses
     */
    initializeRareResponses() {
        return {
            weather_rain_rare: [
                "Petition for the rain to have better timing... but also it's kinda aesthetic 🌧️",
                "The sky is really committing to this whole 'sad girl autumn' vibe today",
                "Rain check on going outside today (literally)"
            ],
            memory_save_rare: [
                "Filed under 'things that will make me cry at 2am' ✨",
                "This memory just earned VIP status in your heart 💕",
                "Future you is going to thank past you for saving this one"
            ],
            night_mode_rare: [
                "Welcome to your villain era... in the best way 🌙",
                "Dark mode activated: now we're in our mysterious era",
                "The moon said 'let them be dramatic' and honestly? Valid."
            ],
            long_session_rare: [
                "Bestie, you've been here a while... not judging, just impressed by your dedication ✨",
                "This is giving 'hyperfocus energy' and we respect the commitment",
                "Take a water break when you're ready - your hydration matters 💧"
            ]
        };
    }

    /**
     * Initialize the slang dictionary by context
     */
    initializeDictionary() {
        this.dictionary = {
            // Button Actions - 30% chance of being chaotic
            buttons: {
                save: {
                    normal: ['Save', 'Save Letter', 'Save Memory'],
                    mild: ['Secure the bag', 'Lock it in', 'Make it permanent'],
                    chaotic: ['Slay and save bestie', 'Periodt - saved!', 'This is going in the vault fr', 'Touch grass but make it digital']
                },
                delete: {
                    normal: ['Delete', 'Remove'],
                    mild: ['Yeet this', 'Send to the void'],
                    chaotic: ['Delete this nonsense', 'Straight to the shadow realm', 'This ain\'t it chief - delete']
                },
                send: {
                    normal: ['Send', 'Send Message'],
                    mild: ['Ship it', 'Send it to the universe'],
                    chaotic: ['Yeet into the void', 'Main character moment - send', 'No cap, sending this']
                },
                close: {
                    normal: ['Close', 'Done'],
                    mild: ['We\'re done here', 'Peace out'],
                    chaotic: ['I\'m deceased, close this', 'Respectfully, we\'re done', 'This concludes our ted talk']
                }
            },

            // Loading States - ALWAYS random (because loading is boring)
            loading: {
                memories: [
                    'Manifesting your memories bestie...',
                    'Your memories are giving main character energy...',
                    'Loading memories that are absolutely sending me...',
                    'Gathering your core memories like we\'re in Inside Out...',
                    'Your memories said "hold my drink" and are loading...',
                    'Summoning the good vibes from your memory bank...',
                    'Your memories are having their hot girl summer moment...',
                    'Loading memories that are about to be iconic...',
                    'Your past self is serving looks in these memories...',
                    'These memories are giving "rent-free in my head" energy...'
                ],
                letters: [
                    'Your letters are giving Shakespearean vibes...',
                    'Loading letters that are about to serve...',
                    'Your inner poet is showing and we\'re here for it...',
                    'These letters are giving "main character writing" energy...',
                    'Loading epistolary excellence...',
                    'Your letters said "watch this" and are loading...',
                    'Channeling your inner Charlotte from SATC...',
                    'These letters are giving vintage aesthetic...',
                    'Your pen game is about to be immaculate...',
                    'Loading correspondence that would make Jane Austen proud...'
                ],
                general: [
                    'Hold up, we\'re cooking something good...',
                    'Your patience is giving zen master energy...',
                    'Loading... but make it aesthetic ✨',
                    'We\'re manifesting your content bestie...',
                    'This is taking a hot minute but it\'ll be worth it...',
                    'Your app is having its glow-up moment...',
                    'Loading faster than your last situationship ended...',
                    'We\'re in our loading era and thriving...',
                    'This app is giving "worth the wait" energy...',
                    'Loading with the passion of a thousand suns...'
                ]
            },

            // Error Messages - Chaotic but helpful
            errors: {
                network: [
                    'Bestie, your wifi said "not today" 📶',
                    'The internet is giving us the silent treatment rn...',
                    'Your connection is more unstable than my last relationship 💀',
                    'Plot twist: the internet decided to take a mental health day',
                    'Your wifi is giving "I don\'t want to work" energy',
                    'Houston, we have a connection problem (but we\'ll figure it out)'
                ],
                general: [
                    'Something went wrong but we\'re not giving up bestie',
                    'Error detected but your vibe is still immaculate ✨',
                    'This error is giving "it\'s not you, it\'s me" energy',
                    'Oops! That wasn\'t very cash money of us',
                    'Error 404: Our functionality went to get milk and didn\'t come back',
                    'This is awkward... something broke but we\'ll fix it fr'
                ],
                sync: [
                    'Sync failed but your data is still serving looks elsewhere',
                    'Your devices are giving "we need to talk" energy',
                    'Sync said "I need space" but we\'ll try again',
                    'Your cross-device relationship status: it\'s complicated',
                    'Sync is in its villain era but we\'ll get it together'
                ]
            },

            // Weather Responses - MAXIMUM CHAOS
            weather: {
                sunny: [
                    'The sun is giving main character energy today ☀️',
                    'Solar powered and thriving bestie',
                    'The sun said "let me show you how it\'s done"',
                    'Vitamin D is in the building and we\'re here for it',
                    'The sun is serving absolute looks today',
                    'Golden hour vibes all day long fr'
                ],
                rainy: [
                    'The sky is in its crying era but make it aesthetic 🌧️',
                    'Rain is giving "sad girl autumn" energy',
                    'The clouds said "let\'s be emotional today"',
                    'Nature is having its feelings and we respect that',
                    'The sky is giving main character breakdown energy',
                    'Rain hits different when you\'re in your feels'
                ],
                cloudy: [
                    'The sky is giving mysterious main character energy ☁️',
                    'Clouds are serving drama and we\'re living for it',
                    'The sky said "I\'m not like other skies, I\'m a cool sky"',
                    'Overcast but make it moody aesthetic',
                    'The clouds are giving "I have secrets" energy'
                ]
            },

            // Notifications - Positive chaos
            notifications: {
                success: [
                    'That was very cash money of you! ✨',
                    'You just served excellence and we witnessed it',
                    'Bestie, you\'re doing amazing sweetie 💅',
                    'That was giving main character energy fr',
                    'You ate and left no crumbs',
                    'Iconic behavior detected',
                    'You\'re in your success era and we love to see it'
                ],
                sync: [
                    'Your devices are now in a healthy relationship ❤️',
                    'Sync successful - your data is living its best life',
                    'Cross-device harmony achieved bestie',
                    'Your data said "we\'re better together" and meant it',
                    'Sync completed with the energy of a thousand suns',
                    'Cloud sync is giving main character energy across all devices ✨',
                    'Your memories just got their passport to travel between devices 🌍',
                    'Synchronization complete - your data is serving looks everywhere 💅'
                ]
            },

            // Sync-specific personality
            sync: {
                connecting: [
                    'Sliding into Google Drive\'s DMs... 💌',
                    'Your data is about to meet its cloud soulmate ☁️💕',
                    'Establishing connection with the energy of a thousand WiFi signals 📶',
                    'Google Drive said "hey bestie" and we\'re here for it'
                ],
                uploading: [
                    'Sending your vibes to the cloud stratosphere 🚀',
                    'Your memories are moving to their penthouse in the sky ☁️🏠',
                    'Data upload in progress - they\'re about to be everywhere 📤',
                    'Your content is getting its passport stamped for cloud travel ✈️'
                ],
                downloading: [
                    'Your data is coming home from its cloud vacation 🏖️➡️📱',
                    'Downloading fresh content like it\'s the latest drop 📥',
                    'Your memories said "we missed you" and are coming back 💕',
                    'Cloud to device data transfer giving reunion energy 🤗'
                ],
                complete: [
                    'Sync complete! Your data relationship status: synchronized 💍',
                    'Cross-device harmony achieved - they\'re all speaking the same language now 🌍',
                    'Your digital ecosystem is now in perfect balance ⚖️✨',
                    'Synchronization successful - chef\'s kiss to your data management 👨‍🍳💋'
                ],
                error: [
                    'Sync hit a plot twist but we don\'t give up that easy 🔄',
                    'Your connection said "it\'s not you, it\'s me" but we\'ll try again 💪',
                    'Network gremlins are causing drama but we\'re sorting it out 👹➡️😇',
                    'Sync stumbled but your local data is still serving looks 💅'
                ]
            },

            // Empty States - Encouraging chaos
            empty: {
                memories: [
                    'No memories yet? Time to touch grass and make some! 🌱',
                    'Your memory bank is giving fresh start energy',
                    'This space is waiting for your main character moments',
                    'No memories detected - go live your best life bestie!',
                    'Your future self will thank you for the memories you\'re about to make'
                ],
                letters: [
                    'No letters yet? Time to channel your inner poet bestie ✍️',
                    'This space is giving "write your heart out" energy',
                    'Your future self is waiting for some epistolary excellence',
                    'No letters detected - go write something that would make Shakespeare proud'
                ]
            },

            // Help Tooltips - Informative but fun
            help: {
                memories: [
                    'Pro tip: Add photos that spark joy ✨',
                    'Remember: good vibes only in this memory space',
                    'Friendly reminder: your memories are giving main character energy'
                ],
                letters: [
                    'Write like your crush is reading bestie 💕',
                    'Channel your inner Charlotte from SATC',
                    'Your pen game is about to be immaculate'
                ]
            },

            // Time-based greetings
            greetings: {
                morning: [
                    'Good morning bestie! Ready to serve looks today? ☀️',
                    'Morning! Your day is about to be iconic',
                    'Rise and grind but make it aesthetic'
                ],
                afternoon: [
                    'Afternoon bestie! Hope your day is giving main character energy ✨',
                    'Good afternoon! You\'re serving looks today',
                    'Afternoon vibes are immaculate'
                ],
                evening: [
                    'Evening bestie! Time to reflect on today\'s iconic moments 🌙',
                    'Good evening! Your day was giving excellence',
                    'Evening energy is giving cozy main character vibes'
                ],
                late: [
                    'Bestie it\'s 3am... but we don\'t judge your nocturnal energy 🌙',
                    'Late night thoughts are hitting different rn',
                    'The vampire hours are upon us and we\'re here for it'
                ]
            }
        };
    }

    /**
     * Get time-appropriate greeting
     */
    getTimeBasedGreeting() {
        const hour = new Date().getHours();
        let timeOfDay;
        
        if (hour >= 5 && hour < 12) timeOfDay = 'morning';
        else if (hour >= 12 && hour < 17) timeOfDay = 'afternoon';
        else if (hour >= 17 && hour < 22) timeOfDay = 'evening';
        else timeOfDay = 'late';

        return this.getRandomFromArray(this.dictionary.greetings[timeOfDay]);
    }

    /**
     * Smart randomization based on chaos level and context
     */
    getButtonText(action, shouldRandomize = null) {
        // 30% chance of chaos for buttons, unless specified
        if (shouldRandomize === null) {
            shouldRandomize = Math.random() < 0.3;
        }

        if (!shouldRandomize || this.chaos_level === 'off') {
            return this.getRandomFromArray(this.dictionary.buttons[action]?.normal || [action]);
        }

        const level = this.chaos_level === 'high' ? 'chaotic' : 'mild';
        const options = this.dictionary.buttons[action]?.[level] || this.dictionary.buttons[action]?.normal || [action];
        
        return this.getRandomFromArray(options);
    }

    /**
     * Loading text - ALWAYS random because loading is boring
     */
    getLoadingText(type = 'general') {
        return this.getRandomFromArray(this.dictionary.loading[type] || this.dictionary.loading.general);
    }

    /**
     * Error messages with personality
     */
    getErrorText(type = 'general') {
        return this.getRandomFromArray(this.dictionary.errors[type] || this.dictionary.errors.general);
    }

    /**
     * Weather commentary - MAXIMUM CHAOS
     */
    getWeatherText(condition) {
        return this.getRandomFromArray(this.dictionary.weather[condition] || ['Weather is doing weather things 🌤️']);
    }

    /**
     * Notification text
     */
    getNotificationText(type = 'success') {
        return this.getRandomFromArray(this.dictionary.notifications[type] || this.dictionary.notifications.success);
    }

    /**
     * Empty state encouragement
     */
    getEmptyStateText(type) {
        return this.getRandomFromArray(this.dictionary.empty[type] || ['Nothing here yet bestie! Time to create something iconic ✨']);
    }

    /**
     * Help tooltip text
     */
    getHelpText(type) {
        return this.getRandomFromArray(this.dictionary.help[type] || ['You\'re doing great bestie! ✨']);
    }

    /**
     * Utility: Get random item from array
     */
    getRandomFromArray(array) {
        if (!array || array.length === 0) return 'Loading...';
        return array[Math.floor(Math.random() * array.length)];
    }

    /**
     * Progressive chaos - more chaos for power users
     */
    shouldBeMoreChaotic() {
        // Users who have been here longer get more chaos
        if (this.session_count > 10) return true;
        // Weekend energy
        const day = new Date().getDay();
        if (day === 0 || day === 6) return true;
        // Late night energy
        const hour = new Date().getHours();
        if (hour >= 22 || hour <= 6) return true;
        
        return false;
    }

    /**
     * Smart personality-driven text generation
     */
    getPersonalityText(context, type, data = {}) {
        const currentTraits = this.personality_traits[this.personality_state] || this.personality_traits.chill;
        const shouldUseSurprise = this.shouldTriggerSurprise(context, type);
        
        // Track feature usage for personality adaptation
        this.trackFeatureUsage(context);
        
        if (shouldUseSurprise) {
            const surprise = this.getSurpriseResponse(context, type);
            if (surprise) {
                this.recordSurprise();
                return surprise;
            }
        }
        
        // Personality-influenced probability of using slang
        const usePersonality = Math.random() < currentTraits.slang_chance;
        
        if (!usePersonality || this.personality_state === 'focused') {
            return this.getNormalText(context, type);
        }
        
        return this.getContextualText(context, type, data);
    }

    /**
     * Original context-aware text generation (now internal)
     */
    getContextualText(context, type, data = {}) {
        switch (context) {
            case 'loading':
                return this.getLoadingText(type);
            case 'error':
                return this.getErrorText(type);
            case 'button':
                return this.getButtonText(type, data.forceRandom);
            case 'weather':
                return this.getWeatherText(type);
            case 'notification':
                return this.getNotificationText(type);
            case 'empty':
                return this.getEmptyStateText(type);
            case 'help':
                return this.getHelpText(type);
            case 'greeting':
                return this.getTimeBasedGreeting();
            default:
                return 'Your app is serving looks bestie ✨';
        }
    }

    /**
     * Get normal, professional text when personality is subdued
     */
    getNormalText(context, type) {
        const normalTexts = {
            loading: {
                memories: 'Loading your memories...',
                letters: 'Loading your letters...',
                general: 'Loading...'
            },
            notification: {
                success: 'Success!',
                sync: 'Synchronized successfully'
            },
            button: {
                save: 'Save',
                delete: 'Delete',
                send: 'Send',
                close: 'Close'
            },
            weather: {
                sunny: 'Sunny and clear',
                rainy: 'Rainy weather',
                cloudy: 'Cloudy skies'
            },
            empty: {
                memories: 'No memories yet. Create your first memory!',
                letters: 'No letters yet. Write your first letter!'
            }
        };
        
        return normalTexts[context]?.[type] || normalTexts[context]?.general || 'Ready';
    }

    /**
     * Determine if we should surprise the user
     */
    shouldTriggerSurprise(context, type) {
        const now = Date.now();
        const timeSinceLastSurprise = now - this.surprise_moments.last_surprise;
        
        if (timeSinceLastSurprise < this.surprise_moments.surprise_cooldown) {
            return false;
        }
        
        // Different surprise rates based on context
        const surpriseRates = {
            weather: 0.05, // 5% chance
            notification: 0.15, // 15% chance
            loading: 0.02, // 2% chance
            button: 0.08 // 8% chance
        };
        
        const baseRate = surpriseRates[context] || 0.03;
        
        // Increase surprise rate for power users
        const userMultiplier = this.session_count > 20 ? 1.5 : 1;
        
        // Personality influences surprise rate
        const personalityMultiplier = this.personality_state === 'playful' ? 2 : 
                                    this.personality_state === 'excited' ? 1.5 :
                                    this.personality_state === 'focused' ? 0.3 : 1;
        
        const finalRate = baseRate * userMultiplier * personalityMultiplier;
        
        return Math.random() < finalRate;
    }

    /**
     * Get a surprise response if available
     */
    getSurpriseResponse(context, type) {
        const key = `${context}_${type}_rare`;
        const responses = this.surprise_moments.rare_responses[key];
        
        if (responses && responses.length > 0) {
            return this.getRandomFromArray(responses);
        }
        
        // Check for generic surprises
        if (context === 'weather' && this.surprise_moments.rare_responses.weather_rain_rare) {
            return this.getRandomFromArray(this.surprise_moments.rare_responses.weather_rain_rare);
        }
        
        return null;
    }

    /**
     * Record that we just surprised the user
     */
    recordSurprise() {
        const now = Date.now();
        this.surprise_moments.last_surprise = now;
        localStorage.setItem('last_surprise_time', now.toString());
    }

    /**
     * Track which features user engages with most
     */
    trackFeatureUsage(feature) {
        this.user_patterns.favorite_features[feature] = (this.user_patterns.favorite_features[feature] || 0) + 1;
        localStorage.setItem('user_patterns', JSON.stringify(this.user_patterns));
    }

    /**
     * Check if it's time for a long session surprise
     */
    checkLongSession() {
        const sessionStart = parseInt(localStorage.getItem('session_start_time') || Date.now().toString());
        const now = Date.now();
        const sessionLength = now - sessionStart;
        
        // After 30 minutes, occasionally remind about breaks
        if (sessionLength > 30 * 60 * 1000 && Math.random() < 0.1) {
            return this.getRandomFromArray(this.surprise_moments.rare_responses.long_session_rare);
        }
        
        return null;
    }

    /**
     * Set chaos level (off, low, medium, high)
     */
    setChaosLevel(level) {
        this.chaos_level = level;
        localStorage.setItem('chaos_level', level);
    }

    /**
     * Get current chaos level
     */
    getCurrentChaosLevel() {
        return this.chaos_level;
    }
}

// Initialize global instance
window.genzDict = new GenZDictionary();

export default GenZDictionary;
