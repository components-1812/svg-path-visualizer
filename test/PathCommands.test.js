import parse from "../src/PathCommands/parse.js";
import normalize from "../src/PathCommands/normalize.js";
import { inspect } from "node:util";


function printObjects(...objects){

    const conf = {
        depth: Infinity,
        colors: true
    };
    for(const object of objects) console.log(inspect(object, conf));
}



const cmdParams = parse("M10 10 c 100 0, 0 100, 180 180 C 100 0, 0 100, 180 180, l 100 100, Q 100 100, 180 180");

const cmdPoints = normalize.paramsToPoints(...cmdParams);

const cmdNormalize = normalize(cmdPoints);


printObjects(cmdParams, cmdPoints, cmdNormalize);

