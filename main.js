/* ========================================
   main.js - Ebook Zero Açúcar
   Todas as interações e funcionalidades
   ======================================== */

// ===== AGUARDAR CARREGAMENTO DO DOM =====
document.addEventListener('DOMContentLoaded', function() {
    initCountdown();           // Timer regressivo (15 minutos)
    initFaqAccordion();        // Accordion para FAQ no mobile
    initSmoothScroll();        // Rolagem suave para âncoras
    initScrollAnimations();    // Animações ao rolar (inclui cards de imagens)
    initCopyPix();             // Copiar chave PIX (se houver)
    initExitIntent();          // Popup de saída quando usuário vai embora
    initClickTracking();       // Tracking de cliques nos botões
    initImageZoom();           // Efeito zoom nas imagens das receitas
    initVideoTracking();       // Tracking do vídeo VSL
    initPriceDisplay();        // Formatação de preços
});

// ===== 1. COUNTDOWN REGRESSIVO (15 MINUTOS) =====
function initCountdown() {
    const countdownElement = document.getElementById('countdown');
    if (!countdownElement) return;

    // Timer de 15 minutos (pode ser ajustado)
    let timeLeft = 15 * 60; // 15 minutos em segundos
    
    function updateCountdown() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        // Atualizar o HTML do timer
        countdownElement.innerHTML = `
            <span>${minutes.toString().padStart(2, '0')} <small>min</small></span>
            <span>${seconds.toString().padStart(2, '0')} <small>seg</small></span>
        `;
        
        if (timeLeft > 0) {
            timeLeft--;
            setTimeout(updateCountdown, 1000);
        } else {
            // Quando o timer acabar
            countdownElement.innerHTML = '<span>PROMOÇÃO ENCERRADA</span>';
            
            // Opcional: notificar usuário
            showNotification('⏰ Oferta relâmpago encerrada!', 'info');
        }
    }
    
    updateCountdown();
}

// ===== 2. FAQ ACCORDION (MOBILE) =====
function initFaqAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        
        if (!question || !answer) return;
        
        // Adicionar indicador visual apenas no mobile
        if (window.innerWidth <= 768) {
            question.style.cursor = 'pointer';
            question.style.position = 'relative';
            question.style.paddingRight = '30px';
            
            // Adicionar ícone de seta
            const arrow = document.createElement('span');
            arrow.innerHTML = '▼';
            arrow.style.position = 'absolute';
            arrow.style.right = '10px';
            arrow.style.top = '50%';
            arrow.style.transform = 'translateY(-50%)';
            arrow.style.transition = 'transform 0.3s';
            arrow.style.fontSize = '1.2rem';
            question.appendChild(arrow);
            
            // Esconder respostas inicialmente
            answer.style.display = 'none';
            
            // Evento de clique
            question.addEventListener('click', () => {
                const isOpen = answer.style.display === 'block';
                answer.style.display = isOpen ? 'none' : 'block';
                arrow.style.transform = isOpen 
                    ? 'translateY(-50%) rotate(0deg)' 
                    : 'translateY(-50%) rotate(180deg)';
            });
        }
    });
}

// ===== 3. ROLAGEM SUAVE PARA ÂNCORAS =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Ignorar links vazios ou apenas "#"
            if (href === '#' || href === '') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===== 4. ANIMAÇÕES AO ROLAR =====
/* ========================================
   INCLUI ANIMAÇÃO PARA:
   - Capa do Ebook
   - Cards das Receitas (Bolo, Pudim, Brigadeiro, Pão)
   - Depoimentos com fotos
   ======================================== */
function initScrollAnimations() {
    // Elementos que vão aparecer com animação ao rolar
    const elements = document.querySelectorAll(
        '.ebook-mockup, ' +           // Capa do ebook
        '.recipe-card, ' +             // Cards das receitas (todas as 4)
        '.testimonial-card, ' +        // Depoimentos
        '.benefit-card, ' +            // Cards de benefícios
        '.bonus-card, ' +              // Cards de bônus
        '.faq-item'                    // Itens do FAQ
    );
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                // Efeito especial para a capa do ebook
                if (entry.target.classList.contains('ebook-mockup')) {
                    entry.target.style.animation = 'float 3s ease-in-out infinite';
                }
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(element);
    });
}

// ===== 5. COPIAR CHAVE PIX =====
function initCopyPix() {
    const pixButton = document.querySelector('.copy-pix, .pix-info[data-copy]');
    if (!pixButton) return;
    
    // Chave PIX padrão (pode ser alterada)
    const pixKey = pixButton.getAttribute('data-pix') || 'contato@receitaszeroacucar.com';
    
    pixButton.addEventListener('click', async function() {
        try {
            await navigator.clipboard.writeText(pixKey);
            
            // Feedback visual
            const originalText = this.innerText;
            const originalBg = this.style.background;
            
            this.innerText = '✅ PIX COPIADO!';
            this.style.background = '#28a745';
            this.style.color = 'white';
            
            showNotification('📋 Chave PIX copiada com sucesso!', 'success');
            
            setTimeout(() => {
                this.innerText = originalText;
                this.style.background = originalBg;
                this.style.color = '';
            }, 2000);
        } catch (err) {
            showNotification('❌ Erro ao copiar. Chave: ' + pixKey, 'error');
        }
    });
}

// ===== 6. EXIT INTENT (POPUP DE SAÍDA) =====
function initExitIntent() {
    // Verificar se já mostrou o popup nesta sessão
    if (sessionStorage.getItem('exitPopupShown')) return;
    
    // Criar overlay do popup
    const overlay = document.createElement('div');
    overlay.className = 'exit-popup-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.85);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        backdrop-filter: blur(5px);
    `;
    
    // Conteúdo do popup
    overlay.innerHTML = `
        <div class="exit-popup" style="
            background: linear-gradient(135deg, #1d5e4c, #154e3f);
            padding: 40px 30px;
            border-radius: 40px;
            max-width: 500px;
            text-align: center;
            position: relative;
            border: 4px solid #f4b740;
            box-shadow: 0 30px 50px rgba(0,0,0,0.5);
            margin: 0 20px;
        ">
            <button class="close-popup" style="
                position: absolute;
                top: 15px;
                right: 20px;
                background: none;
                border: none;
                color: white;
                font-size: 35px;
                cursor: pointer;
                width: 40px;
                height: 40px;
                line-height: 40px;
            ">×</button>
            <h2 style="color: #f4b740; font-size: 2.2em; margin-bottom: 15px;">⏰ ESPERE!</h2>
            <p style="color: white; font-size: 1.2em; margin-bottom: 25px;">
                Não vá embora ainda! Leve <strong>30 RECEITAS + 3 BÔNUS</strong><br>
                por apenas <strong style="font-size: 1.5em; color: #f4b740;">R$9,90</strong>
            </p>
            <img src="images/capa-ebook.jpg" alt="Ebook Zero Açúcar" style="
                width: 150px;
                border-radius: 20px;
                margin-bottom: 20px;
                box-shadow: 0 10px 20px rgba(0,0,0,0.3);
                border: 2px solid #f4b740;
            ">
            <a href="https://pay.cakto.com.br/x44rh4w_791060" class="btn btn-primary" style="
                display: inline-block;
                padding: 18px 40px;
                font-size: 1.3em;
                margin: 15px 0;
                text-decoration: none;
                background: #f4b740;
                color: #1d3f32;
                font-weight: 800;
                border-radius: 60px;
                width: 100%;
            " target="_blank">📥 QUERO APROVEITAR</a>
            <p style="color: #bbdbc9; font-size: 0.9em;">⏳ Oferta por tempo limitado</p>
        </div>
    `;
    
    document.body.appendChild(overlay);
    
    // Fechar popup
    const closeBtn = overlay.querySelector('.close-popup');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            overlay.style.display = 'none';
            sessionStorage.setItem('exitPopupShown', 'true');
        });
    }
    
    // Fechar ao clicar fora
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.style.display = 'none';
            sessionStorage.setItem('exitPopupShown', 'true');
        }
    });
    
    // Detectar saída do mouse
    let showPopup = true;
    document.addEventListener('mouseleave', (e) => {
        if (e.clientY <= 0 && showPopup && !sessionStorage.getItem('exitPopupShown')) {
            showPopup = false;
            overlay.style.display = 'flex';
            
            // Tracking
            trackEvent('exit_intent', 'popup_exibido');
        }
    });
}

// ===== 7. TRACKING DE CLIQUES =====
function initClickTracking() {
    // Tracking para botões de compra
    document.querySelectorAll('a[href*="pay.cakto.com.br"], .btn-primary').forEach(button => {
        button.addEventListener('click', function(e) {
            const buttonText = this.innerText.trim();
            
            trackEvent('click_comprar', buttonText.substring(0, 50));
            
            // Se for link do checkout, permitir navegação normal
            if (this.href && this.href.includes('pay.cakto.com.br')) {
                // Já vai redirecionar normalmente
                console.log('🔗 Redirecionando para checkout:', this.href);
            }
        });
    });
    
    // Tracking para imagens clicáveis
    document.querySelectorAll('.recipe-card, .ebook-mockup').forEach(element => {
        element.addEventListener('click', function(e) {
            if (this.classList.contains('recipe-card')) {
                const recipeName = this.querySelector('h4')?.innerText || 'receita';
                trackEvent('click_receita', recipeName);
            } else if (this.classList.contains('ebook-mockup')) {
                trackEvent('click_capa', 'capa_ebook');
            }
        });
    });
}

// ===== 8. EFEITO ZOOM NAS IMAGENS =====
/* ========================================
   APLICA EFEITO ZOOM PARA:
   - Capa do Ebook
   - Imagens das Receitas
   - Fotos dos Depoimentos
   ======================================== */
function initImageZoom() {
    // Efeito hover na capa do ebook
    const ebookCover = document.querySelector('.ebook-cover');
    if (ebookCover) {
        ebookCover.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02) rotate(1deg)';
        });
        ebookCover.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0)';
        });
    }
    
    // Efeito nas imagens das receitas
    document.querySelectorAll('.recipe-image img').forEach(img => {
        img.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1)';
        });
        img.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
    
    // Efeito nas fotos dos depoimentos
    document.querySelectorAll('.testimonial-author img').forEach(img => {
        img.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1)';
            this.style.transition = 'transform 0.3s';
        });
        img.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// ===== 9. TRACKING DO VÍDEO VSL =====
function initVideoTracking() {
    const iframe = document.querySelector('.video-wrapper iframe');
    if (!iframe) return;
    
    // Tentar rastrear interações com o vídeo
    try {
        // Isso funciona apenas se o vídeo for do YouTube e tiver API habilitada
        const videoUrl = iframe.src;
        if (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')) {
            console.log('🎥 VSL carregada:', videoUrl);
            
            // Adicionar evento de clique no wrapper do vídeo
            const videoWrapper = document.querySelector('.video-wrapper');
            if (videoWrapper) {
                videoWrapper.addEventListener('click', function() {
                    trackEvent('video_click', 'play_vsl');
                });
            }
        }
    } catch (error) {
        console.log('Não foi possível rastrear o vídeo');
    }
}

// ===== 10. FORMATAÇÃO DE PREÇOS =====
function initPriceDisplay() {
    // Formatar preços para o padrão brasileiro
    const priceElements = document.querySelectorAll('.current-price, .price-final, .old-price');
    
    priceElements.forEach(element => {
        const text = element.innerText;
        // Já está formatado no HTML, mas garantimos
        if (text.includes('R$')) {
            element.style.fontWeight = '800';
        }
    });
}

// ===== 11. NOTIFICAÇÕES FLUTUANTES =====
function showNotification(message, type = 'info') {
    // Remover notificações anteriores
    const oldNotifications = document.querySelectorAll('.floating-notification');
    oldNotifications.forEach(notif => notif.remove());
    
    // Criar notificação
    const notification = document.createElement('div');
    notification.className = `floating-notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 50px;
        color: white;
        font-weight: 600;
        box-shadow: 0 10px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 350px;
        line-height: 1.4;
    `;
    
    // Cor conforme tipo
    if (type === 'success') notification.style.background = '#28a745';
    else if (type === 'error') notification.style.background = '#dc3545';
    else notification.style.background = '#17a2b8';
    
    notification.innerHTML = message;
    
    document.body.appendChild(notification);
    
    // Remover após 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ===== 12. FUNÇÃO DE TRACKING =====
function trackEvent(category, action, label = '') {
    console.log(`📊 Tracking: ${category} - ${action} ${label ? '- ' + label : ''}`);
    
    // Google Analytics (se existir)
    if (typeof gtag !== 'undefined') {
        gtag('event', action, {
            'event_category': category,
            'event_label': label,
            'value': 1
        });
    }
    
    // Facebook Pixel (se existir)
    if (typeof fbq !== 'undefined') {
        fbq('trackCustom', category + '_' + action, {
            content_name: 'ebook_zero_acucar',
            content_category: category
        });
    }
}

// ===== 13. DETECTAR DISPOSITIVO =====
function detectDevice() {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
    console.log(`📱 Dispositivo: ${isMobile ? 'Mobile' : 'Desktop'} ${isIOS ? '(iOS)' : ''}`);
    
    // Adicionar classe no body para CSS específico
    if (isMobile) {
        document.body.classList.add('mobile-device');
    }
    if (isIOS) {
        document.body.classList.add('ios-device');
    }
    
    return { isMobile, isIOS };
}

// ===== 14. LAZY LOADING DE IMAGENS =====
/* ========================================
   CARREGAMENTO OTIMIZADO PARA:
   - Capa do Ebook
   - Imagens das Receitas
   - Fotos dos Depoimentos
   ======================================== */
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                
                // Adicionar classe quando carregar
                img.addEventListener('load', () => {
                    img.classList.add('loaded');
                });
                
                imageObserver.unobserve(img);
            }
        });
    }, {
        rootMargin: '50px 0px'
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// ===== 15. ADICIONAR ANIMAÇÕES CSS =====
function addAnimations() {
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0px); }
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
        }
        
        .floating-animation {
            animation: float 3s ease-in-out infinite;
        }
        
        .pulse-animation {
            animation: pulse 2s ease-in-out infinite;
        }
        
        /* Efeito de zoom nas imagens */
        .recipe-image {
            overflow: hidden;
        }
        
        .recipe-image img {
            transition: transform 0.5s ease;
        }
        
        .recipe-image:hover img {
            transform: scale(1.1);
        }
        
        /* Efeito na capa do ebook */
        .ebook-cover {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .ebook-cover:hover {
            transform: scale(1.02) rotate(1deg);
            box-shadow: 0 30px 40px -15px #0f342b;
        }
    `;
    document.head.appendChild(style);
}

// ===== 16. VALIDAR ACESSO =====
function validateAccess() {
    // Verificar se é bot (crawler) e otimizar
    const isBot = /bot|crawler|spider|crawling/i.test(navigator.userAgent);
    if (isBot) {
        // Para SEO, carregar tudo de uma vez
        document.body.classList.add('bot-access');
    }
}

// ===== 17. INICIAR TODAS AS FUNÇÕES =====
function initAll() {
    detectDevice();
    addAnimations();
    validateAccess();
    
    // Iniciar lazy loading se houver imagens com data-src
    if (document.querySelector('img[data-src]')) {
        initLazyLoading();
    }
}

// Chamar funções adicionais
initAll();

// ===== 18. EXPOR FUNÇÕES GLOBAIS (PARA DEBUG) =====
window.EbookZeroAcucar = {
    showNotification,
    trackEvent,
    countdown: initCountdown,
    refreshCountdown: function(minutes = 15) {
        // Função para reiniciar o countdown
        console.log('⏰ Reiniciando countdown para', minutes, 'minutos');
        location.reload(); // Simples: recarrega a página
    }
};

// ===== 19. CORREÇÃO PARA DISPOSITIVOS MÓVEIS =====
window.addEventListener('resize', function() {
    // Reajustar FAQ accordion se necessário
    if (window.innerWidth > 768) {
        document.querySelectorAll('.faq-answer').forEach(answer => {
            answer.style.display = 'block';
        });
    }
});

console.log('✅ main.js carregado com sucesso!');
console.log('📸 Imagens monitoradas: Capa, Bolo, Pudim, Brigadeiro, Pão Low Carb');