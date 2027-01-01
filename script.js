document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const scrollProgress = document.getElementById('scroll-progress');
  const mouseGlow = document.getElementById('mouse-glow');
  const navToggle = document.getElementById('nav-toggle');
  const navMenuWrapper = document.getElementById('nav-menu-wrapper');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const typedEl = document.getElementById('typed-text');

  const GOOGLE_SCRIPT_URL =
    'https://script.google.com/macros/s/AKfycby56d4SMl8Y8ahON4a3eu4qPVBflh7BdvrQQXj6ZmBbQzdUIgQwiT9UlcX0sFuA-zDL/exec';

  /* ==========================================
     1. 3D WebGL Tetragon & Particle Background (Three.js)
     ========================================== */
  function init3DBackground() {
    const canvas = document.getElementById('bg-3d-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 16;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // Diligent Tetragon / Icosahedron Wireframe Core
      const geoOuter = new THREE.IcosahedronGeometry(5.2, 1);
      const matOuter = new THREE.MeshBasicMaterial({
        color: 0x8b5cf6,
        wireframe: true,
        transparent: true,
        opacity: 0.14
      });
      const tetragonOuter = new THREE.Mesh(geoOuter, matOuter);
      tetragonOuter.position.set(4.5, 0.5, -2);
      scene.add(tetragonOuter);

      const geoInner = new THREE.TetrahedronGeometry(3.1, 0);
      const matInner = new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        wireframe: true,
        transparent: true,
        opacity: 0.22
      });
      const tetragonInner = new THREE.Mesh(geoInner, matInner);
      tetragonInner.position.set(4.5, 0.5, -2);
      scene.add(tetragonInner);

      // Depth Particle Field
      const particleCount = 260;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 42;
        positions[i + 1] = (Math.random() - 0.5) * 32;
        positions[i + 2] = (Math.random() - 0.5) * 24 - 4;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0xa78bfa,
        size: 0.085,
        transparent: true,
        opacity: 0.55
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      let mouseX = 0;
      let mouseY = 0;
      window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      });

      function animate() {
        requestAnimationFrame(animate);
        const scrollRatio = window.scrollY * 0.0008;

        tetragonOuter.rotation.x += 0.0018;
        tetragonOuter.rotation.y += 0.0024;
        tetragonInner.rotation.x -= 0.003;
        tetragonInner.rotation.y -= 0.002;

        tetragonOuter.position.y = 0.5 - scrollRatio * 4 + mouseY * -0.6;
        tetragonOuter.position.x = 4.5 + mouseX * 0.6;
        tetragonInner.position.copy(tetragonOuter.position);

        particles.rotation.y = mouseX * 0.08 + scrollRatio * 0.3;
        particles.rotation.x = mouseY * 0.05;

        renderer.render(scene, camera);
      }
      animate();

      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });
    } catch (err) {
      console.warn('3D background skipped:', err);
    }
  }
  init3DBackground();

  /* ==========================================
     2. Lanyard Portfolio 3D Swinging Physics & Flip
     ========================================== */
  function initLanyardPhysics() {
    const assembly = document.getElementById('lanyard-assembly');
    const card = document.getElementById('lanyard-card');
    const cardInner = document.getElementById('lanyard-card-inner');
    const holo = document.getElementById('lanyard-holo');
    const flipFrontBtn = document.getElementById('badge-flip-front');
    const flipBackBtn = document.getElementById('badge-flip-back');
    if (!assembly || !card) return;

    let rotX = 0, rotY = 0, rotZ = 0;
    let velX = 0, velY = 0, velZ = 0;
    let targetX = 0, targetY = 0, targetZ = 0;
    let isDragging = false;
    let startX = 0, startY = 0;
    let time = 0;

    if (flipFrontBtn && cardInner) {
      flipFrontBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cardInner.classList.add('is-flipped');
      });
    }
    if (flipBackBtn && cardInner) {
      flipBackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cardInner.classList.remove('is-flipped');
      });
    }

    assembly.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.badge-flip-btn')) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      assembly.setPointerCapture(e.pointerId);
    });

    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        targetZ = Math.max(-24, Math.min(24, dx * 0.18));
        targetY = Math.max(-28, Math.min(28, dx * 0.22));
        targetX = Math.max(-18, Math.min(18, -dy * 0.16));
        return;
      }

      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const distX = (e.clientX - cx) / (window.innerWidth * 0.45);
      const distY = (e.clientY - cy) / (window.innerHeight * 0.45);

      if (Math.abs(distX) < 1.2 && Math.abs(distY) < 1.2) {
        targetY = Math.max(-18, Math.min(18, distX * 16));
        targetX = Math.max(-14, Math.min(14, -distY * 12));
        targetZ = Math.max(-8, Math.min(8, distX * 5));
      } else {
        targetX = 0;
        targetY = 0;
        targetZ = 0;
      }
    });

    window.addEventListener('pointerup', () => {
      if (isDragging) {
        isDragging = false;
        targetX = 0;
        targetY = 0;
        targetZ = 0;
      }
    });

    function tick() {
      time += 0.025;
      const ambientZ = isDragging ? 0 : Math.sin(time) * 2.2;
      const ambientY = isDragging ? 0 : Math.cos(time * 0.7) * 3.5;

      const stiffness = 0.09;
      const damping = 0.82;

      velX = (velX + (targetX - rotX) * stiffness) * damping;
      velY = (velY + (targetY + ambientY - rotY) * stiffness) * damping;
      velZ = (velZ + (targetZ + ambientZ - rotZ) * stiffness) * damping;

      rotX += velX;
      rotY += velY;
      rotZ += velZ;

      assembly.style.transform = `rotateZ(${rotZ.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;

      if (holo) {
        holo.style.transform = `translate(${(rotY * 1.4).toFixed(1)}px, ${(rotX * 1.4).toFixed(1)}px)`;
      }

      requestAnimationFrame(tick);
    }
    tick();
  }
  initLanyardPhysics();

  /* ==========================================
     3. Global 3D Tilt & Specular Spotlight
     ========================================== */
  function attach3DInteractions() {
    document.addEventListener('mousemove', (e) => {
      if (mouseGlow) {
        mouseGlow.style.left = `${e.clientX}px`;
        mouseGlow.style.top = `${e.clientY}px`;
      }

      const card = e.target.closest('.glass-card, .tilt-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      const maxTilt = parseFloat(card.dataset.tiltMax || '5');
      const rx = ((y / rect.height) - 0.5) * -maxTilt * 2;
      const ry = ((x / rect.width) - 0.5) * maxTilt * 2;
      card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    });

    document.addEventListener('mouseout', (e) => {
      const card = e.target.closest('.glass-card, .tilt-card');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = '';
      }
    });
  }
  attach3DInteractions();

  /* ==========================================
     4. Scroll Progress, Header & 3D Reveal Observer
     ========================================== */
  window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollProgress && height > 0) {
      scrollProgress.style.width = `${(winScroll / height) * 100}%`;
    }
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 40);
    }
  });

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-25% 0px -50% 0px' }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
  );

  function observeScroll3D(root = document) {
    root.querySelectorAll('.scroll-3d:not(.visible)').forEach((el) => revealObserver.observe(el));
  }
  observeScroll3D();

  /* ==========================================
     5. Mobile Menu & Role Typist
     ========================================== */
  if (navToggle && navMenuWrapper) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navMenuWrapper.classList.toggle('active');
    });
    navLinks.forEach((link) =>
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenuWrapper.classList.remove('active');
      })
    );
  }

  const ROLES = [
    'Full Stack Developer',
    'AI & Computer Vision Engineer',
    'Data Analytics Specialist',
    'Python & FastAPI Developer',
    'BI Dashboard Designer'
  ];
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function typeEffect() {
    if (!typedEl) return;
    const currentRole = ROLES[roleIndex];
    charIndex += isDeleting ? -1 : 1;
    typedEl.textContent = currentRole.substring(0, charIndex);

    let delay = isDeleting ? 28 : 60;
    if (!isDeleting && charIndex === currentRole.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % ROLES.length;
      delay = 280;
    }
    setTimeout(typeEffect, delay);
  }
  if (typedEl) typeEffect();

  /* ==========================================
     6. Portfolio Data (Existing + Full CV Merged)
     ========================================== */
  const EXPERIENCES_DATA = [
    {
      id: 'inamigos',
      organization: 'InAmigos Foundation',
      role: 'AI Web Development Intern',
      duration: 'Jun 2026',
      highlight: 'Top 15 of 170 participants in weekly evaluations',
      description:
        'Contributed to AI-assisted web development projects, building responsive interface components, Figma UI designs, and supporting digital platform features.',
      responsibilities: [
        'Built website components using HTML & CSS and crafted UI designs in Figma.',
        'Developed and maintained responsive web interfaces using HTML5, CSS3, and JavaScript.',
        'Ranked Top 15 out of 170 participants in weekly evaluations; completed internship and received certificate.'
      ],
      technologies: ['HTML5', 'CSS3', 'JavaScript', 'Figma', 'AI Web Dev']
    },
    {
      id: 'thirenx',
      organization: 'ThirenX',
      role: 'Web Development Intern',
      duration: 'May – Jun 2026',
      highlight: 'Certified Internship',
      description:
        'Web development internship focusing on designing and building modern responsive web interfaces, UI/UX, and backend contributions.',
      responsibilities: [
        'Worked on frontend architecture, responsive design, and UI/UX workflows.',
        'Contributed to backend logic and version-controlled collaboration; received completion certificate.'
      ],
      technologies: ['HTML', 'CSS', 'JavaScript', 'Python', 'Git']
    },
    {
      id: 'nxtlogic',
      organization: 'Nxt Logic',
      role: 'Full Stack Developer Intern',
      duration: 'Jun – Jul 2026',
      highlight: 'Certified Internship',
      description:
        'Full stack developer internship working across frontend applications, backend workflows, and database integrations.',
      responsibilities: [
        'Worked on frontend, backend, and databases of full-stack web applications.',
        'Built end-to-end features using Python, HTML, CSS, and JavaScript; received completion certificate.'
      ],
      technologies: ['Python', 'HTML', 'CSS', 'JavaScript', 'Databases', 'Full Stack']
    }
  ];

  const SKILLS_DATA = [
    // Languages
    { name: 'Python', category: 'languages', icon: 'fa-brands fa-python', level: '92%', tag: 'AI, Backend & OOP' },
    { name: 'Java', category: 'languages', icon: 'fa-brands fa-java', level: '82%', tag: 'OOP & Core' },
    { name: 'C', category: 'languages', icon: 'fa-solid fa-c', level: '84%', tag: 'Core Systems' },
    { name: 'C++', category: 'languages', icon: 'fa-solid fa-code', level: '85%', tag: 'Algorithms & DSA' },
    { name: 'JavaScript', category: 'languages', icon: 'fa-brands fa-js', level: '88%', tag: 'ES6+ & DOM' },
    { name: 'Dart', category: 'languages', icon: 'fa-solid fa-mobile-screen', level: '78%', tag: 'Flutter Apps' },

    // Web & UI
    { name: 'HTML5', category: 'web', icon: 'fa-brands fa-html5', level: '94%', tag: 'Semantic Markup' },
    { name: 'CSS3', category: 'web', icon: 'fa-brands fa-css3-alt', level: '92%', tag: '3D & Responsive UI' },
    { name: 'Bootstrap', category: 'web', icon: 'fa-brands fa-bootstrap', level: '86%', tag: 'Layout Grid' },
    { name: 'Figma', category: 'web', icon: 'fa-brands fa-figma', level: '82%', tag: 'UI/UX Prototyping' },

    // AI & Computer Vision
    { name: 'OpenCV', category: 'aiml', icon: 'fa-solid fa-eye', level: '86%', tag: 'Computer Vision' },
    { name: 'YOLO', category: 'aiml', icon: 'fa-solid fa-crosshairs', level: '84%', tag: 'Object Detection' },
    { name: 'ByteTrack', category: 'aiml', icon: 'fa-solid fa-video', level: '80%', tag: 'Multi-Object Tracking' },
    { name: 'PaddleOCR', category: 'aiml', icon: 'fa-solid fa-font', level: '80%', tag: 'Text & ANPR OCR' },
    { name: 'Machine Learning', category: 'aiml', icon: 'fa-solid fa-robot', level: '80%', tag: 'Predictive Models' },
    { name: 'Artificial Intelligence', category: 'aiml', icon: 'fa-solid fa-brain', level: '82%', tag: 'AI Pipelines' },
    { name: 'Generative AI', category: 'aiml', icon: 'fa-solid fa-wand-magic-sparkles', level: '84%', tag: 'LLM Workflows' },

    // Data & Analytics
    { name: 'Power BI', category: 'data', icon: 'fa-solid fa-chart-pie', level: '90%', tag: 'Dashboards & BI' },
    { name: 'DAX', category: 'data', icon: 'fa-solid fa-calculator', level: '85%', tag: 'Measures & Models' },
    { name: 'Excel', category: 'data', icon: 'fa-solid fa-file-excel', level: '88%', tag: 'Analytics & Pivot' },
    { name: 'Tableau', category: 'data', icon: 'fa-solid fa-chart-line', level: '82%', tag: 'Visualisation' },
    { name: 'Pandas', category: 'data', icon: 'fa-solid fa-table-cells', level: '86%', tag: 'Data Wrangling' },
    { name: 'NumPy', category: 'data', icon: 'fa-solid fa-square-root-variable', level: '84%', tag: 'Array Math' },
    { name: 'Matplotlib', category: 'data', icon: 'fa-solid fa-chart-area', level: '82%', tag: 'Plotting' },

    // CS Core
    { name: 'Data Structures & Algorithms', category: 'cs', icon: 'fa-solid fa-diagram-project', level: '85%', tag: 'Problem Solving' },
    { name: 'Object-Oriented Programming', category: 'cs', icon: 'fa-solid fa-cubes', level: '88%', tag: 'Design Paradigms' },

    // Tools & Platforms
    { name: 'FastAPI', category: 'tools', icon: 'fa-solid fa-bolt', level: '82%', tag: 'Python APIs' },
    { name: 'PostgreSQL', category: 'tools', icon: 'fa-solid fa-database', level: '80%', tag: 'Relational DB' },
    { name: 'Flutter', category: 'tools', icon: 'fa-solid fa-mobile-button', level: '78%', tag: 'Cross-Platform' },
    { name: 'OpenStreetMap', category: 'tools', icon: 'fa-solid fa-map-location-dot', level: '80%', tag: 'Geo Mapping' },
    { name: 'Git & GitHub', category: 'tools', icon: 'fa-brands fa-github', level: '88%', tag: 'Version Control' },
    { name: 'VS Code', category: 'tools', icon: 'fa-solid fa-code-commit', level: '92%', tag: 'Primary Editor' },
    { name: 'MATLAB', category: 'tools', icon: 'fa-solid fa-wave-square', level: '80%', tag: 'Math & Stats' },
    { name: 'Firebase', category: 'tools', icon: 'fa-solid fa-fire', level: '78%', tag: 'Backend Services' },
    { name: 'Vercel', category: 'tools', icon: 'fa-solid fa-cloud-arrow-up', level: '82%', tag: 'Deployment' },

    // AI Dev Tools
    { name: 'Cursor', category: 'aitools', icon: 'fa-solid fa-terminal', level: '90%', tag: 'AI Code Editor' },
    { name: 'Google Antigravity', category: 'aitools', icon: 'fa-solid fa-rocket', level: '92%', tag: 'Agentic IDE' },
    { name: 'Lovable', category: 'aitools', icon: 'fa-solid fa-heart', level: '86%', tag: 'AI App Builder' },
    { name: 'Bolt', category: 'aitools', icon: 'fa-solid fa-bolt-lightning', level: '85%', tag: 'Rapid Prototyping' }
  ];

  const PROJECTS_DATA = [
    {
      id: 'visiontrace',
      title: 'VisionTrace AI — Multi-Camera Video Intelligence',
      category: 'ai',
      type: 'Backend & AI',
      status: 'Active Build',
      visualClass: 'visual-vision',
      icon: 'fa-solid fa-video',
      tags: ['Python', 'OpenCV', 'YOLO', 'ByteTrack', 'PaddleOCR', 'FastAPI', 'PostgreSQL'],
      shortDesc:
        'Video analysis system for multiple CCTV cameras. Built Python + FastAPI backend connecting AI detection/tracking models to natural-language queries and video evidence delivery.',
      problemSolved:
        'Manually reviewing hours of multi-camera CCTV footage is slow and error-prone. VisionTrace AI automates multi-camera detection, tracking, and natural-language evidence retrieval.',
      features: [
        'Python + FastAPI backend connecting AI models to the frontend',
        'OpenCV, YOLO, ByteTrack & PaddleOCR for multi-camera detection and tracking',
        'Natural-language query handling and PostgreSQL video evidence delivery'
      ],
      github: 'https://github.com/sudharshan-S267',
      demo: '#'
    },
    {
      id: 'wayfinder',
      title: 'KPRIET WayFinder — Campus Navigation App',
      category: 'dev',
      type: 'Team VisionX · Seed Funded',
      status: 'Under Development',
      visualClass: 'visual-wayfinder',
      icon: 'fa-solid fa-map-location-dot',
      tags: ['Dart', 'Flutter', 'OpenStreetMap', 'HTML5', 'CSS3', 'JavaScript'],
      shortDesc:
        'Campus navigation app for students and visitors to find classrooms, labs, departments, and blocks inside KPRIET. Built the app interface and received seed funding under Campus Innovation.',
      problemSolved:
        'Finding specific departments, laboratories, and admin blocks across a large university campus is challenging for new students and visitors.',
      features: [
        'Interactive Flutter & OpenStreetMap campus navigation interface',
        'Quick location, department, and laboratory search',
        'Received seed funding under Campus Innovation (business plan submitted)'
      ],
      github: 'https://github.com/sudharshan-S267/KPRIET-WayFinder',
      demo: '#'
    },
    {
      id: 'fire-detection',
      title: 'Forest Fire Detection Using NASA FIRMS',
      category: 'ai',
      type: 'Satellite Early-Warning',
      status: 'Working Prototype',
      visualClass: 'visual-fire',
      icon: 'fa-solid fa-fire-flame-curved',
      tags: ['Python', 'NASA FIRMS API', 'Pandas', 'NumPy', 'Bootstrap', 'JavaScript'],
      shortDesc:
        'Early-warning system for forest fires using NASA satellite data (FIRMS API), with map-based visualization and an AI awareness web platform.',
      problemSolved:
        'Wildfires pose severe ecological threats. Combining NASA FIRMS satellite telemetry with map-based visualization enables rapid early-warning detection.',
      features: [
        'Real-time satellite data ingestion via NASA FIRMS API, Pandas & NumPy',
        'Working prototype with interactive map-based visualization',
        'Responsive Bootstrap web interface for AI detection awareness'
      ],
      github: 'https://github.com/sudharshan-S267/AI-Forest-Fire-Detection',
      demo: '#'
    },
    {
      id: 'traffic-anpr',
      title: 'Traffic Analysis System (Multi-Camera ANPR)',
      category: 'ai',
      type: 'Computer Vision',
      status: 'Planning Stage',
      visualClass: 'visual-traffic',
      icon: 'fa-solid fa-traffic-light',
      tags: ['Python', 'OpenCV', 'YOLO', 'PaddleOCR', 'HTML', 'CSS'],
      shortDesc:
        'Multi-camera traffic analysis system proposing automatic number plate recognition (ANPR), vehicle tracking, and real-time traffic density analysis.',
      problemSolved:
        'Urban traffic bottlenecks require automated multi-camera monitoring for vehicle flow, plate recognition, and congestion analytics.',
      features: [
        'Proposed Automatic Number Plate Recognition (ANPR) with PaddleOCR',
        'Vehicle detection and tracking via YOLO and OpenCV',
        'Traffic density analytics and web dashboard interface'
      ],
      github: 'https://github.com/sudharshan-S267',
      demo: '#'
    },
    {
      id: 'optics',
      title: 'Optical Physics Educational Suite',
      category: 'dev',
      type: 'Education UI',
      status: 'Live Demo',
      visualClass: 'visual-physics',
      icon: 'fa-solid fa-lightbulb',
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
      shortDesc:
        'An interactive educational site detailing fundamental principles of optical physics using semantic HTML, CSS layouts, Bootstrap grids, and interactive JavaScript modules.',
      problemSolved:
        'Abstract physics equations are difficult to visualize. This web suite provides visual guides and interactive optic module demonstrations.',
      features: [
        'Interactive optical module demonstrations',
        'Formula breakdowns & ray optics diagrams',
        'Responsive multi-page design for tablets and mobile'
      ],
      github: 'https://github.com/sudharshan-S267/Optical-Physics-Suite',
      demo: 'optics-suite.html'
    },
    {
      id: 'power-bi',
      title: 'Power BI Analytics Dashboards',
      category: 'data',
      type: 'Data Dashboard',
      status: 'Completed',
      visualClass: 'visual-bi',
      icon: 'fa-solid fa-chart-line',
      tags: ['Power BI', 'DAX', 'Excel', 'KPI Metrics'],
      shortDesc:
        'Interactive executive dashboards analyzing complex dataset architectures with advanced DAX measures, dynamic slicers, data-modeling schemas, and drill-through navigation.',
      problemSolved:
        'Raw dataset spreadsheets lack actionable visual clarity. These dashboards convert complex figures into executive visual KPIs and regional trends.',
      features: [
        'Advanced DAX calculated measures & columns',
        'Interactive cross-filtering and drill-through pages',
        'KPI scorecard tracking and trend projection'
      ],
      github: 'https://github.com/sudharshan-S267/PowerBI-Dashboards',
      demo: '#'
    },
    {
      id: 'banking',
      title: 'Banking Management System',
      category: 'other',
      type: 'Console App',
      status: 'Completed',
      visualClass: 'visual-bank',
      icon: 'fa-solid fa-building-columns',
      tags: ['Python', 'OOP', 'Data Validation', 'Security'],
      shortDesc:
        'A robust terminal console application developed in Python leveraging Object-Oriented Programming (OOP) to handle account configurations, transactions, and validations.',
      problemSolved:
        'Demonstrates core OOP principles including encapsulation, transactional data integrity, and authentication logic in Python.',
      features: [
        'Account creation, deposit, and secure withdrawal logic',
        'Transaction history logging and balance inquiry',
        'Robust OOP class hierarchy and input validation'
      ],
      github: 'https://github.com/sudharshan-S267/Banking-Management-System',
      demo: '#'
    }
  ];

  const CERTIFICATIONS_DATA = [
    {
      id: 'aws-cloud',
      title: 'AWS Cloud Practitioner',
      issuer: 'Amazon Web Services (AWS)',
      description: 'Foundational cloud computing concepts, AWS core services, security, architecture, and cloud economics.',
      link: ''
    },
    {
      id: 'fortinet-nse1',
      title: 'NSE 1 — Cybersecurity & Cloud Fundamentals',
      issuer: 'Fortinet',
      description: 'Essential cybersecurity principles, threat awareness, network safety, and cloud security fundamentals.',
      link: 'assets/Certificates/nse1.pdf'
    },
    {
      id: 'fortinet-nse2',
      title: 'NSE 2 — Next Generation Firewall',
      issuer: 'Fortinet',
      description: 'Next Generation Firewall (NGFW) concepts, network security architecture, and threat mitigation.',
      link: 'assets/Certificates/nse2.pdf'
    },
    {
      id: 'deloitte-analytics',
      title: 'Deloitte Data Analytics Job Simulation',
      issuer: 'Deloitte',
      description: 'Practical data analytics job simulation involving dataset exploration, forensic analysis, and business dashboard insights.',
      link: 'assets/Certificates/deloitte-data-analytics.pdf'
    },
    {
      id: 'matlab-onramp',
      title: 'MATLAB Onramp',
      issuer: 'MathWorks',
      description: 'Hands-on learning course covering data analysis, visualization, and core MATLAB programming concepts.',
      link: 'assets/Certificates/matlab-onramp.pdf'
    },
    {
      id: 'stats-onramp',
      title: 'Statistics Onramp',
      issuer: 'MathWorks',
      description: 'Foundational statistics, exploratory data analysis, and probability distributions using MATLAB.',
      link: 'assets/Certificates/statistics-onramp.pdf'
    },
    {
      id: 'hackerrank-python',
      title: 'Python Basics',
      issuer: 'HackerRank',
      description: 'Verified Python fundamentals, data types, control flow, and problem-solving certification.',
      link: ''
    },
    {
      id: 'microsoft-ai',
      title: 'Overview of AI Concepts',
      issuer: 'Microsoft',
      description: 'Core artificial intelligence concepts, machine learning workflows, and responsible AI principles.',
      link: ''
    },
    {
      id: 'outskill-genai',
      title: 'Gen AI Mastermind',
      issuer: 'Outskill',
      description: 'Generative AI workflows, prompt engineering, and applied AI tooling.',
      link: ''
    },
    {
      id: 'openai-gpt',
      title: 'Introduction to OpenAI GPT Models',
      issuer: 'OpenAI / Certification',
      description: 'Foundations of GPT language models, prompting strategies, and API applications.',
      link: ''
    }
  ];

  const ACHIEVEMENTS_DATA = [
    {
      id: 'campus-innovation',
      title: 'Campus Innovation Seed Funding',
      organization: 'KPRIET Campus Innovation',
      rank: 'Seed Funded',
      description: 'KPRIET WayFinder received seed funding under Campus Innovation; formal business plan submitted.'
    },
    {
      id: 'stride-score',
      title: 'Official STRIDE Score: 80/100',
      organization: 'KPRIET Assessment',
      rank: '80 / 100',
      description: 'Achieved an official STRIDE score of 80/100 reflecting technical, problem-solving, and professional readiness.'
    },
    {
      id: 'fast-curious',
      title: 'Fast and Curious Quiz Event',
      organization: 'Technical Competition',
      rank: 'First Prize',
      description: 'Secured 1st Place / First Prize in the Fast and Curious Quiz Event.'
    },
    {
      id: 'algoauction',
      title: 'AlgoAuction & Digital Escape Room',
      organization: 'KPRIET Hackathon Events',
      rank: '1st Place',
      description: 'Secured first place in algorithmic strategy auctions, speed problem-solving, and digital technical escape room competitions.'
    },
    {
      id: 'adobe-hackathon',
      title: 'Adobe University Hackathon',
      organization: 'National-Level Event',
      rank: 'National Participant',
      description: 'Represented and competed as a national-level participant in the Adobe University Hackathon.'
    },
    {
      id: 'hacknex',
      title: 'HACKNEX',
      organization: 'State-Level Hackathon',
      rank: 'State Participant',
      description: 'Competed as a state-level participant building rapid software prototypes under hackathon constraints.'
    },
    {
      id: 'scienceday',
      title: 'National Science Day Paper Presentation',
      organization: 'KPRIET National Science Day',
      rank: '3rd Place',
      description: 'Earned third place honors for presenting a technical paper on emerging software & AI concepts.'
    },
    {
      id: 'techtrio',
      title: 'TechTrio Event',
      organization: 'Technical Symposium',
      rank: 'Participant',
      description: 'Active participant in the multi-round TechTrio technical competition.'
    }
  ];

  const LEADERSHIP_DATA = [
    {
      title: 'Office Bearer',
      club: 'Sweet Talkerz Club',
      icon: 'fa-solid fa-microphone-lines',
      description: 'Leading club operations, communication workshops, and student engagement initiatives.'
    },
    {
      title: 'Event Organizer',
      club: 'Speakers Corner',
      icon: 'fa-solid fa-bullhorn',
      description: 'Organizing public speaking sessions, open-mic forums, and stage confidence events.'
    },
    {
      title: 'Volunteer',
      club: 'Quiz Club (Ignitrron)',
      icon: 'fa-solid fa-bolt',
      description: 'Supporting technical & general knowledge quiz events and campus competitions.'
    },
    {
      title: 'Active Contributor',
      club: 'Drama Club',
      icon: 'fa-solid fa-masks-theater',
      description: 'Contributing to stage productions, storytelling, and creative team performances.'
    }
  ];

  /* ==========================================
     7. Render Functions
     ========================================== */
  function renderExperiences() {
    const container = document.getElementById('experience-timeline');
    if (!container) return;

    container.innerHTML = EXPERIENCES_DATA.map(
      (exp) => `
      <div class="glass-card experience-card scroll-3d tilt-card" data-tilt-max="4">
        <div class="exp-header">
          <div>
            <h3 class="exp-org"><i class="fa-solid fa-briefcase"></i> ${exp.organization}</h3>
            <div class="exp-role">${exp.role}</div>
          </div>
          <div class="exp-badges">
            ${exp.highlight ? `<span class="exp-highlight-badge"><i class="fa-solid fa-star"></i> ${exp.highlight}</span>` : ''}
            <span class="exp-duration"><i class="fa-regular fa-calendar"></i> ${exp.duration}</span>
          </div>
        </div>
        <p class="exp-desc">${exp.description}</p>
        <ul class="exp-responsibilities">
          ${exp.responsibilities.map((r) => `<li>${r}</li>`).join('')}
        </ul>
        <div class="exp-tech-tags">
          ${exp.technologies.map((t) => `<span class="exp-tech-tag">${t}</span>`).join('')}
        </div>
      </div>
    `
    ).join('');
  }

  function renderSkills() {
    const grid = document.getElementById('skills-grid');
    if (!grid) return;

    grid.innerHTML = SKILLS_DATA.map(
      (skill) => `
      <div class="glass-card skill-card scroll-3d tilt-card" data-category="${skill.category}" data-tilt-max="6">
        <div class="skill-card-top">
          <div class="skill-card-icon"><i class="${skill.icon}"></i></div>
          <div class="skill-card-info">
            <h3>${skill.name}</h3>
            <span class="skill-tag">${skill.tag}</span>
          </div>
        </div>
        <div class="skill-progress-bar">
          <div class="skill-progress-fill" style="width: ${skill.level};"></div>
        </div>
      </div>
    `
    ).join('');

    const skillTabButtons = document.querySelectorAll('.skills-tabs .tab-btn');
    const skillCards = document.querySelectorAll('.skill-card');

    skillTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        skillTabButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        skillCards.forEach((card) => {
          card.style.display = filter === 'all' || card.getAttribute('data-category') === filter ? 'flex' : 'none';
        });
      });
    });
  }

  function renderProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    grid.innerHTML = PROJECTS_DATA.map((proj) => {
      const hasDemo = proj.demo && proj.demo !== '#';
      return `
        <article class="glass-card project-card scroll-3d tilt-card" data-category="${proj.category}" data-tilt-max="5">
          <div class="project-visual ${proj.visualClass}">
            <span class="project-type-tag">${proj.type}</span>
            ${proj.status ? `<span class="project-status-pill">${proj.status}</span>` : ''}
            <div class="project-illustration-decor"><i class="${proj.icon}"></i></div>
          </div>
          <div class="project-info">
            <div class="project-tags">${proj.tags.map((t) => `<span>${t}</span>`).join('')}</div>
            <h3 class="project-title">${proj.title}</h3>
            <p class="project-desc">${proj.shortDesc}</p>
            <div class="project-actions">
              <button class="btn-details-trigger" data-project-id="${proj.id}">
                <i class="fa-solid fa-circle-info"></i> View Details
              </button>
              ${hasDemo ? `<a href="${proj.demo}" target="_blank" rel="noopener noreferrer" class="btn-icon-link"><i class="fa-solid fa-arrow-up-right-from-square"></i> Demo</a>` : ''}
            </div>
          </div>
        </article>
      `;
    }).join('');

    const filterBtns = document.querySelectorAll('.projects-filter .filter-btn');
    const cards = document.querySelectorAll('#projects-grid .project-card');
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        cards.forEach((c) => {
          c.style.display = filter === 'all' || c.getAttribute('data-category') === filter ? '' : 'none';
        });
      });
    });

    document.querySelectorAll('#projects-grid .btn-details-trigger').forEach((btn) => {
      btn.addEventListener('click', () => openProjectModal(btn.getAttribute('data-project-id')));
    });
  }

  function renderCertifications() {
    const grid = document.getElementById('certifications-grid');
    if (!grid) return;

    grid.innerHTML = CERTIFICATIONS_DATA.map((cert) => {
      const hasPdf = cert.link && cert.link.trim() !== '';
      const btnHTML = hasPdf
        ? `<a href="${cert.link}" target="_blank" rel="noopener noreferrer" class="cert-btn"><i class="fa-solid fa-file-pdf"></i> View Certificate PDF</a>`
        : `<span class="cert-btn cert-btn-verified"><i class="fa-solid fa-circle-check"></i> Verified Credential</span>`;

      return `
        <div class="glass-card cert-card scroll-3d tilt-card" data-tilt-max="5">
          <div>
            <div class="cert-icon"><i class="fa-solid fa-award"></i></div>
            <h3 class="cert-title">${cert.title}</h3>
            <div class="cert-issuer"><i class="fa-solid fa-building"></i> ${cert.issuer}</div>
            <p class="cert-desc">${cert.description}</p>
          </div>
          ${btnHTML}
        </div>
      `;
    }).join('');
  }

  function renderAchievements() {
    const grid = document.getElementById('achievements-grid');
    if (!grid) return;

    grid.innerHTML = ACHIEVEMENTS_DATA.map(
      (ach) => `
      <div class="glass-card achievement-card scroll-3d tilt-card" data-tilt-max="5">
        <div>
          <div class="achievement-badge"><i class="fa-solid fa-trophy"></i> ${ach.rank}</div>
          <h3 class="achievement-title">${ach.title}</h3>
          <div class="achievement-org"><i class="fa-solid fa-building-columns"></i> ${ach.organization}</div>
          <p class="achievement-desc">${ach.description}</p>
        </div>
      </div>
    `
    ).join('');
  }

  function renderLeadership() {
    const grid = document.getElementById('leadership-grid');
    if (!grid) return;

    grid.innerHTML = LEADERSHIP_DATA.map(
      (item) => `
      <div class="glass-card leadership-card scroll-3d tilt-card" data-tilt-max="6">
        <div>
          <div class="leadership-icon"><i class="${item.icon}"></i></div>
          <h3 class="leadership-title">${item.title}</h3>
          <div class="leadership-club">${item.club}</div>
          <p class="leadership-desc">${item.description}</p>
        </div>
      </div>
    `
    ).join('');
  }

  /* ==========================================
     8. Project Modal
     ========================================== */
  const projectModal = document.getElementById('project-modal');
  const projectModalBody = document.getElementById('project-modal-body');
  const projectModalClose = document.getElementById('project-modal-close');

  function openProjectModal(id) {
    const proj = PROJECTS_DATA.find((p) => p.id === id);
    if (!proj || !projectModalBody || !projectModal) return;
    const isDemoAvailable = proj.demo && proj.demo !== '#';

    projectModalBody.innerHTML = `
      <h2 style="font-size:1.55rem; color:var(--text-primary); margin-bottom:0.4rem;">${proj.title}</h2>
      <div style="font-size:0.9rem; color:var(--accent-cyan-light); margin-bottom:1rem;">${proj.type} · ${proj.status}</div>
      <div class="modal-tech-tags">${proj.tags.map((t) => `<span class="modal-tech-badge">${t}</span>`).join('')}</div>
      <div style="margin-top:1.25rem;">
        <h4 style="color:var(--accent-violet-light); margin-bottom:0.35rem;">Overview</h4>
        <p style="color:var(--text-secondary); font-size:0.94rem;">${proj.shortDesc}</p>
      </div>
      <div style="margin-top:1.15rem;">
        <h4 style="color:var(--accent-violet-light); margin-bottom:0.35rem;">Problem Solved</h4>
        <p style="color:var(--text-secondary); font-size:0.94rem;">${proj.problemSolved}</p>
      </div>
      <div style="margin-top:1.15rem;">
        <h4 style="color:var(--accent-violet-light); margin-bottom:0.35rem;">Key Highlights</h4>
        <ul style="list-style:none; padding-left:0;">
          ${proj.features.map((f) => `<li style="padding-left:1.2rem; position:relative; margin-bottom:0.35rem; color:var(--text-secondary); font-size:0.9rem;"><span style="position:absolute; left:0; color:var(--accent-cyan-light);">✓</span>${f}</li>`).join('')}
        </ul>
      </div>
      <div style="display:flex; gap:0.85rem; margin-top:1.75rem; flex-wrap:wrap;">
        <a href="${proj.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding:0.6rem 1.25rem; font-size:0.88rem;">
          <i class="fa-brands fa-github"></i> View GitHub
        </a>
        ${isDemoAvailable ? `<a href="${proj.demo}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding:0.6rem 1.25rem; font-size:0.88rem;"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live Demo</a>` : ''}
      </div>
    `;
    projectModal.classList.add('active');
    projectModal.setAttribute('aria-hidden', 'false');
  }

  if (projectModalClose && projectModal) {
    projectModalClose.addEventListener('click', () => {
      projectModal.classList.remove('active');
      projectModal.setAttribute('aria-hidden', 'true');
    });
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) {
        projectModal.classList.remove('active');
        projectModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  /* ==========================================
     9. Interactive Developer Terminal CLI
     ========================================== */
  const terminalInput = document.getElementById('terminal-input');
  const terminalBody = document.getElementById('terminal-body');

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function executeTerminalCommand(cmd) {
    if (!terminalBody || !cmd) return;

    const cmdLine = document.createElement('div');
    cmdLine.className = 'term-line';
    cmdLine.innerHTML = `<span class="term-prompt-user">sudharshan@portfolio:~$</span> <span>${escapeHtml(cmd)}</span>`;
    terminalBody.appendChild(cmdLine);

    const responses = {
      help: `<div class="term-output">
        <p><strong>Available Commands:</strong></p>
        <p><span class="cmd-highlight">about</span> — Summary, CGPA (9.43/10) &amp; STRIDE (80/100)</p>
        <p><span class="cmd-highlight">experience</span> — Internships (InAmigos, ThirenX, Nxt Logic)</p>
        <p><span class="cmd-highlight">skills</span> — Languages, CV/AI, Data &amp; AI Dev Tools</p>
        <p><span class="cmd-highlight">projects</span> — VisionTrace AI, WayFinder, FIRMS, ANPR &amp; more</p>
        <p><span class="cmd-highlight">certifications</span> — AWS, Fortinet, Deloitte, MathWorks, Microsoft</p>
        <p><span class="cmd-highlight">achievements</span> — Seed Funding, Hackathons &amp; Prizes</p>
        <p><span class="cmd-highlight">leadership</span> — Campus Clubs &amp; Organizer Roles</p>
        <p><span class="cmd-highlight">contact</span> — Email, Phone, LinkedIn &amp; GitHub</p>
        <p><span class="cmd-highlight">clear</span> — Clear terminal</p>
      </div>`,
      about: `<div class="term-output"><p>Sudharshan S — B.E. CSE (2nd Year, Class of 2029) at KPRIET, Tiruppur. CGPA: 9.43/10 | Official STRIDE Score: 80/100. Focused on Full-Stack, Computer Vision &amp; Data Analytics.</p></div>`,
      experience: `<div class="term-output"><p>1. InAmigos Foundation — AI Web Development Intern (Jun 2026 · Top 15/170)</p><p>2. ThirenX — Web Development Intern (May–Jun 2026)</p><p>3. Nxt Logic — Full Stack Developer Intern (Jun–Jul 2026)</p></div>`,
      skills: `<div class="term-output"><p>Languages: Python, Java, C, C++, JavaScript, Dart</p><p>AI &amp; Vision: OpenCV, YOLO, ByteTrack, PaddleOCR, ML, GenAI</p><p>Data: Power BI, DAX, Excel, Tableau, Pandas, NumPy, Matplotlib</p><p>AI Tools: Cursor, Google Antigravity, Lovable, Bolt</p></div>`,
      projects: `<div class="term-output"><p>• VisionTrace AI (Multi-Camera Video Intelligence)</p><p>• KPRIET WayFinder (Flutter + OpenStreetMap · Seed Funded)</p><p>• Forest Fire Detection Using NASA FIRMS</p><p>• Traffic Analysis System (Multi-Camera ANPR)</p><p>• Optical Physics Educational Suite | Power BI Dashboards | Banking System</p></div>`,
      certifications: `<div class="term-output"><p>• AWS Cloud Practitioner | Fortinet NSE 1 &amp; 2 | Deloitte Data Analytics</p><p>• MathWorks MATLAB &amp; Statistics Onramp | HackerRank Python Basics</p><p>• Microsoft Overview of AI Concepts | Outskill Gen AI Mastermind | OpenAI GPT</p></div>`,
      achievements: `<div class="term-output"><p>🏆 Campus Innovation Seed Funding (KPRIET WayFinder)</p><p>🏆 Official STRIDE Score: 80/100</p><p>🏆 1st Prize Fast &amp; Curious Quiz | 1st Place AlgoAuction</p><p>🏆 Adobe University Hackathon (National) | HACKNEX (State) | 3rd Place Science Day</p></div>`,
      leadership: `<div class="term-output"><p>• Office Bearer — Sweet Talkerz Club</p><p>• Event Organizer — Speakers Corner</p><p>• Volunteer — Quiz Club (Ignitrron)</p><p>• Active Contributor — Drama Club</p></div>`,
      contact: `<div class="term-output"><p>Email: 25cs267@kpriet.ac.in | Phone: +91 82480 59005</p><p>LinkedIn: linkedin.com/in/sudharshan-s-3197b03a7 | GitHub: github.com/sudharshan-S267</p></div>`
    };

    if (cmd === 'clear') {
      terminalBody.innerHTML = `<div class="terminal-welcome"><p>Terminal cleared. Type <span class="cmd-highlight">help</span> for commands.</p></div>`;
      return;
    }

    const out = document.createElement('div');
    out.innerHTML =
      responses[cmd] ||
      `<div class="term-output term-error"><p>Command not recognized: '${escapeHtml(cmd)}'. Type <span class="cmd-highlight">help</span>.</p></div>`;
    terminalBody.appendChild(out);
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  if (terminalInput) {
    terminalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = terminalInput.value.trim().toLowerCase();
        terminalInput.value = '';
        executeTerminalCommand(cmd);
      }
    });
  }

  /* ==========================================
     10. Contact Form (Google Apps Script Preserved)
     ========================================== */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const formSubmitBtn = document.getElementById('form-submit-btn');

  function sendViaGoogleScript(name, email, message) {
    return new Promise((resolve, reject) => {
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = GOOGLE_SCRIPT_URL;
      form.target = 'hidden-form-frame';
      form.style.display = 'none';
      [
        ['name', name],
        ['email', email],
        ['message', message]
      ].forEach(([key, value]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = value;
        form.appendChild(input);
      });
      document.body.appendChild(form);
      try {
        form.submit();
        document.body.removeChild(form);
        setTimeout(resolve, 1800);
      } catch (err) {
        document.body.removeChild(form);
        reject(err);
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const messageInput = document.getElementById('message');
      const honey = contactForm.querySelector('[name="_honey"]')?.value;
      if (honey) return;

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      let valid = true;
      nameInput.parentElement.classList.toggle('is-invalid', name.length < 2);
      if (name.length < 2) valid = false;

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      emailInput.parentElement.classList.toggle('is-invalid', !emailValid);
      if (!emailValid) valid = false;

      messageInput.parentElement.classList.toggle('is-invalid', message.length < 5);
      if (message.length < 5) valid = false;

      if (!valid) return;

      formSubmitBtn.disabled = true;
      formSubmitBtn.innerHTML = '<span>Sending</span> <i class="fa-solid fa-circle-notch fa-spin"></i>';
      try {
        await sendViaGoogleScript(name, email, message);
        formStatus.className = 'form-status success';
        formStatus.innerHTML = '<i class="fa-solid fa-circle-check"></i> Thank you! Your message has been sent.';
        contactForm.reset();
      } catch (err) {
        formStatus.className = 'form-status error';
        formStatus.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Submission error. Email 25cs267@kpriet.ac.in directly.';
      }
      formSubmitBtn.disabled = false;
      formSubmitBtn.innerHTML = '<span>Send Message</span> <i class="fa-solid fa-paper-plane"></i>';
    });
  }

  /* ==========================================
     11. Initial Render & Observe 3D Elements
     ========================================== */
  renderExperiences();
  renderSkills();
  renderProjects();
  renderCertifications();
  renderAchievements();
  renderLeadership();
  observeScroll3D();
});
