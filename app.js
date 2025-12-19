/**
 * Логика веб-интерфейса для шифра Цезаря
 */

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация шифра Цезаря
    const caesar = new CaesarCipher();
    
    // Элементы интерфейса
    const elements = {
        // Выборы
        languageSelect: document.getElementById('language-select'),
        modeSelect: document.getElementById('mode-select'),
        
        // Поля ввода
        shiftInput: document.getElementById('shift-input'),
        inputText: document.getElementById('input-text'),
        outputText: document.getElementById('output-text'),
        
        // Кнопки
        executeBtn: document.getElementById('execute-btn'),
        clearBtn: document.getElementById('clear-btn'),
        exampleBtn: document.getElementById('example-btn'),
        copyOutputBtn: document.getElementById('copy-output-btn'),
        swapBtn: document.getElementById('swap-btn'),
        shiftDecrease: document.getElementById('shift-decrease'),
        shiftIncrease: document.getElementById('shift-increase'),
        
        // Быстрые кнопки сдвига
        quickShiftButtons: document.querySelectorAll('.quick-buttons .btn'),
        
        // Валидация
        textValidation: document.getElementById('text-validation'),
        
        // Счетчики
        charCount: document.getElementById('char-count'),
        letterCount: document.getElementById('letter-count'),
        detectedLanguage: document.getElementById('detected-language'),
        resultLength: document.getElementById('result-length'),
        resultShift: document.getElementById('result-shift'),
        resultMode: document.getElementById('result-mode'),
        shiftRange: document.getElementById('shift-range'),
        
        // Визуализация
        alphabetName: document.getElementById('alphabet-name'),
        alphabetLine: document.getElementById('alphabet-line'),
        originalChar: document.getElementById('original-char'),
        shiftedChar: document.getElementById('shifted-char'),
        previewShift: document.getElementById('preview-shift'),
        
        // Брутфорс
        bruteforceList: document.getElementById('bruteforce-list'),
        bruteforceResults: document.getElementById('bruteforce-results'),
        shiftContainer: document.getElementById('shift-container'),
        
        // Статус
        status: document.getElementById('status'),
        
        // Уведомления
        notification: document.getElementById('notification')
    };
    
    // Текущее состояние
    let currentState = {
        language: 'ru',
        mode: 'encrypt',
        shift: 3,
        alphabet: null
    };
    
    // Инициализация
    function init() {
        // Установка начальных значений
        updateAlphabet();
        updateShiftRange();
        updateVisualization();
        
        // Установка обработчиков событий
        setupEventListeners();
        
        // Обновление счетчиков
        updateCounters();
        
        // Показать статус
        showStatus('Готов к работе', 'success');
        
        // Показать уведомление о загрузке
        showNotification('Шифр Цезаря инициализирован!', 'info');
    }
    
    // Настройка обработчиков событий
    function setupEventListeners() {
        // Изменение языка
        elements.languageSelect.addEventListener('change', function() {
            currentState.language = this.value;
            updateAlphabet();
            updateShiftRange();
            updateShiftInputMax();
            updateVisualization();
            autoDetectLanguage();
        });
        
        // Изменение режима
        elements.modeSelect.addEventListener('change', function() {
            currentState.mode = this.value;
            updateModeUI();
        });
        
        // Изменение сдвига
        elements.shiftInput.addEventListener('input', function() {
            currentState.shift = parseInt(this.value) || 0;
            updateVisualization();
            validateShift();
        });
        
        elements.shiftInput.addEventListener('change', function() {
            currentState.shift = parseInt(this.value) || 0;
            normalizeShift();
            updateVisualization();
        });
        
        // Кнопки изменения сдвига
        elements.shiftDecrease.addEventListener('click', function() {
            currentState.shift = Math.max(0, currentState.shift - 1);
            updateShiftInput();
            updateVisualization();
        });
        
        elements.shiftIncrease.addEventListener('click', function() {
            const maxShift = currentState.language === 'ru' ? 32 : 25;
            currentState.shift = Math.min(maxShift, currentState.shift + 1);
            updateShiftInput();
            updateVisualization();
        });
        
        // Быстрые сдвиги
        elements.quickShiftButtons.forEach(button => {
            button.addEventListener('click', function() {
                const shift = parseInt(this.getAttribute('data-shift'));
                currentState.shift = shift;
                updateShiftInput();
                updateVisualization();
                showNotification(`Установлен сдвиг ${shift}`, 'info');
            });
        });
        
        // Обновление счетчиков при вводе текста
        elements.inputText.addEventListener('input', function() {
            updateCounters();
            autoDetectLanguage();
            updateVisualization();
        });
        
        // Выполнение операции
        elements.executeBtn.addEventListener('click', executeOperation);
        
        // Очистка
        elements.clearBtn.addEventListener('click', function() {
            elements.inputText.value = '';
            elements.outputText.value = '';
            clearBruteforceResults();
            updateCounters();
            updateResultStats();
            showStatus('Поля очищены', 'info');
            showNotification('Все поля очищены', 'info');
        });
        
        // Пример
        elements.exampleBtn.addEventListener('click', function() {
            const examples = caesar.getExamples();
            const example = examples[0]; // Первый пример
            currentState.language = example.language;
            currentState.shift = example.shift;
            
            elements.languageSelect.value = example.language;
            elements.inputText.value = example.text;
            elements.shiftInput.value = example.shift;
            
            updateAlphabet();
            updateShiftRange();
            updateShiftInputMax();
            updateCounters();
            updateVisualization();
            
            showStatus('Загружен пример', 'info');
            showNotification(`Загружен пример: "${example.description}"`, 'info');
        });
        
        // Копирование результата
        elements.copyOutputBtn.addEventListener('click', function() {
            if (elements.outputText.value.trim()) {
                copyToClipboard(elements.outputText.value);
                showNotification('Результат скопирован в буфер обмена', 'success');
            } else {
                showNotification('Нет результата для копирования', 'warning');
            }
        });
        
        // Поменять местами (ввод ↔ вывод)
        elements.swapBtn.addEventListener('click', function() {
            const input = elements.inputText.value;
            const output = elements.outputText.value;
            
            if (output.trim()) {
                elements.inputText.value = output;
                elements.outputText.value = input;
                updateCounters();
                autoDetectLanguage();
                showStatus('Тексты поменяны местами', 'info');
                showNotification('Тексты успешно поменяны местами', 'info');
            } else {
                showNotification('Сначала получите результат шифрования/дешифрования', 'warning');
            }
        });
        
        // Нажатие Enter в поле ввода текста
        elements.inputText.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                executeOperation();
            }
        });
    }
    
    // Обновление алфавита
    function updateAlphabet() {
        currentState.alphabet = caesar.getAlphabet(currentState.language);
        elements.alphabetName.textContent = currentState.alphabet.name;
        renderAlphabetLine();
    }
    
    // Отрисовка строки алфавита
    function renderAlphabetLine() {
        const alphabet = currentState.alphabet.lower;
        elements.alphabetLine.innerHTML = '';
        
        for (let i = 0; i < alphabet.length; i++) {
            const letter = alphabet[i];
            const letterBox = document.createElement('div');
            letterBox.className = 'letter-box';
            letterBox.textContent = letter;
            letterBox.setAttribute('data-index', i);
            letterBox.setAttribute('data-letter', letter);
            elements.alphabetLine.appendChild(letterBox);
        }
    }
    
    // Обновление диапазона сдвига
    function updateShiftRange() {
        const maxShift = currentState.language === 'ru' ? 32 : 25;
        elements.shiftRange.textContent = `0-${maxShift}`;
    }
    
    // Обновление максимального значения в поле сдвига
    function updateShiftInputMax() {
        const maxShift = currentState.language === 'ru' ? 32 : 25;
        elements.shiftInput.max = maxShift;
    }
    
    // Обновление UI в зависимости от режима
    function updateModeUI() {
        const isBruteforce = currentState.mode === 'brute';
        
        // Показываем/скрываем поле сдвига
        elements.shiftContainer.style.display = isBruteforce ? 'none' : 'flex';
        
        // Показываем/скрываем результаты брутфорса
        elements.bruteforceResults.style.display = isBruteforce ? 'block' : 'none';
        
        // Очищаем результаты брутфорса при смене режима
        if (!isBruteforce) {
            clearBruteforceResults();
        }
    }
    
    // Нормализация сдвига
    function normalizeShift() {
        const maxShift = currentState.language === 'ru' ? 32 : 25;
        
        if (currentState.shift < 0) {
            currentState.shift = 0;
        } else if (currentState.shift > maxShift) {
            currentState.shift = maxShift;
        }
        
        updateShiftInput();
    }
    
    // Обновление поля сдвига
    function updateShiftInput() {
        elements.shiftInput.value = currentState.shift;
    }
    
    // Валидация сдвига
    function validateShift() {
        const validation = caesar.validateShift(currentState.shift, currentState.language);
        
        if (!validation.valid) {
            showNotification(validation.message, 'error');
            return false;
        }
        
        return true;
    }
    
    // Автоматическое определение языка
    function autoDetectLanguage() {
        const text = elements.inputText.value;
        if (!text.trim()) return;
        
        const detected = caesar.detectLanguage(text);
        elements.detectedLanguage.textContent = detected;
        elements.detectedLanguage.style.color = detected === 'ru' ? '#4a90e2' : '#f39c12';
    }
    
    // Обновление счетчиков
    function updateCounters() {
        const text = elements.inputText.value;
        const cleanText = text.replace(/\s/g, '');
        const letters = cleanText.replace(/[^a-zA-Zа-яА-ЯёЁ]/g, '');
        
        elements.charCount.textContent = cleanText.length;
        elements.letterCount.textContent = letters.length;
        
        // Цвет счетчиков
        if (cleanText.length === 0) {
            elements.charCount.style.color = '#7f8c8d';
            elements.letterCount.style.color = '#7f8c8d';
        } else {
            elements.charCount.style.color = '#4a90e2';
            elements.letterCount.style.color = '#4a90e2';
        }
    }
    
    // Обновление визуализации
    function updateVisualization() {
        const text = elements.inputText.value;
        const firstChar = text.charAt(0);
        
        if (firstChar) {
            const visualization = caesar.visualizeShift(
                firstChar, 
                currentState.shift, 
                currentState.language
            );
            
            if (visualization && visualization.isLetter) {
                elements.originalChar.textContent = visualization.original;
                elements.shiftedChar.textContent = visualization.shifted;
                elements.previewShift.textContent = `+${currentState.shift}`;
                
                // Подсветка букв в алфавите
                highlightAlphabetLetters(visualization.position, visualization.newPosition);
            } else {
                elements.originalChar.textContent = firstChar;
                elements.shiftedChar.textContent = firstChar;
                elements.previewShift.textContent = '+0';
                clearAlphabetHighlights();
            }
        } else {
            elements.originalChar.textContent = 'А';
            elements.shiftedChar.textContent = 'А';
            elements.previewShift.textContent = '+0';
            clearAlphabetHighlights();
        }
    }
    
    // Подсветка букв в алфавите
    function highlightAlphabetLetters(originalIndex, newIndex) {
        const letterBoxes = elements.alphabetLine.querySelectorAll('.letter-box');
        
        // Снимаем предыдущую подсветку
        letterBoxes.forEach(box => box.classList.remove('active'));
        
        // Подсвечиваем исходную букву
        if (originalIndex >= 0 && originalIndex < letterBoxes.length) {
            letterBoxes[originalIndex].classList.add('active');
        }
        
        // Подсвечиваем сдвинутую букву
        if (newIndex >= 0 && newIndex < letterBoxes.length) {
            letterBoxes[newIndex].classList.add('active');
        }
    }
    
    // Очистка подсветки алфавита
    function clearAlphabetHighlights() {
        const letterBoxes = elements.alphabetLine.querySelectorAll('.letter-box');
        letterBoxes.forEach(box => box.classList.remove('active'));
    }
    
    // Выполнение операции
    function executeOperation() {
        const text = elements.inputText.value.trim();
        const language = currentState.language;
        const mode = currentState.mode;
        const shift = currentState.shift;
        
        // Валидация текста
        const textValidation = caesar.validateText(text, language);
        if (!textValidation.valid) {
            showNotification(textValidation.message, 'error');
            return;
        }
        
        // Валидация сдвига (кроме режима брутфорс)
        if (mode !== 'brute') {
            const shiftValidation = caesar.validateShift(shift, language);
            if (!shiftValidation.valid) {
                showNotification(shiftValidation.message, 'error');
                return;
            }
        }
        
        elements.status.textContent = 'Обработка...';
        elements.status.style.color = '#f39c12';
        
        setTimeout(() => {
            try {
                let result = '';
                
                switch (mode) {
                    case 'encrypt':
                        result = caesar.caesar(text, shift, language, false);
                        elements.outputText.value = result;
                        clearBruteforceResults();
                        showStatus('Зашифровано успешно', 'success');
                        showNotification('Текст успешно зашифрован!', 'success');
                        break;
                        
                    case 'decrypt':
                        result = caesar.caesar(text, shift, language, true);
                        elements.outputText.value = result;
                        clearBruteforceResults();
                        showStatus('Расшифровано успешно', 'success');
                        showNotification('Текст успешно расшифрован!', 'success');
                        break;
                        
                    case 'brute':
                        const results = caesar.bruteForce(text, language);
                        displayBruteforceResults(results);
                        elements.outputText.value = '';
                        showStatus('Брутфорс завершен', 'success');
                        showNotification(`Перебрано ${results.length} вариантов сдвига`, 'success');
                        break;
                }
                
                // Обновление статистики результата
                if (mode !== 'brute') {
                    updateResultStats(result, shift, mode);
                }
                
            } catch (error) {
                showStatus('Ошибка обработки', 'error');
                showNotification(`Ошибка: ${error.message}`, 'error');
            }
        }, 100);
    }
    
    // Отображение результатов брутфорса
    function displayBruteforceResults(results) {
        elements.bruteforceList.innerHTML = '';
        
        if (results.length === 0) {
            elements.bruteforceList.innerHTML = `
                <div class="empty-message">
                    <i class="fas fa-info-circle"></i>
                    <p>Не удалось получить результаты брутфорса</p>
                </div>
            `;
            return;
        }
        
        results.forEach((result, index) => {
            const item = document.createElement('div');
            item.className = 'bruteforce-item';
            item.setAttribute('data-index', index);
            item.setAttribute('data-shift', result.shift);
            
            item.innerHTML = `
                <div class="shift-number">${result.shift.toString().padStart(2, '0')}.</div>
                <div class="shift-text">${result.text}</div>
            `;
            
            // При клике на результат брутфорса
            item.addEventListener('click', function() {
                // Снимаем выделение со всех элементов
                document.querySelectorAll('.bruteforce-item').forEach(el => {
                    el.classList.remove('selected');
                });
                
                // Выделяем выбранный элемент
                this.classList.add('selected');
                
                // Устанавливаем сдвиг и показываем в поле вывода
                const shift = parseInt(this.getAttribute('data-shift'));
                currentState.shift = shift;
                elements.shiftInput.value = shift;
                elements.outputText.value = result.text;
                elements.modeSelect.value = 'decrypt';
                currentState.mode = 'decrypt';
                updateModeUI();
                updateVisualization();
                updateResultStats(result.text, shift, 'decrypt');
                
                showStatus(`Выбран сдвиг ${shift}`, 'info');
                showNotification(`Выбран вариант со сдвигом ${shift}`, 'info');
            });
            
            elements.bruteforceList.appendChild(item);
        });
    }
    
    // Очистка результатов брутфорса
    function clearBruteforceResults() {
        elements.bruteforceList.innerHTML = `
            <div class="empty-message">
                <i class="fas fa-info-circle"></i>
                <p>Выберите режим "Брутфорс" для перебора всех возможных сдвигов</p>
            </div>
        `;
    }
    
    // Обновление статистики результата
    function updateResultStats(result = '', shift = 0, mode = '') {
        elements.resultLength.textContent = result.length;
        elements.resultShift.textContent = shift;
        elements.resultMode.textContent = getModeName(mode);
    }
    
    // Получение имени режима
    function getModeName(mode) {
        const names = {
            'encrypt': 'Шифрование',
            'decrypt': 'Дешифрование',
            'brute': 'Брутфорс'
        };
        return names[mode] || '-';
    }
    
    // Показать статус
    function showStatus(message, type = 'info') {
        elements.status.textContent = message;
        
        switch(type) {
            case 'success':
                elements.status.style.color = '#2ecc71';
                break;
            case 'error':
                elements.status.style.color = '#e74c3c';
                break;
            case 'warning':
                elements.status.style.color = '#f39c12';
                break;
            default:
                elements.status.style.color = '#4a90e2';
        }
    }
    
    // Копирование в буфер обмена
    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).catch(err => {
            // Резервный метод
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        });
    }
    
    // Показать уведомление
    function showNotification(message, type = 'info') {
        const notification = elements.notification;
        
        // Установка цвета и иконки
        let borderColor = '#4a90e2';
        let icon = 'ℹ️';
        
        switch(type) {
            case 'success':
                borderColor = '#2ecc71';
                icon = '✅';
                break;
            case 'error':
                borderColor = '#e74c3c';
                icon = '❌';
                break;
            case 'warning':
                borderColor = '#f39c12';
                icon = '⚠️';
                break;
            default:
                borderColor = '#4a90e2';
                icon = 'ℹ️';
        }
        
        notification.innerHTML = `${icon} ${message}`;
        notification.style.borderLeftColor = borderColor;
        notification.classList.add('show');
        
        // Автоматическое скрытие через 3 секунды
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Запуск инициализации
    init();
});