// QR Generator Module - Browser Version (NEXUS Enhanced)
document.addEventListener('DOMContentLoaded', function() {
    const qrText = document.getElementById('qr-text');
    const qrColor = document.getElementById('qr-color');
    const qrBgColor = document.getElementById('qr-bg-color');
    const qrSize = document.getElementById('qr-size');
    const qrMargin = document.getElementById('qr-margin');
    const generateBtn = document.getElementById('generate-btn');
    const downloadBtn = document.getElementById('download-png');
    const qrContainer = document.getElementById('qr-container');
    const qrOutput = document.getElementById('qr-output');      // ✅ Новый элемент для QR
    const qrPlaceholder = document.getElementById('qr-placeholder'); // ✅ Плейсхолдер
    const qrLoader = document.getElementById('qr-loader');      // ✅ Аниматор
    
    let qrcodeObj = null;
    let isGenerating = false; // 🔹 Защита от повторных кликов

    // 🔹 Утилита: неон-тост вместо alert()
    function showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed; bottom: 20px; right: 20px;
            padding: 12px 20px; background: rgba(15,20,30,0.95);
            border: 2px solid ${type === 'success' ? '#00ff9d' : type === 'error' ? '#ff2a6d' : '#00f3ff'};
            border-radius: 10px; color: #e0e0ff; font-family: 'Rajdhani', sans-serif;
            font-size: 0.95rem; display: flex; align-items: center; gap: 10px;
            z-index: 10000; box-shadow: 0 0 20px rgba(0,243,255,0.4);
            animation: slideIn 0.3s ease-out; backdrop-filter: blur(10px);
        `;
        toast.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : '⚡'}</span><span>${message}</span>`;
        
        // Добавляем анимацию, если ещё нет
        if (!document.getElementById('nexus-toast-anim')) {
            const style = document.createElement('style');
            style.id = 'nexus-toast-anim';
            style.textContent = `@keyframes slideIn{from{transform:translateX(150px);opacity:0}to{transform:translateX(0);opacity:1}}@keyframes slideOut{from{transform:translateX(0);opacity:1}to{transform:translateX(150px);opacity:0}}`;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease-in forwards';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // 🔹 АНИМАЦИЯ ГЕНЕРАЦИИ — 1.3 секунды
    function showGenerationLoader() {
        return new Promise(resolve => {
            const percentEl = document.getElementById('loader-percent');
            
            // Скрываем вывод и плейсхолдер
            if (qrOutput) qrOutput.innerHTML = '';
            if (qrPlaceholder) qrPlaceholder.style.display = 'none';
            
            // Показываем лоадер
            if (qrLoader) qrLoader.classList.add('active');
            
            // Анимация счёта: 0% → 100% за 1300мс
            let progress = 0;
            const interval = setInterval(() => {
                progress += 100 / (1300 / 30);
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                }
                if (percentEl) percentEl.textContent = `${Math.round(progress)}%`;
            }, 30);
            
            // Ровно 1.3с — затем скрываем
            setTimeout(() => {
                if (qrLoader) qrLoader.classList.remove('active');
                resolve();
            }, 1300);
        });
    }

    // 🔹 ОБНОВЛЁННАЯ функция генерации
    async function generateQR() {
        if (isGenerating) {
            showToast('⏳ Уже генерирую...', 'info', 1500);
            return;
        }
        
        const text = qrText.value.trim();
        if (!text) {
            showToast('⚠️ Введите текст или ссылку!', 'warning');
            return;
        }

        isGenerating = true;
        generateBtn.disabled = true; // Блокируем кнопку на время анимации

        try {
            // ✅ ШАГ 1: Запускаем неон-анимацию (1.3с)
            await showGenerationLoader();

            // ✅ ШАГ 2: Генерируем QR (после анимации)
            if (qrOutput) qrOutput.innerHTML = ''; // Очистка
            
            qrcodeObj = new QRCode(qrOutput, {
                text: text,
                width: parseInt(qrSize.value) || 300,
                height: parseInt(qrSize.value) || 300,
                colorDark: qrColor.value,
                colorLight: qrBgColor.value,
                correctLevel: QRCode.CorrectLevel.H
            });

            // ✅ ШАГ 3: Визуальный фидбек — "вспышка" контейнера
            if (qrContainer) {
                qrContainer.style.boxShadow = '0 0 0 3px #00f3ff, 0 0 40px rgba(0,243,255,0.6)';
                setTimeout(() => { if (qrContainer) qrContainer.style.boxShadow = ''; }, 300);
            }

            // ✅ ШАГ 4: Активируем скачивание
            setTimeout(() => { downloadBtn.disabled = false; }, 100);
            
            showToast('✅ QR-код сгенерирован', 'success');

        } catch (err) {
            console.error('QR Error:', err);
            showToast('❌ Ошибка генерации', 'error', 4000);
            if (qrPlaceholder) {
                qrPlaceholder.textContent = '⚠️ ОШИБКА';
                qrPlaceholder.style.color = '#ff2a6d';
                qrPlaceholder.style.display = 'flex';
            }
        } finally {
            isGenerating = false;
            generateBtn.disabled = false;
        }
    }

    // 🔹 Обработчик кнопки генерации
    generateBtn.addEventListener('click', generateQR);
    
    // 🔹 Поддержка Ctrl+Enter в поле ввода
    if (qrText) {
        qrText.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                generateQR();
            }
        });
    }

    // 🔹 Обработчик кнопки скачивания
    downloadBtn.addEventListener('click', function() {
        // Ищем canvas внутри #qr-output
        const canvas = qrOutput?.querySelector('canvas') || qrContainer?.querySelector('canvas');
        
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'nexus-qr-' + Date.now() + '.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
            showToast('📥 Загрузка начата', 'info', 2000);
        } else {
            showToast('⚠️ Сначала сгенерируйте QR-код!', 'warning');
        }
    });

    // 🔹 Кнопка назад
    const backBtn = document.getElementById('back-to-home');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            // Пробуем через пост-сообщение родителю
            if (window.parent && window.parent !== window) {
                window.parent.postMessage({ action: 'navigate', page: 'home' }, '*');
                // Fallback: если applyPageState доступна
                if (typeof window.parent.applyPageState === 'function') {
                    window.parent.applyPageState('home');
                }
            } else {
                // Открыто напрямую
                window.location.href = '/';
            }
        });
    }

    // 🔹 Инициализация: отключаем скачивание по умолчанию
    if (downloadBtn) downloadBtn.disabled = true;
    
    // 🔹 Горячие клавиши (глобально)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') {
            e.preventDefault();
            generateQR();
        }
        if (e.key === 'Escape' && backBtn) {
            backBtn.click();
        }
    });
    
    console.log('⚡ QR Generator (NEXUS Enhanced) ready');
});