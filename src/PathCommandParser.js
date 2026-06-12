const PathCommandParser = {

    _isWhiteSpace(char) {
        return /\s/.test(char);
    },
    _isDelimeter(char){
        return this._isWhiteSpace(char) || char === ',';
    },

    _isDigit(char) {
        return /[0-9]/.test(char);
    },

    _isNumberStart(char) {
        return /[0-9.+-]/.test(char);
    },

    _isCommand(char) {
        return /[MLHVCSQTAZmlhvcsqtaz]/.test(char);
    },

    parseNumber(string, index) {

        let i = index;

        // Optional sign
        if(string[i] === '+' || string[i] === '-') i++;
        
        // Integer part
        while (i < string.length && this._isDigit(string[i])) i++;
        
        // Decimal part
        if (string[i] === '.') {

            i++;

            while (i < string.length && this._isDigit(string[i])) {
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

            while (i < string.length && this._isDigit(string[i])) {
                hasExponentDigits = true;
                i++;
            }

            // Rollback invalid exponent
            if (!hasExponentDigits) i = exponentStart;
        }

        return {
            value: parseFloat(string.slice(index, i)),
            index: i
        };
    },

    parse(string) {

        if (!string || typeof string !== 'string') {
            return [];
        }

        const commands = [];
        let index = 0;

        while (index < string.length) {

            const char = string[index];

            // Skip spaces and commas
            if (this._isDelimeter(char)) {
                index++;
                continue;
            }

            // Command
            if (this._isCommand(char)) {

                commands.push({ command: char, points: [] });

                index++;
                continue;
            }

            // Number
            if (this._isNumberStart(char)) {

                const currentCommand = commands.at(-1);

                if (!currentCommand) throw new Error(`Unexpected number at index ${index}`);
                
                // Parse x coordinate
                const x = this.parseNumber(string, index);
                index = x.index;

                // Skip spaces and commas
                while (index < string.length && this._isDelimeter(string[index])) index++;

                // Parse y coordinate
                const y = this.parseNumber(string, index);
                index = y.index;

                // Add point to current command
                currentCommand.points.push({ x: x.value, y: y.value });

                continue;
            }

            index++;
        }

        return commands;
    }
}

export default PathCommandParser;