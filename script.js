document.addEventListener("DOMContentLoaded", function() {

    // --- CANVAS ANIMATION LOGIC ---
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let particleA = { x: 0, y: 0, radius: 4, color: 'rgba(255, 255, 255, 0.9)' };
    let particleB = { x: 0, y: 0, radius: 4, color: 'rgba(255, 199, 0, 0.9)' }; // Accent color

    function resizeCanvas() {
        const section = document.getElementById('memories');
        canvas.width = section.clientWidth * 0.9;
        canvas.height = section.clientHeight * 0.8;
    }

    function updateParticlePositions(progress) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const maxOrbit = Math.min(centerX, centerY) * 0.6;

        // Progress from 0 to 1
        const angle = progress * Math.PI * 4; // Rotate 2 full circles
        
        // Starts far, comes close, moves far again
        const distance = Math.sin(progress * Math.PI) * maxOrbit;

        particleA.x = centerX + Math.cos(angle) * distance;
        particleA.y = centerY + Math.sin(angle) * distance;
        
        particleB.x = centerX + Math.cos(angle + Math.PI) * distance; // Opposite side
        particleB.y = centerY + Math.sin(angle + Math.PI) * distance;
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Particle A
        ctx.beginPath();
        ctx.arc(particleA.x, particleA.y, particleA.radius, 0, Math.PI * 2);
        ctx.fillStyle = particleA.color;
        ctx.shadowColor = particleA.color;
        ctx.shadowBlur = 20;
        ctx.fill();
        ctx.closePath();

        // Draw Particle B
        ctx.beginPath();
        ctx.arc(particleB.x, particleB.y, particleB.radius, 0, Math.PI * 2);
        ctx.fillStyle = particleB.color;
        ctx.shadowColor = particleB.color;
        ctx.shadowBlur = 20;
        ctx.fill();
        ctx.closePath();
    }

    function animate() {
        draw();
        animationFrameId = requestAnimationFrame(animate);
    }
    
    function handleScroll() {
        const memoriesSection = document.getElementById('memories');
        const rect = memoriesSection.getBoundingClientRect();
        const viewportHeight = window.innerHeight;

        // Calculate progress only when the section is in view
        if (rect.top < viewportHeight && rect.bottom > 0) {
            const progress = (viewportHeight - rect.top) / (viewportHeight + rect.height);
            updateParticlePositions(Math.max(0, Math.min(1, progress)));
        }
    }
    
    // --- PUZZLE & STORY LOGIC ---
    const puzzleAnswers = { '1': 'o captain, my captain' };
    const form = document.querySelector('.puzzle-form');

    form.addEventListener('submit', function(event) {
        event.preventDefault();
        const input = this.querySelector('.puzzle-input');
        const answer = input.value.trim().toLowerCase();
        this.classList.remove('shake');
        if (answer === puzzleAnswers['1']) {
            unlockStory();
            input.disabled = true;
            this.querySelector('button').disabled = true;
        } else {
            this.classList.add('shake');
            input.value = '';
        }
    });

    function unlockStory() {
        const sectionsToUnlock = ['memories', 'bridge', 'message', 'farewell'];
        sectionsToUnlock.forEach(id => {
            const section = document.getElementById(id);
            if (section) {
                section.style.display = 'flex';
                setTimeout(() => {
                    section.classList.remove('locked');
                    observeElements(section);
                }, 100);
            }
        });
        document.getElementById('memories').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // --- INTERSECTION OBSERVER LOGIC ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (entry.target.id === 'memories') {
                    // Start canvas animation
                    resizeCanvas();
                    window.addEventListener('scroll', handleScroll, { passive: true });
                    if (!animationFrameId) animate();
                }
                const delay = entry.target.getAttribute('data-delay') || '0';
                setTimeout(() => { entry.target.classList.add("visible"); }, parseInt(delay));
                // Don't unobserve memories, as we need to track its visibility
                if (entry.target.id !== 'memories') {
                    observer.unobserve(entry.target);
                }
            } else {
                 if (entry.target.id === 'memories') {
                    // Stop canvas animation
                    window.removeEventListener('scroll', handleScroll);
                    cancelAnimationFrame(animationFrameId);
                    animationFrameId = null;
                }
            }
        });
    }, { threshold: 0.1 });

    function observeElements(container) {
        container.querySelectorAll(".reveal").forEach(el => { observer.observe(el); });
        // also observe the container itself if it's a major section
        if(container.tagName === 'SECTION') observer.observe(container);
    }
    
    observeElements(document.getElementById('hero'));
    observeElements(document.getElementById('gate-1'));

    const finalButton = document.getElementById('final-button');
    if(finalButton) {
        finalButton.addEventListener('click', () => {
            document.body.style.transition = 'opacity 2s ease-in-out';
            document.body.style.opacity = '0';
            setTimeout(() => { alert("thanks, ia."); }, 2000);
        });
    }

    window.addEventListener('resize', resizeCanvas);
});
