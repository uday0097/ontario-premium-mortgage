document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Sticky Navigation & Hamburger Menu
  // ==========================================
  const header = document.getElementById('header');
  const hamburger = document.getElementById('hamburger-menu');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Sticky Header Scroll Event
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    // Update process timeline progress based on scroll position
    updateTimelineProgress();
  });

  // Toggle Hamburger Menu
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  // Close Mobile Menu on Nav Click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });

  // ==========================================
  // 2. Real-Time Mortgage & Financing Calculator
  // ==========================================
  const amountSlider = document.getElementById('hero-amount-slider');
  const valueSlider = document.getElementById('hero-value-slider');
  const loanDisplay = document.getElementById('loan-amount-display');
  const propertyDisplay = document.getElementById('property-value-display');
  const paymentEstimate = document.getElementById('monthly-payment-estimate');
  const purposeSelect = document.getElementById('hero-purpose');

  // Format number as CAD currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Base interest rates depending on selection
  const getEstimatedRate = (purpose) => {
    switch (purpose) {
      case 'Residential Purchase': return 0.0485; // 4.85%
      case 'Residential Refinance': return 0.0525; // 5.25%
      case 'Commercial Mortgage': return 0.0645; // 6.45%
      case 'Business Financing': return 0.0825; // 8.25%
      case 'Business Acquisition': return 0.0850; // 8.50%
      case 'Construction Financing': return 0.0750; // 7.50%
      default: return 0.0515; // default 5.15%
    }
  };

  const calculateAmortizedPayment = () => {
    const loanAmount = parseFloat(amountSlider.value);
    const propertyVal = parseFloat(valueSlider.value);
    const purpose = purposeSelect.value;
    
    // Constraint: Loan amount cannot exceed 95% of property value (max LTV)
    const maxLTV = 0.95;
    if (loanAmount > propertyVal * maxLTV) {
      valueSlider.value = Math.round(loanAmount / maxLTV);
      propertyDisplay.textContent = formatCurrency(valueSlider.value);
    }

    loanDisplay.textContent = formatCurrency(loanAmount);
    propertyDisplay.textContent = formatCurrency(valueSlider.value);

    // Amortization calculation parameters:
    // Standard 25 Year Amortization (300 payments)
    const amortizationMonths = 300;
    const annualRate = getEstimatedRate(purpose);
    const monthlyRate = annualRate / 12;

    // Monthly PMT formula
    let monthlyPayment = 0;
    if (monthlyRate === 0) {
      monthlyPayment = loanAmount / amortizationMonths;
    } else {
      monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, amortizationMonths)) / (Math.pow(1 + monthlyRate, amortizationMonths) - 1);
    }

    paymentEstimate.textContent = formatCurrency(monthlyPayment) + ' / mo';
  };

  // Event Listeners for Calculator
  if (amountSlider && valueSlider) {
    amountSlider.addEventListener('input', calculateAmortizedPayment);
    valueSlider.addEventListener('input', calculateAmortizedPayment);
    purposeSelect.addEventListener('change', calculateAmortizedPayment);
    // Initial Run
    calculateAmortizedPayment();
  }

  // ==========================================
  // 3. Form Validation & Secure Submission
  // ==========================================
  const heroForm = document.getElementById('hero-lead-form');
  const heroSuccess = document.getElementById('hero-form-success');
  const consultForm = document.getElementById('contact-consult-form');
  const consultSuccess = document.getElementById('contact-form-success');

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePhone = (phone) => {
    // Basic standard phone check: allows optional dashes/spaces/parentheses and expects ~10 digits
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10;
  };

  const handleFormSubmission = (form, successOverlay, nameInputId, phoneInputId, emailInputId, successNameId, successRefId, successPhoneId = null) => {
    let isValid = true;
    const formFields = form.querySelectorAll('.form-input');
    
    // Clear previous errors
    formFields.forEach(field => {
      field.style.borderColor = 'rgba(255, 255, 255, 0.1)';
      const errorDiv = form.querySelector(`#error-${field.id}`);
      if (errorDiv) errorDiv.style.display = 'none';
    });

    const nameInput = document.getElementById(nameInputId);
    const phoneInput = document.getElementById(phoneInputId);
    const emailInput = document.getElementById(emailInputId);
    
    // Validate Name
    if (!nameInput.value.trim()) {
      isValid = false;
      nameInput.style.borderColor = '#FF4D4D';
      const err = form.querySelector(`#error-${nameInputId}`);
      if (err) err.style.display = 'block';
    }

    // Validate Phone
    if (!validatePhone(phoneInput.value)) {
      isValid = false;
      phoneInput.style.borderColor = '#FF4D4D';
      const err = form.querySelector(`#error-${phoneInputId}`);
      if (err) err.style.display = 'block';
    }

    // Validate Email
    if (!validateEmail(emailInput.value)) {
      isValid = false;
      emailInput.style.borderColor = '#FF4D4D';
      const err = form.querySelector(`#error-${emailInputId}`);
      if (err) err.style.display = 'block';
    }

    // Select validation (if present)
    const selectFields = form.querySelectorAll('select');
    selectFields.forEach(select => {
      if (!select.value) {
        isValid = false;
        select.style.borderColor = '#FF4D4D';
        const err = form.querySelector(`#error-${select.id}`);
        if (err) err.style.display = 'block';
      }
    });

    // Message validation (if present)
    const messageField = form.querySelector('textarea');
    if (messageField && !messageField.value.trim()) {
      isValid = false;
      messageField.style.borderColor = '#FF4D4D';
      const err = form.querySelector(`#error-${messageField.id}`);
      if (err) err.style.display = 'block';
    }

    if (isValid) {
      // Simulate encryption and upload delay
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Encrypting & Sending...';
      submitBtn.disabled = true;

      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        // Show success screen
        successOverlay.classList.add('active');
        
        // Dynamic name values
        if (successNameId) {
          document.getElementById(successNameId).textContent = nameInput.value.trim().split(' ')[0];
        }
        if (successPhoneId) {
          document.getElementById(successPhoneId).textContent = phoneInput.value.trim();
        }
        
        // Generate random premium-looking reference code
        const refNum = 'AC-' + Math.floor(100000 + Math.random() * 900000);
        document.getElementById(successRefId).textContent = refNum;
        
        form.reset();
      }, 1200);
    }
  };

  // Listeners for lead form
  if (heroForm) {
    heroForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleFormSubmission(
        heroForm, 
        heroSuccess, 
        'hero-name', 
        'hero-phone', 
        'hero-email', 
        'success-client-name', 
        'success-ref-num'
      );
    });
  }

  // Listeners for consultation form
  if (consultForm) {
    consultForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleFormSubmission(
        consultForm, 
        consultSuccess, 
        'contact-name', 
        'contact-phone', 
        'contact-email', 
        null, 
        'success-contact-ref',
        'success-contact-phone'
      );
    });
  }

  // Reset overlays functions exposed globally so inline buttons can click
  window.resetHeroForm = () => {
    heroSuccess.classList.remove('active');
    calculateAmortizedPayment();
  };

  window.resetContactForm = () => {
    consultSuccess.classList.remove('active');
  };


  // ==========================================
  // 4. Program Selector Mapping to Form
  // ==========================================
  const programCards = document.querySelectorAll('.program-card');
  programCards.forEach(card => {
    card.addEventListener('click', () => {
      const programName = card.getAttribute('data-program');
      
      // Map program layout name to dropdown option values
      let mappedOption = '';
      if (programName === 'First Time Home Buyers') mappedOption = 'Residential Purchase';
      else if (programName === 'Mortgage Refinancing') mappedOption = 'Residential Refinance';
      else if (programName === 'Home Equity Loans') mappedOption = 'Residential Refinance';
      else if (programName === 'Second Mortgages') mappedOption = 'Residential Refinance';
      else if (programName === 'Private Mortgages') mappedOption = 'Residential Refinance';
      else if (programName === 'Self Employed Mortgages') mappedOption = 'Residential Purchase';
      else if (programName === 'Investment Properties') mappedOption = 'Commercial Mortgage';
      else if (programName === 'Commercial Real Estate') mappedOption = 'Commercial Mortgage';
      else if (programName === 'Construction Financing') mappedOption = 'Construction Financing';
      else if (programName === 'Business Expansion Loans') mappedOption = 'Business Financing';

      if (mappedOption && purposeSelect) {
        purposeSelect.value = mappedOption;
        calculateAmortizedPayment();
        
        // Scroll to form smoothly
        const heroSection = document.getElementById('hero');
        window.scrollTo({
          top: heroSection.offsetTop - 40,
          behavior: 'smooth'
        });

        // Flash lead card border gold to draw attention
        const leadCard = document.querySelector('.lead-card');
        leadCard.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
        leadCard.style.borderColor = 'rgba(212, 175, 55, 0.8)';
        leadCard.style.boxShadow = '0 0 30px rgba(212, 175, 55, 0.6)';
        
        setTimeout(() => {
          leadCard.style.borderColor = 'rgba(212, 175, 55, 0.2)';
          leadCard.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.6)';
        }, 1200);
      }
    });
  });


  // ==========================================
  // 5. Timeline Progress & Intersections
  // ==========================================
  const steps = document.querySelectorAll('.process-step');
  const progressLine = document.getElementById('timeline-progress');

  function updateTimelineProgress() {
    if (!steps.length || !progressLine) return;

    let activeStepsCount = 0;
    
    steps.forEach((step) => {
      const rect = step.getBoundingClientRect();
      const triggerPoint = window.innerHeight * 0.75;
      
      if (rect.top < triggerPoint) {
        step.classList.add('active');
        activeStepsCount++;
      } else {
        // Step 1 stays active as default
        if (step.getAttribute('data-step') !== '1') {
          step.classList.remove('active');
        } else {
          activeStepsCount = Math.max(activeStepsCount, 1);
        }
      }
    });

    // Compute progress line percentage
    // 4 steps total: 1 active -> 0%, 2 active -> 33%, 3 active -> 66%, 4 active -> 100%
    const totalSteps = steps.length;
    const progressPercent = ((activeStepsCount - 1) / (totalSteps - 1)) * 100;
    
    // Set progression metrics depending on desktop (width) or mobile (height)
    if (window.innerWidth > 768) {
      progressLine.style.width = `${progressPercent}%`;
      progressLine.style.height = '2px';
    } else {
      progressLine.style.height = `${progressPercent}%`;
      progressLine.style.width = '2px';
    }
  }


  // ==========================================
  // 6. Testimonial Carousel Control
  // ==========================================
  const track = document.getElementById('testimonial-track');
  const slides = Array.from(track ? track.children : []);
  const nextBtn = document.getElementById('next-slide');
  const prevBtn = document.getElementById('prev-slide');
  const indicatorsContainer = document.getElementById('carousel-indicators');

  if (track && slides.length > 0) {
    let currentIndex = 0;
    let autoPlayTimer = null;

    // Create Dot Indicators
    slides.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.classList.add('carousel-dot');
      if (index === 0) dot.classList.add('active');
      dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
      indicatorsContainer.appendChild(dot);
      
      dot.addEventListener('click', () => {
        goToSlide(index);
        resetAutoPlay();
      });
    });

    const dots = Array.from(indicatorsContainer.children);

    const updateControls = () => {
      dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
      });
    };

    const goToSlide = (index) => {
      currentIndex = index;
      if (currentIndex < 0) currentIndex = slides.length - 1;
      if (currentIndex >= slides.length) currentIndex = 0;
      
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      updateControls();
    };

    const nextSlide = () => {
      goToSlide(currentIndex + 1);
    };

    const prevSlide = () => {
      goToSlide(currentIndex - 1);
    };

    // Button controls
    nextBtn.addEventListener('click', () => {
      nextSlide();
      resetAutoPlay();
    });

    prevBtn.addEventListener('click', () => {
      prevSlide();
      resetAutoPlay();
    });

    // Auto Play Logic
    const startAutoPlay = () => {
      autoPlayTimer = setInterval(nextSlide, 5000);
    };

    const resetAutoPlay = () => {
      clearInterval(autoPlayTimer);
      startAutoPlay();
    };

    // Pause Auto Play when mouse enters carousel area
    const carouselWrapper = document.querySelector('.carousel-container');
    carouselWrapper.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
    carouselWrapper.addEventListener('mouseleave', startAutoPlay);

    // Initial Start
    startAutoPlay();
  }


  // ==========================================
  // 7. FAQ Accordion Logic
  // ==========================================
  const faqTriggers = document.querySelectorAll('.faq-trigger');

  faqTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.parentElement;
      const panel = trigger.nextElementSibling;
      const isActive = item.classList.contains('active');

      // Close other open FAQ items
      document.querySelectorAll('.faq-item').forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          otherItem.querySelector('.faq-panel').style.maxHeight = null;
          otherItem.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        panel.style.maxHeight = null;
        trigger.setAttribute('aria-expanded', 'false');
      } else {
        item.classList.add('active');
        panel.style.maxHeight = panel.scrollHeight + 'px';
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });


  // ==========================================
  // 8. Scroll Animation Entrance Observer
  // ==========================================
  const animateElements = document.querySelectorAll('.reveal-on-scroll');

  const animationObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Stop observing once animated
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  animateElements.forEach(element => {
    animationObserver.observe(element);
  });

});
