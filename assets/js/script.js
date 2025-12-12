// ===== PAGE LOAD SEQUENCE - COORDINATED TIMING =====
let pageLoaded = false;
let animationsReady = false;

// Fix viewport height for mobile browsers
function setViewportHeight() {
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}

setViewportHeight();
window.addEventListener('resize', setViewportHeight);
window.addEventListener('orientationchange', setViewportHeight);

// Coordinated page load sequence
window.addEventListener('load', function() {
    // Step 1: Remove loading overlay (500ms)
    setTimeout(function() {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
        pageLoaded = true;
        
        // Mark the first slide as loaded (no animate class)
        const firstSlide = document.querySelector('.slide.active');
        if (firstSlide) {
            firstSlide.setAttribute('data-loaded', 'true');
        }
    }, 500);

    // Step 2: Initialize hero animations (800ms - after overlay is gone)
    setTimeout(function() {
        initializeHeroAnimations();
        animationsReady = true;
    }, 800);

    // Step 3: Start autoplay (3000ms - after everything is settled)
    setTimeout(() => {
        if (slides.length > 1) {
            setInterval(autoSlide, 5000);
        }
    }, 3000);
});

// Initialize hero animations properly
function initializeHeroAnimations() {
    const socialLinks = document.querySelector('.social-links');
    const firstSlide = document.querySelector('.slide.active');
    
    if (socialLinks) {
        // Force social links to be visible immediately
        socialLinks.style.opacity = '1';
        socialLinks.style.visibility = 'visible';
        socialLinks.style.animation = 'fadeInRight 0.8s ease-out forwards';
    }
    
    // Ensure first slide content is visible
    if (firstSlide) {
        const slideContent = firstSlide.querySelector('.slide-content');
        if (slideContent) {
            slideContent.style.opacity = '1';
            slideContent.style.transform = 'translateY(0)';
        }
    }
}

// ===== HEADER LOGO MANAGEMENT =====
const headerLogo = document.querySelector('.header-logo');
const independentLogo = document.querySelector('.independent-logo');
const heroSection = document.querySelector('.hero-slider');
const header = document.querySelector('header');

// Initialize header state
function initializeHeaderState() {
    if (!heroSection) return;
    
    const heroHeight = heroSection.offsetHeight;
    const scrollPosition = window.scrollY;
    const pastHero = scrollPosition > heroHeight - 100;
    
    // Set initial states without animation
    if (headerLogo) {
        if (pastHero) {
            headerLogo.classList.add('visible');
        } else {
            headerLogo.classList.remove('visible');
        }
    }
    
    // Set header visibility
    if (header) {
        if (scrollPosition > 100) {
            header.classList.add('header-visible');
        }
    }
}

// Initialize on load (after a brief delay to prevent flashing)
window.addEventListener('load', function() {
    setTimeout(initializeHeaderState, 100);
});

// Observe hero visibility for independent logo
if (independentLogo && heroSection) {
    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && entry.intersectionRatio > 0.1) {
                independentLogo.classList.add('is-visible');
            } else {
                independentLogo.classList.remove('is-visible');
            }
        });
    }, { 
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
        rootMargin: '0px'
    });

    // Start observing after page load
    window.addEventListener('load', function() {
        setTimeout(() => {
            heroObserver.observe(heroSection);
        }, 200);
    });
}

function toggleHeaderLogo() {
    if (!heroSection || !pageLoaded) return;

    const heroHeight = heroSection.offsetHeight;
    const scrollPosition = window.scrollY;
    const pastHero = scrollPosition > heroHeight - 100;

    if (headerLogo) {
        if (pastHero) {
            headerLogo.classList.add('visible');
        } else {
            headerLogo.classList.remove('visible');
        }
    }
}

// ===== HEADER SCROLL BEHAVIOR =====
let lastScrollTop = 0;
let scrollTimeout;

window.addEventListener('scroll', function() {
    // Debounce scroll events slightly
    if (scrollTimeout) {
        clearTimeout(scrollTimeout);
    }
    
    scrollTimeout = setTimeout(function() {
        if (!pageLoaded) return;
        
        const st = window.pageYOffset || document.documentElement.scrollTop;
        
        toggleHeaderLogo();
        
        // Header hide/show on scroll
        if (st > lastScrollTop && st > 100) {
            header.classList.remove('header-visible');
            header.classList.add('header-hidden');
        } else {
            header.classList.remove('header-hidden');
            header.classList.add('header-visible');
        }
        lastScrollTop = st <= 0 ? 0 : st;
    }, 10);
});

// ===== HERO SLIDER =====
// ===== HERO SLIDER =====
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.slider-dot');

function changeSlide(index) {
    // Don't allow slide changes until animations are ready
    if (!animationsReady) return;
    
    const previousSlide = currentSlide;
    
    // Remove active and animate classes from current slide
    slides[currentSlide].classList.remove('active', 'animate');
    dots[currentSlide].classList.remove('active');

    if (index < 0) {
        currentSlide = slides.length - 1;
    } else if (index >= slides.length) {
        currentSlide = 0;
    } else {
        currentSlide = index;
    }

    // Add active class first
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    
    // Check if this slide has been loaded before
    const isFirstLoadOfSlide = !slides[currentSlide].getAttribute('data-loaded');
    
    if (isFirstLoadOfSlide) {
        // First time showing this slide - mark as loaded
        slides[currentSlide].setAttribute('data-loaded', 'true');
    }
    
    // Always add animate class for slide transitions (except the very first slide on page load)
    setTimeout(() => {
        slides[currentSlide].classList.add('animate');
        triggerSideAnimations();
    }, 50);
}

function triggerSideAnimations() {
    const socialLinks = document.querySelector('.social-links');

    if (socialLinks) {
        // Reset and replay animation
        socialLinks.style.animation = 'none';
        
        // Force reflow
        void socialLinks.offsetWidth;
        
        // Reapply animation
        socialLinks.style.animation = 'fadeInRight 0.8s ease-out forwards';
    }
}

function autoSlide() {
    if (!animationsReady) return;
    let next = (currentSlide + 1) % slides.length;
    changeSlide(next);
}
// ===== MOBILE MENU =====
function toggleMenu() {
    const navMenu = document.getElementById('navMenu');
    const navDropdown = document.querySelector('.nav-dropdown');
    const isActive = navMenu.classList.contains('active');
    
    navMenu.classList.toggle('active');
    
    if (!isActive && navDropdown) {
        navDropdown.classList.remove('active');
    }
}

// Dropdown Toggle
const dropdownToggle = document.querySelector('.dropdown-toggle');
const navDropdown = document.querySelector('.nav-dropdown');

if (dropdownToggle && navDropdown) {
    dropdownToggle.addEventListener('click', function(e) {
        e.preventDefault();
        
        if (window.innerWidth <= 768) {
            e.stopPropagation();
            navDropdown.classList.toggle('active');
        }
    });

    const dropdownLinks = document.querySelectorAll('nav .dropdown-menu a');
    dropdownLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                setTimeout(() => {
                    navDropdown.classList.remove('active');
                    document.getElementById('navMenu').classList.remove('active');
                }, 100);
            }
        });
    });

    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            if (navDropdown && !navDropdown.contains(e.target)) {
                navDropdown.classList.remove('active');
            }
        }
    });

    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            navDropdown.classList.remove('active');
        }
    });
}

// Close menu when clicking nav links
document.querySelectorAll('.nav-center a:not(.dropdown-toggle)').forEach(link => {
    link.addEventListener('click', function() {
        if (window.innerWidth <= 768) {
            document.getElementById('navMenu').classList.remove('active');
            if (navDropdown) {
                navDropdown.classList.remove('active');
            }
        }
    });
});

// ===== SMOOTH SCROLLING =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            const navMenu = document.getElementById('navMenu');
            if (navMenu) {
                navMenu.classList.remove('active');
            }
        }
    });
});

// ===== COUNTER ANIMATIONS =====
function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString() + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 20);
}

function animateCounterWithDecimal(element, target, suffix) {
    let current = 0;
    const increment = target / 100;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = '2.5' + suffix + '+';
            clearInterval(timer);
        } else {
            const displayValue = (current / 1000000).toFixed(1);
            element.textContent = displayValue + suffix;
        }
    }, 20);
}

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statItems = document.querySelectorAll('.about-stats-container .stat-item h2');
            if (statItems.length >= 4) {
                animateCounter(statItems[0], 59000);
                animateCounterWithDecimal(statItems[1], 2500000, 'M');
                animateCounter(statItems[2], 255);
                animateCounter(statItems[3], 115);
            }
            counterObserver.disconnect();
        }
    });
}, {
    threshold: 0.2
});

const aboutSection = document.querySelector('.about-section');
if (aboutSection) {
    counterObserver.observe(aboutSection);
}

// ===== SWIPER INITIALIZATION =====
if (document.querySelector('.services-swiper')) {
    const swiperServices = new Swiper('.services-swiper', {
        loop: true,
        spaceBetween: 32,
        slidesPerView: 'auto',
        grabCursor: true,
        speed: 600,
        centeredSlides: false,
        
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        },
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        autoplay: {
            delay: 3000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },
        breakpoints: {
            320: { slidesPerView: 1, spaceBetween: 10 },
            640: { slidesPerView: '1.5', spaceBetween: 24 },
            1024: { slidesPerView: 'auto', spaceBetween: 32 }
        }
    });
}

// ===== PARTNERS MARQUEE =====
const partnerTracks = document.querySelectorAll('.partners__content');
partnerTracks.forEach(track => {
    const cards = [...track.children];
    for (const card of cards) {
        track.appendChild(card.cloneNode(true));
    }
});

// ===== Expo section ====== //
// Background slideshow for single Expo section
let currentExpoBg = 0;
const expoBgSlides = document.querySelectorAll('.expo-background .bg-slide');

function changeExpoBg() {
    if (expoBgSlides.length > 0) {
        expoBgSlides[currentExpoBg].classList.remove('active');
        currentExpoBg = (currentExpoBg + 1) % expoBgSlides.length;
        expoBgSlides[currentExpoBg].classList.add('active');
    }
}

// Change background every 4 seconds
if (expoBgSlides.length > 1) {
    setInterval(changeExpoBg, 4000);
}

// Dropdown navigation handlers
const expoDropdownItems = document.querySelectorAll('.dropdown-item');
expoDropdownItems.forEach(item => {
    item.addEventListener('click', function(e) {
        e.stopPropagation();
        const link = this.getAttribute('data-link');
        if (link) window.location.href = link;
    });
});

const expoHighlightsContainer = document.getElementById('expoHighlightsContainer');
const expoPartnersContainer = document.getElementById('expoPartnersContainer');
const expoHighlightsContainer2024 = document.getElementById('expoHighlightsContainer2024');
const expoPartnersContainer2024 = document.getElementById('expoPartnersContainer2024');

if (expoHighlightsContainer) {
    expoHighlightsContainer.addEventListener('click', function() {
        const link = this.getAttribute('data-link');
        if (link) window.location.href = link;
    });
}

if (expoPartnersContainer) {
    expoPartnersContainer.addEventListener('click', function() {
        const link = this.getAttribute('data-link');
        if (link) window.location.href = link;
    });
}

if (expoHighlightsContainer2024) {
    expoHighlightsContainer2024.addEventListener('click', function() {
        const link = this.getAttribute('data-link');
        if (link) window.location.href = link;
    });
}

if (expoPartnersContainer2024) {
    expoPartnersContainer2024.addEventListener('click', function() {
        const link = this.getAttribute('data-link');
        if (link) window.location.href = link;
    });
}

document.querySelectorAll('.learn-more-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        window.location.href = 'assets/Extra HTMLs/serviceslearnmore.html'; // put your link here
    });
});

// ===== CHATBOT FUNCTIONALITY - FIXED VERSION =====
// Add this to the VERY END of your script.js file, or create a separate chatbot.js

// Wait for EVERYTHING to load
window.addEventListener('load', function() {
    console.log('🤖 Initializing chatbot...');
    
    // Small delay to ensure all elements are ready
    setTimeout(function() {
        initializeChatbotFixed();
    }, 100);
});

function initializeChatbotFixed() {
    console.log('🔍 Checking chatbot elements...');
    
    // Chatbot State
    const chatbotState = {
        isOpen: false,
        messageCount: 0,
        userHasInteracted: false,
        conversationStage: 'initial',
    };

    // DOM Elements - with error checking
    const chatButton = document.getElementById('chatButton');
    const chatWindow = document.getElementById('chatWindow');
    const minimizeBtn = document.getElementById('minimizeBtn');
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendButton');
    const quickActions = document.getElementById('quickActions');
    const notificationBadge = document.getElementById('notificationBadge');
    const contactModal = document.getElementById('contactModal');
    const contactModalClose = document.getElementById('contactModalClose');
    const liveChatOption = document.getElementById('liveChatOption');

    // Debug: Check if elements exist
    console.log('Chat Button:', chatButton);
    console.log('Chat Window:', chatWindow);
    
    if (!chatButton) {
        console.error('❌ Chat button not found!');
        return;
    }
    
    if (!chatWindow) {
        console.error('❌ Chat window not found!');
        return;
    }

    console.log('✅ All elements found!');

    // AI Response Database
    const botResponses = {
        greetings: [
            "Hello! 👋 How can I help you today?",
            "Hi there! Welcome to Engineers Vlogs! What brings you here today?",
            "Hey! Great to see you! How can I assist you?"
        ],
        services: {
            message: "We offer a wide range of services:\n\n🤖 Robotics Training\n💻 STEAM Education\n📹 Engineering Media\n💻 Computer Engineering Software Training\n🏗️ Civil Engineering Training\n📱 Digital Marketing\n\nWhich service interests you the most?",
            quick: true
        },
        programs: {
            message: "Our training programs include:\n\n✨ Hands-on robotics workshops\n✨ STEAM education for schools\n✨ Professional development courses\n✨ Project-based learning\n✨ Industry-aligned curriculum\n\nWe've impacted over 2 million students! Would you like to know more about any specific program?",
            quick: false
        },
        contact: {
            message: "We'd love to hear from you! 🌟\n\nYou can reach us at:\n📧 Email: info.engineersvlogs@gmail.com\n📍 Location: Bafal, Kathmandu, Nepal\n\nWould you like to connect directly via WhatsApp, email, or chat with our team live?",
            showContactOptions: true
        },
        expo: {
            message: "🎉 Our Orbit Engineering Expo is an exciting annual event!\n\nWe showcase:\n• Student projects\n• Innovation displays\n• Technology demonstrations\n• Industry partnerships\n\nWe've already organized Expo 1.0 and 2.0 successfully! Check our website for upcoming events. Interested in participating?",
            quick: false
        },
        partners: {
            message: "We're proud to partner with leading educational institutions and organizations! 🤝\n\nOur partnerships help us deliver quality education across Nepal. Would you like to explore partnership opportunities with us?",
            quick: false
        },
        pricing: {
            message: "Our pricing varies based on the program and requirements. 💰\n\nFor detailed pricing information and customized packages, I'd recommend connecting with our team directly. They can provide a quote tailored to your needs!\n\nWould you like me to connect you with them?",
            showContactOptions: true
        },
        default: [
            "That's a great question! Let me connect you with our team for detailed information. They'll be able to help you better! 😊",
            "I'd love to provide more specific information. Would you like to chat with our team directly?",
            "For detailed information about that, our team would be the best resource. Shall I connect you?"
        ]
    };

    // Toggle Chat Window
    function toggleChat() {
        console.log('🔄 Toggling chat. Current state:', chatbotState.isOpen);
        chatbotState.isOpen = !chatbotState.isOpen;
        chatWindow.classList.toggle('active');
        chatButton.classList.toggle('active');
        notificationBadge.classList.add('hidden');
        
        if (chatbotState.isOpen) {
            chatInput.focus();
            chatbotState.userHasInteracted = true;
            console.log('✅ Chat opened!');
        } else {
            console.log('✅ Chat closed!');
        }
    }

    // Send Message
    function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        console.log('📤 Sending message:', message);

        // Add user message
        addMessage(message, 'user');
        chatInput.value = '';
        autoResizeTextarea();
        
        // Hide quick actions after first message
        if (chatbotState.messageCount === 0) {
            quickActions.classList.add('hidden');
        }
        
        chatbotState.messageCount++;
        
        // Show typing indicator
        showTypingIndicator();
        
        // Process message and respond
        setTimeout(() => {
            hideTypingIndicator();
            processUserMessage(message);
        }, 1000 + Math.random() * 1000);
    }

    // Add Message to Chat
    function addMessage(text, sender = 'bot', options = {}) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const time = new Date().toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
        });
        
        if (sender === 'bot') {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <img src="assets/images/white bg (1).svg" alt="Bot">
                </div>
                <div class="message-content">
                    <div class="message-bubble">
                        <p>${text.replace(/\n/g, '</p><p>')}</p>
                    </div>
                    <span class="message-time">${time}</span>
                </div>
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <svg viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z"/>
                    </svg>
                </div>
                <div class="message-content">
                    <div class="message-bubble">
                        <p>${text}</p>
                    </div>
                    <span class="message-time">${time}</span>
                </div>
            `;
        }
        
        chatMessages.appendChild(messageDiv);
        
        // Add contact options if needed
        if (options.showContactOptions) {
            setTimeout(() => {
                addContactOptionsMessage();
            }, 500);
        }
        
        scrollToBottom();
    }

    // Add Contact Options Message
    function addContactOptionsMessage() {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <img src="assets/images/white bg (1).svg" alt="Bot">
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="contact-options-msg">
                        <button class="contact-btn whatsapp" onclick="window.open('https://wa.me/9779864215769?text=Hi!%20I%20was%20chatting%20on%20your%20website%20and%20I%27m%20interested%20in%20learning%20more%20about%20Engineers%20Vlogs%20services.', '_blank')">
                            <i class="ri-whatsapp-line"></i>
                            <span>WhatsApp Chat</span>
                        </button>
                        <a href="mailto:info.engineersvlogs@gmail.com" class="contact-btn email">
                            <i class="ri-mail-line"></i>
                            <span>Send Email</span>
                        </a>
                        <button class="contact-btn live-chat" onclick="initiateLiveChatGlobal()">
                            <i class="ri-customer-service-2-line"></i>
                            <span>Live Chat with Team</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    // Process User Message with AI Logic
    function processUserMessage(message) {
        const lowerMessage = message.toLowerCase();
        
        // Greeting detection
        if (/(hi|hello|hey|greetings)/i.test(lowerMessage)) {
            const response = botResponses.greetings[Math.floor(Math.random() * botResponses.greetings.length)];
            addMessage(response);
            return;
        }
        
        // Service inquiry
        if (/(service|what do you|what can|offer|provide)/i.test(lowerMessage)) {
            addMessage(botResponses.services.message);
            return;
        }
        
        // Program inquiry
        if (/(program|training|course|workshop|learn|study)/i.test(lowerMessage)) {
            addMessage(botResponses.programs.message);
            return;
        }
        
        // Contact inquiry
        if (/(contact|reach|email|phone|address|location|where)/i.test(lowerMessage)) {
            addMessage(botResponses.contact.message, 'bot', { showContactOptions: true });
            return;
        }
        
        // Expo inquiry
        if (/(expo|event|orbit|exhibition)/i.test(lowerMessage)) {
            addMessage(botResponses.expo.message);
            return;
        }
        
        // Partner inquiry
        if (/(partner|collaboration|collaborate|work with)/i.test(lowerMessage)) {
            addMessage(botResponses.partners.message);
            return;
        }
        
        // Pricing inquiry
        if (/(price|cost|fee|how much|pricing|payment)/i.test(lowerMessage)) {
            addMessage(botResponses.pricing.message, 'bot', { showContactOptions: true });
            return;
        }
        
        // After 3 messages, suggest connecting to team
        if (chatbotState.messageCount >= 3 && chatbotState.conversationStage === 'initial') {
            chatbotState.conversationStage = 'contact';
            addMessage("I'd love to help you further! To give you the most accurate and detailed information, would you like to connect with our team directly? They can answer all your questions! 😊", 'bot', { showContactOptions: true });
            return;
        }
        
        // Default response
        const defaultResponse = botResponses.default[Math.floor(Math.random() * botResponses.default.length)];
        addMessage(defaultResponse);
        
        // Offer contact after default response
        setTimeout(() => {
            if (chatbotState.conversationStage !== 'contact') {
                addMessage("Would you like to speak with our team for more details?", 'bot', { showContactOptions: true });
                chatbotState.conversationStage = 'contact';
            }
        }, 1500);
    }

    // Handle Quick Actions
    function handleQuickAction(action) {
        const actionText = {
            'services': 'Tell me about your services',
            'programs': 'What training programs do you offer?',
            'contact': 'How can I contact you?',
            'expo': 'Tell me about Orbit Engineering Expo'
        };
        
        addMessage(actionText[action], 'user');
        chatbotState.messageCount++;
        quickActions.classList.add('hidden');
        
        showTypingIndicator();
        setTimeout(() => {
            hideTypingIndicator();
            
            switch(action) {
                case 'services':
                    addMessage(botResponses.services.message);
                    break;
                case 'programs':
                    addMessage(botResponses.programs.message);
                    break;
                case 'contact':
                    addMessage(botResponses.contact.message, 'bot', { showContactOptions: true });
                    break;
                case 'expo':
                    addMessage(botResponses.expo.message);
                    break;
            }
        }, 1000);
    }

    // Typing Indicator
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-indicator';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <img src="assets/images/white bg (1).svg" alt="Bot">
            </div>
            <div class="message-content">
                <div class="message-bubble">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;
        chatMessages.appendChild(typingDiv);
        scrollToBottom();
    }

    function hideTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Auto-resize Textarea
    function autoResizeTextarea() {
        chatInput.style.height = 'auto';
        chatInput.style.height = chatInput.scrollHeight + 'px';
    }

    // Scroll to Bottom
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Contact Modal Functions
    function openContactModal() {
        contactModal.classList.add('active');
    }

    function closeContactModal() {
        contactModal.classList.remove('active');
    }

    // Initiate Live Chat
    function initiateLiveChat() {
        addMessage("Connecting you to a live team member... 🔄", 'bot');
        showTypingIndicator();
        
        setTimeout(() => {
            hideTypingIndicator();
            addMessage("Great! I'm connecting you with our team. They'll respond shortly!", 'bot');
            
            setTimeout(() => {
                addMessage("Hi! This is the Engineers Vlogs team. How can we help you today? 😊", 'bot');
            }, 1500);
        }, 2000);
    }

    // Make initiateLiveChat globally accessible
    window.initiateLiveChatGlobal = initiateLiveChat;

    // Event Listeners
    console.log('🔗 Attaching event listeners...');
    
    chatButton.addEventListener('click', function(e) {
        console.log('🖱️ Chat button clicked!');
        e.preventDefault();
        e.stopPropagation();
        toggleChat();
    });
    
    minimizeBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        toggleChat();
    });
    
    sendButton.addEventListener('click', sendMessage);
    
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Auto-resize textarea
    chatInput.addEventListener('input', autoResizeTextarea);

    // Quick Actions
    document.querySelectorAll('.quick-action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            handleQuickAction(action);
        });
    });

    // Contact Modal
    contactModalClose.addEventListener('click', closeContactModal);
    contactModal.addEventListener('click', (e) => {
        if (e.target === contactModal) {
            closeContactModal();
        }
    });

    liveChatOption.addEventListener('click', () => {
        closeContactModal();
        initiateLiveChat();
    });

    // Show welcome message after delay
    setTimeout(() => {
        if (!chatbotState.isOpen && !chatbotState.userHasInteracted) {
            notificationBadge.classList.remove('hidden');
            console.log('👋 Showing notification badge');
        }
    }, 3000);

    console.log('✅ Chatbot initialized successfully!');
}

// Add this diagnostic at the very end
console.log('📋 Chatbot script loaded!');