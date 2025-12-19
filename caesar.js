/**
 * Реализация шифра Цезаря на JavaScript
 * Аналог Caesar.go
 */

class CaesarCipher {
    constructor() {
        // Алфавиты
        this.ruLower = "абвгдеёжзийклмнопрстуфхцчшщъыьэюя";
        this.ruUpper = "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ";
        this.enLower = "abcdefghijklmnopqrstuvwxyz";
        this.enUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        
        // Длины алфавитов
        this.ruLength = this.ruLower.length; // 33
        this.enLength = this.enLower.length; // 26
    }

    // Сдвиг символа
    shiftChar(char, shift, language) {
        let lowerAlphabet, upperAlphabet, alphabetLength;
        
        if (language === 'ru') {
            lowerAlphabet = this.ruLower;
            upperAlphabet = this.ruUpper;
            alphabetLength = this.ruLength;
        } else {
            lowerAlphabet = this.enLower;
            upperAlphabet = this.enUpper;
            alphabetLength = this.enLength;
        }
        
        // Ищем символ в нижнем регистре
        let index = lowerAlphabet.indexOf(char);
        if (index !== -1) {
            let newIndex = (index + shift) % alphabetLength;
            if (newIndex < 0) newIndex += alphabetLength;
            return lowerAlphabet[newIndex];
        }
        
        // Ищем символ в верхнем регистре
        index = upperAlphabet.indexOf(char);
        if (index !== -1) {
            let newIndex = (index + shift) % alphabetLength;
            if (newIndex < 0) newIndex += alphabetLength;
            return upperAlphabet[newIndex];
        }
        
        // Если символ не буква, возвращаем как есть
        return char;
    }

    // Шифрование/дешифрование текста
    caesar(text, shift, language, decrypt = false) {
        if (decrypt) {
            shift = -shift;
        }
        
        let result = '';
        
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            result += this.shiftChar(char, shift, language);
        }
        
        return result;
    }

    // Брутфорс (перебор всех сдвигов)
    bruteForce(text, language) {
        const results = [];
        const maxShift = language === 'ru' ? this.ruLength : this.enLength;
        
        for (let shift = 1; shift < maxShift; shift++) {
            const decrypted = this.caesar(text, shift, language, true);
            results.push({
                shift: shift,
                text: decrypted,
                formatted: `${shift.toString().padStart(2, '0')}. ${decrypted}`
            });
        }
        
        return results;
    }

    // Получение алфавита для отображения
    getAlphabet(language) {
        if (language === 'ru') {
            return {
                lower: this.ruLower,
                upper: this.ruUpper,
                length: this.ruLength,
                name: 'Русский'
            };
        } else {
            return {
                lower: this.enLower,
                upper: this.enUpper,
                length: this.enLength,
                name: 'Английский'
            };
        }
    }

    // Визуализация сдвига для одного символа
    visualizeShift(char, shift, language) {
        if (!char) return null;
        
        const alphabet = this.getAlphabet(language);
        const isLower = alphabet.lower.includes(char);
        const isUpper = alphabet.upper.includes(char);
        
        if (!isLower && !isUpper) {
            return {
                original: char,
                shifted: char,
                isLetter: false,
                position: -1
            };
        }
        
        const sourceAlphabet = isLower ? alphabet.lower : alphabet.upper;
        const position = sourceAlphabet.indexOf(char);
        const newPosition = (position + shift) % alphabet.length;
        const shiftedChar = sourceAlphabet[newPosition < 0 ? newPosition + alphabet.length : newPosition];
        
        return {
            original: char,
            shifted: shiftedChar,
            isLetter: true,
            position: position,
            newPosition: newPosition,
            alphabet: sourceAlphabet,
            shift: shift
        };
    }

    // Валидация сдвига
    validateShift(shift, language) {
        const maxShift = language === 'ru' ? this.ruLength : this.enLength;
        
        if (shift === '' || shift === null || shift === undefined) {
            return { valid: false, message: 'Сдвиг не указан' };
        }
        
        const shiftNum = parseInt(shift);
        
        if (isNaN(shiftNum)) {
            return { valid: false, message: 'Сдвиг должен быть числом' };
        }
        
        if (shiftNum < 0 || shiftNum >= maxShift) {
            return { valid: false, message: `Сдвиг должен быть от 0 до ${maxShift - 1}` };
        }
        
        return { valid: true, message: 'Сдвиг корректен', shift: shiftNum };
    }

    // Валидация текста
    validateText(text, language) {
        if (!text || text.trim() === '') {
            return { valid: false, message: 'Текст не может быть пустым' };
        }
        
        const alphabet = this.getAlphabet(language);
        const letters = alphabet.lower + alphabet.upper;
        
        // Проверяем, содержит ли текст хотя бы одну букву из алфавита
        let hasLetters = false;
        for (let char of text) {
            if (letters.includes(char)) {
                hasLetters = true;
                break;
            }
        }
        
        if (!hasLetters) {
            return { 
                valid: false, 
                message: `Текст должен содержать хотя бы одну букву ${alphabet.name.toLowerCase()} алфавита` 
            };
        }
        
        return { valid: true, message: 'Текст корректен' };
    }

    // Автоматическое определение языка (простая эвристика)
    detectLanguage(text) {
        if (!text) return 'ru';
        
        const ruLetters = this.ruLower + this.ruUpper;
        const enLetters = this.enLower + this.enUpper;
        
        let ruCount = 0;
        let enCount = 0;
        
        for (let char of text) {
            if (ruLetters.includes(char)) ruCount++;
            if (enLetters.includes(char)) enCount++;
        }
        
        return ruCount >= enCount ? 'ru' : 'en';
    }

    // Примеры для демонстрации
    getExamples() {
        return [
            {
                language: 'ru',
                text: 'Привет, мир!',
                shift: 3,
                encrypted: 'Тужзжх, пжу!',
                description: 'Русский текст со сдвигом 3'
            },
            {
                language: 'en',
                text: 'Hello, World!',
                shift: 13,
                encrypted: 'Uryyb, Jbeyq!',
                description: 'Английский текст (ROT13)'
            },
            {
                language: 'ru',
                text: 'Шифр Цезаря',
                shift: 5,
                encrypted: 'Ънхч Шкёфхё',
                description: 'Название шифра'
            },
            {
                language: 'en',
                text: 'Caesar cipher',
                shift: 7,
                encrypted: 'Jhlzhy jpwoly',
                description: 'Название на английском'
            }
        ];
    }
}

// Экспорт для браузера
if (typeof window !== 'undefined') {
    window.CaesarCipher = CaesarCipher;
}

// Экспорт для Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CaesarCipher;
}