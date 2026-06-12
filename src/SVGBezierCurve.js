
import { CircleDragHandler } from "./CircleDragHandler.js";
import { ComponentStyles } from "./StyleSystem.js";
import SVGBezierCurveBase from "./SVGBezierCurveBase.js";

export class SVGBezierCurve extends SVGBezierCurveBase {

    #circleDragHandler = null;


    //MARK: constructor
    constructor(){
        super();


        this.attachShadow({ mode: 'open' });
        
        this.componentStyles = new ComponentStyles(this, this.constructor.styleSheets);
        this.componentStyles.apply();
    }


    connectedCallback(){
      
        console.log('SVGBezierCurve connected');

        const svg = this._renderSVG();

        if(svg){

            const startPoint = this._renderPoint({
                x: 10,
                y: 10,
                className: 'start draggable'
            });
    
            const endPoint = this._renderPoint({
                x: this.width - 10,
                y: this.height - 10,
                className: 'end draggable'
            });
    
            svg.append(startPoint, endPoint);
    
            this.#circleDragHandler = new CircleDragHandler(svg, {
                gridSize: this.gridSize,
                snapDistance: 5,
            })

            this.#circleDragHandler.listen();
    
            this.shadowRoot.append(svg);
        }
    }
    disconnectedCallback() {
        this.#circleDragHandler?.dispose();
    }

    _renderSVG() {
        const { width, height } = this;
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', width);
        svg.setAttribute('height', height);
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svg.setAttribute('part', 'svg');

        if(this.grid) svg.append(this._renderGrid(this.gridSize));

        return svg;
    }
    _renderGrid(size = 10){

        const grid = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        grid.classList.add('grid');
        grid.setAttribute('part', 'grid');

        const createLine = (axis, index, value) => {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');

            line.classList.add('grid-line');

            line.dataset.axis = axis;
            line.dataset.index = index;
            line.dataset.value = value;

            const [x1, y1, x2, y2] = axis === 'x' ? 
                [value, 0, value, this.height] : 
                [0, value, this.width, value];

            line.setAttribute('x1', x1);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x2);
            line.setAttribute('y2', y2);

            return line;
        }

        for(let i = 0; i <= this.width; i += size)
            grid.append( createLine('x', i / size, i) );
        

        for(let i = 0; i <= this.height; i += size)
            grid.append( createLine('y', i / size, i) );
        

        return grid;
    }
    _renderPoint(params = {}){

        const {
            x = 0,
            y = 0,
            className = '',
        } = params;

        const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        point.classList.add('point', ...(className?.trim().split(' ') ?? []));

        point.setAttribute('cx', x);
        point.setAttribute('cy', y);

        return point;
    }

    _onPointerDown(e){
        console.log(e.target);
    }
}

export default SVGBezierCurve;