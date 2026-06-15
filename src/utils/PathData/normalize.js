
//MARK: ParamsToPoints
function paramsToPoints(...commands){

    const result = [];

    for(const cmd of commands){

        const { type, params } = cmd;

        const Type = type.toUpperCase();
        
        const points = [];

        if(['C', 'Q', 'L', 'M', 'S'].includes(Type)){

            if(params.length % 2 !== 0) throw new Error('Invalid points array');
            
            for(let i = 0; i < params.length; i += 2){
                points.push({
                    x: params[i],
                    y: params[i + 1]
                });
            }  
        }

        if(Type === 'H'){
            for(const x of params) points.push({ x, y: null });
        }

        if(Type === 'V'){
            for(const y of params) points.push({ x: null, y });
        }

        if(Type === 'T'){
            for(let i = 0; i < params.length; i += 2){
                points.push({
                    x: params[i],
                    y: params[i + 1]
                });
            }  
        }

        result.push({ type, points });
    }

    return result;
}

//MARK: Move
function move(cmd, current) {

    let x0 = current.x ?? 0, y0 = current.y ?? 0;

    const point = cmd.points.at(-1);

    if(cmd.type === 'M'){
        
        x0 = point.x;
        y0 = point.y;
        
        return {
            result: cmd,
            current: { x: x0, y: y0 }
        }
    }

    x0 += point.x;
    y0 += point.y;

    const points = [{ x: x0, y: y0 }];

    return {
        result: { ...cmd, type: 'M', points },
        current: { x: x0, y: y0 }
    };
}

//MARK: Cubic
function cubic(cmd, current){

    if(cmd.points.length % 3 !== 0) throw new Error('Invalid cubic curve');
    
    let x0 = current.x ?? 0, y0 = current.y ?? 0;
    
    if(cmd.type === 'C'){
        
        const end = cmd.points.at(-1);
        x0 = end.x;
        y0 = end.y;
        
        return {
            result: cmd,
            current: { x: x0, y: y0 }
        }
    }

    const points = [];

    for (let i = 0; i < cmd.points.length; i += 3) {

        const control1 = cmd.points[i];
        const control2 = cmd.points[i + 1];
        const end = cmd.points[i + 2];

        points.push(
            {
                x: x0 + control1.x,
                y: y0 + control1.y
            },
            {
                x: x0 + control2.x,
                y: y0 + control2.y
            },
            {
                x: x0 + end.x,
                y: y0 + end.y
            }
        );
   
        // End point becomes the next SVG current point
        x0 += end.x;
        y0 += end.y;
    }

    return {
        result: { ...cmd, type: 'C', points },
        current: { x: x0, y: y0 }
    };
}

//MARK: Line
function line(cmd, current) {

    let x0 = current.x ?? 0, y0 = current.y ?? 0;

    if(cmd.type === 'L'){
        
        const end = cmd.points.at(-1);
        x0 = end.x;
        y0 = end.y;
        
        return {
            result: cmd,
            current: { x: x0, y: y0 }
        }
    }

    const points = [];

    for (const point of cmd.points) {

        x0 += point.x;
        y0 += point.y;

        points.push({ x: x0, y: y0 });
    }

    return {
        result: { ...cmd, type: 'L', points },
        current: { x: x0, y: y0 }
    }
}

//MARK: Horizontal
function horizontalVertical(cmd, current){

    let x0 = current.x ?? 0, y0 = current.y ?? 0;

    const points = [];

    for (const point of cmd.points) {

        switch (cmd.type) {

            case 'H': {
                x0 = point.x;
                break;
            }
            case 'h': {
                x0 += point.x;
                break;
            }
            case 'V': {
                y0 = point.y;
                break;
            }
            case 'v': {
                y0 += point.y;
                break;
            }
        }
        points.push({ x: x0, y: y0 });
    }

    return {
        result: { type: 'L', points },
        current: { x: x0, y: y0 }
    };
}


//MARK: Quadratic
function quadratic(cmd, current){

    if(cmd.points.length % 2 !== 0) throw new Error('Invalid quadratic curve');

    let x0 = current.x ?? 0, y0 = current.y ?? 0;

    if(cmd.type === 'Q'){
        
        const end = cmd.points.at(-1);
        x0 = end.x;
        y0 = end.y;
        
        return {
            result: cmd,
            current: { x: x0, y: y0 }
        }
    }

    const points = [];

    for (let i = 0; i < cmd.points.length; i += 2) {

        const control = cmd.points[i];
        const end = cmd.points[i + 1];

        points.push(
            {
                x: x0 + control.x,
                y: y0 + control.y
            },
            {
                x: x0 + end.x,
                y: y0 + end.y
            }
        );
   
        // End point becomes the next SVG current point
        x0 += end.x;
        y0 += end.y;
    }

    return {
        result: { ...cmd, type: 'Q', points },
        current: { x: x0, y: y0 }
    };
}


//MARK: Smooth Cubic
function smoothCubic(cmd, current){

    if(cmd.points.length % 2 !== 0) throw new Error('Invalid smooth cubic curve');

    let x0 = current.x ?? 0, y0 = current.y ?? 0;

    if(cmd.type === 'S'){
        
        const end = cmd.points.at(-1);
        x0 = end.x;
        y0 = end.y;
        
        return {
            result: cmd,
            current: { x: x0, y: y0 }
        }
    }

    const points = [];

    for (let i = 0; i < cmd.points.length; i += 2) {

        const control = cmd.points[i];
        const end = cmd.points[i + 1];

        points.push(
            {
                x: x0 + control.x,
                y: y0 + control.y
            },
            {
                x: x0 + end.x,
                y: y0 + end.y
            }
        );
   
        // End point becomes the next SVG current point
        x0 += end.x;
        y0 += end.y;
    }

    return {
        result: { ...cmd, type: 'S', points },
        current: { x: x0, y: y0 }
    };
}


//MARK: Normalize
function normalize(commands = []){

    let current = { x: 0, y: 0 };
    
    const normalized = [];

    for(const cmd of commands){

        switch(cmd.type){

            case 'C':
            case 'c': {
                const { result, current: newCurrent } = cubic(cmd, current);

                normalized.push(result);
                current = newCurrent;
                break;
            }
            case 'Q':
            case 'q': {
                const { result, current: newCurrent } = quadratic(cmd, current);

                normalized.push(result);
                current = newCurrent;
                break;
            }
            case 'M':
            case 'm': {
                const { result, current: newCurrent } = move(cmd, current);

                normalized.push(result);
                current = newCurrent;
                break;
            }
            case 'L':
            case 'l': {
                const { result, current: newCurrent } = line(cmd, current);

                normalized.push(result);
                current = newCurrent;
                break;
            }
            case 'H':
            case 'h': 
            case 'V':
            case 'v': {
                const { result, current: newCurrent } = horizontalVertical(cmd, current);
                normalized.push(result);
                current = newCurrent;
                break;
            }
        }
        
    }

    return normalized;
}


export default Object.assign(normalize, {
    cubic,
    horizontalVertical,
    line,
    move,
    quadratic,
    paramsToPoints
});