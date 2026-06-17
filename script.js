// JS Logic - Antigravity Showcase Webpage

document.addEventListener('DOMContentLoaded', () => {
  // --- Supabase Config ---
  // Replace these with your actual Supabase Project URL and Anon API Key
  const SUPABASE_URL = 'https://ijzbpgixihsptgzftfbe.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_e3aZ4yCrKUaUxH00LUCe2Q_JxRPovZQ';
  let supabaseClient = null;

  if (typeof supabase !== 'undefined' && SUPABASE_URL !== 'YOUR_SUPABASE_URL' && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY') {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }

  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // --- Mobile Navbar Toggle ---
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const menuIcon = document.getElementById('menuIcon');

  if (mobileToggle && navMenu && menuIcon) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      
      // Toggle Menu Icon between Hamburger and Close X
      const isOpened = navMenu.classList.contains('active');
      menuIcon.setAttribute('data-lucide', isOpened ? 'x' : 'menu');
      
      // Re-create icons to apply change
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    });

    // Close mobile menu when clicking on a link
    const navLinksList = document.querySelectorAll('.nav-link');
    navLinksList.forEach(link => {
      link.addEventListener('click', () => {
        if (navMenu.classList.contains('active')) {
          navMenu.classList.remove('active');
          menuIcon.setAttribute('data-lucide', 'menu');
          if (typeof lucide !== 'undefined') {
            lucide.createIcons();
          }
        }
      });
    });
  }

  // --- IntersectionObserver for Scroll Reveal ---
  const revealElements = document.querySelectorAll('.scroll-reveal');
  const revealOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Once revealed, no need to track it anymore
        observer.unobserve(entry.target);
      }
    });
  }, revealOptions);

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });

  // --- IntersectionObserver for Active Section Link ---
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');
  
  const sectionOptions = {
    threshold: 0.5,
    rootMargin: '-10% 0px -40% 0px' // adjust focus area
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, sectionOptions);

  sections.forEach(section => {
    sectionObserver.observe(section);
  });

  // --- Contact Form Handling ---
  const contactForm = document.getElementById('contactForm');
  const successMessage = document.getElementById('successMessage');
  const submitBtn = document.getElementById('submitBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');

  if (contactForm && successMessage && submitBtn) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const message = document.getElementById('message').value;

      // Show loading state on button
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `Sending... <span class="spinner"></span>`;

      // Simple spinner animation style inject
      if (!document.getElementById('spinner-style')) {
        const style = document.createElement('style');
        style.id = 'spinner-style';
        style.innerHTML = `
          .spinner {
            display: inline-block;
            width: 14px;
            height: 14px;
            border: 2px solid rgba(255,255,255,0.3);
            border-radius: 50%;
            border-top-color: white;
            animation: spin 0.8s ease-in-out infinite;
            margin-left: 5px;
            vertical-align: middle;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `;
        document.head.appendChild(style);
      }

      // Check if Supabase client is initialized
      if (supabaseClient) {
        try {
          // Insert data into 'contacts' table in Supabase
          const { error } = await supabaseClient
            .from('contacts')
            .insert([{ name, email, message }]);

          if (error) throw error;

          // Success transition
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
          contactForm.style.display = 'none';
          successMessage.style.display = 'block';
        } catch (err) {
          console.error('Supabase submission error:', err);
          alert('Failed to send message: ' + err.message);
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      } else {
        // Fallback simulated submission for demonstration
        console.warn('Supabase not configured. Simulating submission. Update SUPABASE_URL and SUPABASE_ANON_KEY in script.js to connect to your live database.');
        
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
          contactForm.style.display = 'none';
          successMessage.style.display = 'block';
        }, 1500);
      }
    });
  }

  // Reset contact form to send another message
  if (resetFormBtn && contactForm && successMessage) {
    resetFormBtn.addEventListener('click', () => {
      contactForm.reset();
      successMessage.style.display = 'none';
      contactForm.style.display = 'flex';
    });
  }
});
