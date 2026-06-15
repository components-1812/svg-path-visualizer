
import { ComponentStyles } from "./StyleSystem.js";
import SVGBezierCurveBase from "./SVGBezierCurveBase.js";
import { DragHandler } from "./utils/DragHandler.js";
import getShapesFromPathData from "./utils/Shapes/index.js";

export class SVGBezierCurve extends SVGBezierCurveBase {

    #dragHandler = null;
    #svg = null;

    //MARK: constructor
    constructor(){
        super();


        this.attachShadow({ mode: 'open' });
        
        this.componentStyles = new ComponentStyles(this, this.constructor.styleSheets);
        this.componentStyles.apply();
    }


    connectedCallback(){
      
        console.log('SVGBezierCurve connected');

        const {svg, dragHandler} = this.renderSVG();
        this.#svg = svg;
        this.#dragHandler = dragHandler;

        const { shapes, element } = this._renderShapes(this.getAttribute('d'));

        this.#svg.append(element);
        this.shapes = shapes;

        this.addEventListener('dragging-element', (e) => {

            const { element, x, y } = e.detail;

            const id = element.dataset.shapeId;
            const shape = this.shapes.get(id);

            const index = Number(element.dataset.pointIndex);

            shape.updatePoint({ index, x, y });
        });

        this.shadowRoot.append(this.#svg);

        this.setAttribute('ready', '');
        this.dispatchEvent(new CustomEvent('ready', { bubbles: true, composed: true }));
    }
    disconnectedCallback() {
        this.#dragHandler?.dispose();
    }

    renderSVG(params = {}){

        const { 
            width = this.width,
            height = this.height,
            grid = this.grid,
            gridSize = this.gridSize,
            snap = this.snap,
            snapDistance = this.snapDistance 
        } = params;

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

        svg.setAttribute('width', width);
        svg.setAttribute('height', height);
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svg.setAttribute('part', 'svg');

        if(grid) this._renderGrid(svg, { size: gridSize });

        const dragHandler = new DragHandler(svg, { gridSize, snap, snapDistance });

        dragHandler.listen();
        
        return {svg, dragHandler};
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

    _renderShapes(d){

        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.classList.add('shapes');
        
        const shapes = getShapesFromPathData(d);

        for(const [id, shape] of shapes){

            g.append(shape.render());
        }

        g.dataset.length = shapes.length;

        return { shapes, element: g };
    }
}

export default SVGBezierCurve;