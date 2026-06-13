import PathCommandParser from "./PathCommandParser.js";
import { ComponentStyleSheets } from "./StyleSystem.js";

export class SVGBezierCurveBase extends HTMLElement {

    static VERSION = '0.0.1';
    static DEFAULT_TAG_NAME = 'svg-bezier-curve';

    static defaults = {
        width: 100,
        height: 100,
        grid: true,
        gridSize: 20,
        snap: true,
        snapDistance: 4,
        d: 'M10 90 C 10 10, 90 90, 90 10'
    };
    
    
    /**
     * @type {ComponentStyleSheets} Stylesheets to be applied to the component
     */
    static styleSheets = null;

    //MARK: define
    /**
     * Define the custom element and add stylesheets to it if not already defined.
     * @param {string} [tagName=this.constructor.DEFAULT_TAG_NAME] - The tag name to define the custom element.
     * @param {ComponentStyleSheets} [styleSheets={}] Append styles
     * @returns {void}
     */
    static define(tagName, styleSheets = {}) {

        tagName ??= this.DEFAULT_TAG_NAME;

        if (!window.customElements.get(tagName)) {

            //Append styles
            this.styleSheets = new ComponentStyleSheets(styleSheets);

            window.customElements.define(tagName, this);
        }
        else {
            console.warn(`Custom element with tag name "${tagName}" is already defined.`);
        }
    };


    static getPoints(curve){
        
        const [M, C] = PathCommandParser.parse(curve);

        if(!M || !C) throw new Error('Invalid curve format: "start" point or "control" points are missing or duplicated.');

        if(M.command !== 'M' && M.command !== 'm') throw new Error(`Invalid curve format: "${M.command}" start point command is not "M" or "m".`);
        if(C.command !== 'C' && C.command !== 'c') throw new Error(`Invalid curve format: "${C.command}" end point or "control" points command is not "C" or "c".`);
        
        if(M.points.length < 1) throw new Error('Invalid curve format: "start" point has other than one point.');
        if(C.points.length < 3) throw new Error('Invalid curve format: "end" point or "control" points have other than three points.');

        let start = {...M.points[0]};
        let startControl = {...C.points[0]};
        let endControl = {...C.points[1]};
        let end = {...C.points[2]};

        if(C.command === 'c'){
            startControl.x += start.x;
            startControl.y += start.y;
            endControl.x += start.x;
            endControl.y += start.y;
            end.x += start.x;
            end.y += start.y;
        }

        return { start, startControl, endControl, end };
    }


    //MARK: set / get string
    _setStringAttribute(name, value, opt = {}) {

        if(value == null) {
            this.removeAttribute(name);
            return;
        }

        const {
            validate = () => true,
            message = `Invalid value for attribute "${name}": "${value}".`
        } = opt;

        value = String(value).trim();

        try {
            if(validate(value)) this.setAttribute(name, value);
        }
        catch (error) {
            console.warn(message, error);
        }
    }
    _getStringAttribute(name, defaultValue = null, opt = {}){

        let value = this.getAttribute(name);

        if(value == null) return defaultValue;

        const {
            trim = true,
            validate = () => true,
        } = opt;

        if(trim) value = value.trim();
        
        return validate(value) ? value : defaultValue;
    }

    //MARK: set / get number
    _setNumberAttribute(name, value, opt = {}) {

        if(value == null) {
            this.removeAttribute(name);
            return;
        }

        const {
            validate = () => true,
            message = `Invalid value for attribute "${name}": "${value}". It must be a number.`
        } = opt;

        const number = Number(value);

        if(Number.isNaN(number)) {
            console.warn(message);
            return;
        }

        try {
            if(validate(number)) this.setAttribute(name, number);
        }
        catch (error) {
            console.warn(message, error);
        }
    }
    _getNumberAttribute(name, defaultValue = NaN){

        const value = this.getAttribute(name);

        if(value == null) return defaultValue;
        if(value.trim() === '') return defaultValue;

        const number = Number(value);

        if(Number.isNaN(number)) return defaultValue;

        return number;
    }

    //MARK: set / get boolean
    _setBooleanAttribute(name, value, opt = {}) {

        if(value == null) {
            this.removeAttribute(name);
            return;
        }

        const {  
            validate = () => true,
            message = `Invalid value for attribute "${name}": "${value}". It must be a boolean.`
        } = opt;

        const boolean = (() => {

            if(typeof value === 'boolean') return value;

            if(typeof value === 'string'){
                if(value.toLowerCase() === 'true') return true;
                if(value.toLowerCase() === 'false') return false;
            }

            return null;
        })();
           

        if(boolean === null) {
            console.warn(message);
            return;
        }

        try {
            if(validate(boolean)) this.toggleAttribute(name, boolean);
        }
        catch (error) {
            console.warn(message, error);
        }
    }
    _getBooleanAttribute(name, defaultValue = false){

        const value = this.getAttribute(name);

        if(typeof value === 'string'){

            if(value.toLowerCase() === 'true') return true;
            if(value.toLowerCase() === 'false') return false;
            
            return true;
        }
            
        return defaultValue;
    }


    //MARK: width
    set width(value){
        this._setNumberAttribute('width', value, {
            validate: (value) => value > 0,
            message: 'Width must be a positive number.',
        });
    }
    get width(){
        return this._getNumberAttribute('width', this.constructor.defaults.width);
    }

    //MARK: height
    set height(value){
        this._setNumberAttribute('height', value, {
            validate: (value) => value > 0,
            message: 'Height must be a positive number.',
        });
    }
    get height(){
        return this._getNumberAttribute('height', this.constructor.defaults.height);
    }

    //MARK: grid
    set grid(value){
        this._setBooleanAttribute('grid', value, {
            validate: (value) => typeof value === 'boolean',
            message: 'Grid must be a boolean.',
        });
    }
    get grid(){
        return this._getBooleanAttribute('grid', this.constructor.defaults.grid);
    }

    //MARK: gridSize
    set gridSize(value){
        this._setNumberAttribute('grid-size', value, {
            validate: (value) => value > 0,
            message: 'Grid size must be a positive number.',
        });
    }
    get gridSize(){
        return this._getNumberAttribute('grid-size', this.constructor.defaults.gridSize);
    }

    //MARK: snap
    set snap(value){
        this._setBooleanAttribute('snap', value);
    }
    get snap(){
        return this._getBooleanAttribute('snap', this.constructor.defaults.snap);
    }

    //MARK: snapDistance
    set snapDistance(value){
        this._setNumberAttribute('snap-distance', value, {
            validate: (value) => value > 0,
            message: 'Snap distance must be a positive number.',
        });
    }
    get snapDistance(){
        return this._getNumberAttribute('snap-distance', this.constructor.defaults.snapDistance);
    }


    //MARK: d
    set d(value){
        this._setStringAttribute('d', value);
    }
    get d(){
        return this._getStringAttribute('d', this.constructor.defaults.d);
    }

    
}

export default SVGBezierCurveBase;



