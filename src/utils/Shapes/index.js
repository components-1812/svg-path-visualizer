import normalize from "../PathData/normalize.js";
import parse from "../PathData/parse.js";
import Cubic from "./Cubic.js";
import Line from "./Line.js";
import Quadratic from "./Quadratic.js";


export default function getShapesFromPathData(d = ''){
    
    /**
     * Parse path data string to array of commands with your params
     * Eg:
     * [
     *    { type: 'M', params: [x, y] },
     *    { type: 'C', params: [x1, y1, x2, y2, x, y] }
     *    ...
     * ]
     */
    const commands = parse(d);
    
    /**
     * Convert params to points array
     * Eg:
     * [
     *    { type: 'M', points: [{x, y}] },
     *    { type: 'C', points: [{x1, y1}, {x2, y2}, {x, y}] }
     *    ...
     * ]
     */
    const commandsPoints = normalize.paramsToPoints(...commands);
    
    /**
     * Normalize commands to absolute values: 
     * - c -> C, 
     * - l -> L,
     * - q -> Q,
     * - h -> L (Converted to lines)
     * - v -> L (Converted to lines)
     */
    const commandsNormalized = normalize(commandsPoints);

    const current = {x: 0, y: 0};

    const shapes = new Map();

    for(let i = 0; i < commandsNormalized.length; i++){

        const cmd = commandsNormalized[i];
        let shape = null;
        const id = `shape-${i}`;

        switch (cmd.type) {
            case 'M':{
                const [point] = cmd.points;
                current.x = point.x;
                current.y = point.y;
                break;
            }
            case 'L':{
                shape = new Line({ points: [current, ...cmd.points], id });
                break;
            }
            case 'C':{
                shape = new Cubic({ points: [current, ...cmd.points], id });
                break;
            }
            case 'Q':{
                shape = new Quadratic({ points: [current, ...cmd.points], id });
                break;
            }
        }

        if(shape) shapes.set(id, shape);
    }

    return shapes;
}