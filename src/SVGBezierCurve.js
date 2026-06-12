
import { PointsDragHandler } from "./PointsDragHandler.js";
import { ComponentStyles } from "./StyleSystem.js";
import SVGBezierCurveBase from "./SVGBezierCurveBase.js";

export class SVGBezierCurve extends SVGBezierCurveBase {

    #pointsDragHandler = null;
    #curvePoints = null;

    //MARK: constructor
    constructor(){
        super();


        this.attachShadow({ mode: 'open' });
        
        this.componentStyles = new ComponentStyles(this, this.constructor.styleSheets);
        this.componentStyles.apply();
    }


    connectedCallback(){
      
        console.log('SVGBezierCurve connected');

        this.render();    

        this.addEventListener('dragging-point', (e) => {

            const { point, x, y } = e.detail;

            const key = point.dataset.key;

            this.#curvePoints[key] = { x, y };

            this._updatePath();
        });
    }
    disconnectedCallback() {
        this.#pointsDragHandler?.dispose();
    }

    render(){
        const svg = this._renderSVG();

        if(!svg) return; 
        

        this.#curvePoints = this.constructor.getPoints(this.curve);

        if(this.#curvePoints){

            const { start, end, startControl, endControl } = this.#curvePoints;

            svg.append(
                this._renderGuideLine({
                    x1: start.x,
                    y1: start.y,
                    x2: startControl.x,
                    y2: startControl.y,
                    className: 'start-control',
                }),
                this._renderGuideLine({
                    x1: end.x,
                    y1: end.y,
                    x2: endControl.x,
                    y2: endControl.y,
                    className: 'end-control',
                }),
                this._renderPoint({
                    x: start.x,
                    y: start.y,
                    className: 'start draggable',
                    dataset: { key: 'start' }
                }),
                this._renderPoint({
                    x: end.x,
                    y: end.y,
                    className: 'end draggable',
                    dataset: { key: 'end' }
                }),
                this._renderPoint({
                    x: startControl.x,
                    y: startControl.y,
                    className: 'start-control control draggable',
                    dataset: { key: 'startControl' }
                }),
                this._renderPoint({
                    x: endControl.x,
                    y: endControl.y,
                    className: 'end-control control draggable',
                    dataset: { key: 'endControl' }
                })
            );

            this.#pointsDragHandler = new PointsDragHandler(svg, {
                gridSize: this.gridSize,
                snap: this.snap,
                snapDistance: this.snapDistance,
            })
    
            this.#pointsDragHandler.listen();
        }
            

        this.shadowRoot.append(svg);
    }

    _renderSVG() {
        const { width, height } = this;
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', width);
        svg.setAttribute('height', height);
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svg.setAttribute('part', 'svg');

        if(this.grid) this._renderGrid(svg, { size: this.gridSize });

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', this.curve);
        path.setAttribute('class', 'curve');

        svg.append(path);

        return svg;
    }
    _renderGrid(svg, params = {}){

        const { size = 10 } = params;

        let defs = svg.querySelector('defs');

        if(!defs){
            defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            svg.prepend(defs);
        }
        
        const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
        pattern.setAttribute('width', size);
        pattern.setAttribute('height', size);
        pattern.setAttribute('patternUnits', 'userSpaceOnUse');
        pattern.classList.add('grid-pattern');
        pattern.id = 'grid-pattern';
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M ${size} 0 L 0 0 0 ${size}`);
        
        pattern.append(path);
        defs.append(pattern);
        
        const grid = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        grid.setAttribute('width', '100%');
        grid.setAttribute('height', '100%');
        grid.setAttribute('fill', 'url(#grid-pattern)');
        grid.setAttribute('class', 'grid');
        grid.setAttribute('data-size', size);

        svg.append(grid);
    }
    _renderGuideLine(params = {}){
        const {
            x1 = 0,
            y1 = 0,
            x2 = 0,
            y2 = 0,
            className = '',
            dataset = {}
        } = params;

        const classes = className ? className.trim().split(' ') : [];

        const guideline = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        guideline.classList.add('guide-line', ...classes);

        Object.assign(guideline.dataset, dataset);

        guideline.setAttribute('x1', x1);
        guideline.setAttribute('y1', y1);
        guideline.setAttribute('x2', x2);
        guideline.setAttribute('y2', y2);

        return guideline;
    }
    _renderPoint(params = {}){

        const {
            x = 0,
            y = 0,
            className = '',
            dataset = {}
        } = params;

        const classes = className ? className.trim().split(' ') : [];

        const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        point.classList.add('point', ...classes);

        Object.assign(point.dataset, dataset);

        point.setAttribute('cx', x);
        point.setAttribute('cy', y);

        return point;
    }

    _updatePath(){
        const path = this.shadowRoot.querySelector('svg > path.curve');

        if(path && this.#curvePoints){
            const { start, end, startControl, endControl } = this.#curvePoints;

            path.setAttribute('d', `M${start.x} ${start.y} C ${startControl.x} ${startControl.y}, ${endControl.x} ${endControl.y}, ${end.x} ${end.y}`);

            const startControlLine = this.shadowRoot.querySelector('svg > line.start-control');
            const endControlLine = this.shadowRoot.querySelector('svg > line.end-control');

            if(startControlLine) {
                startControlLine.setAttribute('x1', start.x);
                startControlLine.setAttribute('y1', start.y);
                startControlLine.setAttribute('x2', startControl.x);
                startControlLine.setAttribute('y2', startControl.y);
            }

            if(endControlLine) {
                endControlLine.setAttribute('x1', end.x);
                endControlLine.setAttribute('y1', end.y);
                endControlLine.setAttribute('x2', endControl.x);
                endControlLine.setAttribute('y2', endControl.y);
            }
        }
    }

    _onPointerDown(e){
        console.log(e.target);
    }
}

export default SVGBezierCurve;