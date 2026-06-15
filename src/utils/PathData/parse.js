



function isWhiteSpace(char) {
    return /\s/.test(char);
}

function isDelimeter(char){
    return isWhiteSpace(char) || char === ',';
}

function isDigit(char) {
    return /[0-9]/.test(char);
}

function isNumberStart(char) {
    return /[0-9.+-]/.test(char);
}

function isCommand(char) {
    return /[MLHVCSQTAZmlhvcsqtaz]/.test(char);
}

function parseNumber(string, index) {

    let i = index;

    // Optional sign
    if(string[i] === '+' || string[i] === '-') i++;
    
    // Integer part
    while (i < string.length && isDigit(string[i])) i++;
    
    // Decimal part
    if (string[i] === '.') {

        i++;

        while (i < string.length && isDigit(string[i])) {
            i++;
        }
    }

    // Scientific notation
    if (string[i] === 'e' || string[i] === 'E') {

        const exponentStart = i;

        i++;

        // Optional sign
        if (string[i] === '+' || string[i] === '-') i++;
        
        let hasExponentDigits = false;

        while (i < string.length && isDigit(string[i])) {
            hasExponentDigits = true;
            i++;
        }

        // Rollback invalid exponent
        if (!hasExponentDigits) i = exponentStart;
    }

    const text = string.slice(index, i);
    const value = Number(text);

    if (Number.isNaN(value)) throw new Error(`Invalid number "${text}" at index ${index}`);
    

    return { value, index: i };
}

function parse(string) {

    if (!string || typeof string !== 'string') {
        return [];
    }

    const commands = [];
    let index = 0;

    while (index < string.length) {

        const char = string[index];

        // Skip spaces and commas
        if (isDelimeter(char)) {
            index++;
            continue;
        }

        // Command
        if (isCommand(char)) {

            commands.push({ type: char, params: [] });

            index++;
            continue;
        }

        // Number
        if (isNumberStart(char)) {

            const currentCommand = commands.at(-1);

            if (!currentCommand) throw new Error(`Unexpected number at index ${index}`);
            
            // Parse 
            const {value, index: newIndex} = parseNumber(string, index);

            currentCommand.params.push(value);
            index = newIndex;

            continue;
        }

        index++;
    }

    return commands;
}

export default Object.assign(parse, {
    isWhiteSpace,
    isDelimeter,
    isDigit,
    isNumberStart,
    isCommand,
    parseNumber
});