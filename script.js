// URL вашей модели (замените на путь к вашей модели)
const URL = "./ai/";

let model, webcam, labelContainer, maxPredictions;
let isInitialized = false;

// Загрузка модели и настройка веб-камеры
async function init() {
    if (isInitialized) return;
    
    const startButton = document.getElementById('start-btn');
    const statusElement = document.getElementById('status');
    const webcamPlaceholder = document.getElementById('webcam-placeholder');
    
    try {
        // Показать состояние загрузки
        startButton.classList.add('loading');
        statusElement.textContent = 'Загрузка модели...';
        
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";

        // Загрузка модели и метаданных
        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();
        
        statusElement.textContent = 'Настройка камеры...';
        
        // Настройка веб-камеры
        const flip = true;
        webcam = new tmImage.Webcam(400, 400, flip);
        await webcam.setup();
        await webcam.play();
        
        // Скрыть плейсхолдер и показать видео
        webcamPlaceholder.style.display = 'none';
        document.getElementById('webcam-container').appendChild(webcam.canvas);
        
        // Начать цикл предсказаний
        window.requestAnimationFrame(loop);
        
        // Обновить UI
        startButton.style.display = 'none';
        statusElement.textContent = 'Камера активна';
        isInitialized = true;
        
        // Очистить плейсхолдер предсказаний
        const labelContainer = document.getElementById('label-container');
        labelContainer.innerHTML = '';
        for (let i = 0; i < maxPredictions; i++) {
            const predictionElement = document.createElement('div');
            labelContainer.appendChild(predictionElement);
        }
        
    } catch (error) {
        console.error('Ошибка инициализации:', error);
        statusElement.textContent = 'Ошибка: ' + error.message;
        startButton.classList.remove('loading');
    }
}

// Цикл обновления веб-камеры и предсказаний
async function loop() {
    if (webcam) {
        webcam.update();
        await predict();
        window.requestAnimationFrame(loop);
    }
}

// Запуск предсказания на основе текущего кадра
async function predict() {
    if (model && webcam) {
        const prediction = await model.predict(webcam.canvas);
        const labelContainer = document.getElementById('label-container');
        
        for (let i = 0; i < maxPredictions; i++) {
            const probability = prediction[i].probability.toFixed(2);
            const className = prediction[i].className;
            
            // Создать индикатор прогресса
            const progressBar = document.createElement('div');
            progressBar.style.width = '100%';
            progressBar.style.height = '6px';
            progressBar.style.background = 'rgba(255,255,255,0.2)';
            progressBar.style.borderRadius = '3px';
            progressBar.style.marginTop = '5px';
            progressBar.style.overflow = 'hidden';
            
            const progressFill = document.createElement('div');
            progressFill.style.height = '100%';
            progressFill.style.width = `${probability * 100}%`;
            progressFill.style.background = `linear-gradient(90deg, rgba(255,255,255,0.7), rgba(255,255,255,0.9))`;
            progressFill.style.borderRadius = '3px';
            progressFill.style.transition = 'width 0.3s ease';
            
            progressBar.appendChild(progressFill);
            
            // Обновить элемент предсказания
            const predictionElement = labelContainer.childNodes[i];
            predictionElement.innerHTML = `
                <span>${className}</span>
                <span>${probability}</span>
            `;
            predictionElement.appendChild(progressBar);
        }
    }
}

// Добавление обработчика событий
document.addEventListener('DOMContentLoaded', function() {
    const startButton = document.getElementById('start-btn');
    startButton.addEventListener('click', init);
});