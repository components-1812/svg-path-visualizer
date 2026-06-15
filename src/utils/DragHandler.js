

export class DragHandler {

    static defaults = {
        enabled: true,
        gridSize: 10,
        snap: true,
        snapDistance: 5,
        clampToViewBox: true,
        targets: ['.draggable']
    }

    #svg = null;
    #enabled = false;
    #draggedElement = null;
    #abortController = null;
    #viewBox = null;

    #svgScreenCTM = null;
    #svgBoundingRect = null;
    #svgPoint = null;

    constructor(svg, options = {}){

        const config = Object.assign({}, DragHandler.defaults, options);
 
        this.#svg = svg;
        this.#viewBox = svg.viewBox.baseVal;
        this.#svgPoint = svg.createSVGPoint();

        this.#enabled = config.enabled;
        this.targets = config.targets;

        this.gridSize = config.gridSize;

        this.snap = config.snap;
        this.snapDistance = config.snapDistance;

        this.clampToViewBox = config.clampToViewBox;
    }

    listen(){

        if(!this.#svg){
            console.warn('SVG not found');
            return;
        }

        this.#abortController = new AbortController();
        const signal = this.#abortController.signal;

        this.#svg.addEventListener('pointerover', (e) => this._pointerOver(e), { signal });
        this.#svg.addEventListener('pointerout', (e) => this._pointerOut(e), { signal });

        this.#svg.addEventListener('pointerdown', (e) => this._startDrag(e), { signal });
        this.#svg.addEventListener('pointermove', (e) => this._dragging(e), { signal });
        this.#svg.addEventListener('pointerup', (e) => this._endDrag(e), { signal });
        this.#svg.addEventListener('pointercancel', (e) => this._endDrag(e), { signal });
    }

    enable(){
        this.#enabled = true;
    }
    disable(){
        this.#enabled = false;
    }
    dispose(){
        this.#svg = null;
        this.#viewBox = null;
        this.#enabled = false;
        this.#abortController?.abort();
        this.#abortController = null;
        this.#draggedElement = null;
    }

    _pointerOver(e){
        if(this.#enabled && this.targets.some(selector => e.target.matches(selector))) {
            e.preventDefault();
            
            const { x, y } = this._getCoordsByElement(e.target);

            if(x && y){
                const { x: clientX, y: clientY } = this.toClientCoords({ x, y });
                const { x: offsetX, y: offsetY } = this.toOffsetCoords({ x: clientX, y: clientY });

                this.#svg.dispatchEvent(new CustomEvent('over-element', {
                    bubbles: true,
                    composed: true,
                    detail: {
                        element: e.target,
                        x,
                        y,
                        clientX,
                        clientY,
                        offsetX,
                        offsetY
                    }
                }));
            }
        }
    }
    _pointerOut(e){
        if(this.#enabled && this.targets.some(selector => e.target.matches(selector))) {
            e.preventDefault();
            const { x, y } = this._getCoordsByElement(e.target);

            if(x && y){
                const { x: clientX, y: clientY } = this.toClientCoords({ x, y });
                const { x: offsetX, y: offsetY } = this.toOffsetCoords({ x: clientX, y: clientY });

                this.#svg.dispatchEvent(new CustomEvent('out-element', {
                    bubbles: true,
                    composed: true,
                    detail: {
                        element: e.target,
                        x,
                        y,
                        clientX,
                        clientY,
                        offsetX,
                        offsetY
                    }
                }));
            }
        }
    }
    _startDrag(e){

        if(this.#enabled && this.targets.some(selector => e.target.matches(selector))) {

            e.preventDefault();
                
            this.#draggedElement = e.target;
            this.#draggedElement.setPointerCapture(e.pointerId);

            this.#svgScreenCTM = this.#svg.getScreenCTM();
            this.#svgBoundingRect = this.#svg.getBoundingClientRect();
        }
    }
    _dragging(e){

        if(this.#enabled && this.#draggedElement && this.#draggedElement === e.target) {
            
            e.preventDefault();
            
            const x = e.clientX;
            const y = e.clientY;

            let { x: cx, y: cy } = this.toSVGCoords({ x, y });

            if(this.clampToViewBox){

                const {x, y, width, height} = this.#viewBox;

                cx = Math.max(x, Math.min(x + width, cx));
                cy = Math.max(y, Math.min(y + height, cy));
            }

            if(this.snap){
                const gx = Math.round(cx / this.gridSize) * this.gridSize;
                const gy = Math.round(cy / this.gridSize) * this.gridSize;

                if (Math.abs(cx - gx) <= this.snapDistance) cx = gx;
                if (Math.abs(cy - gy) <= this.snapDistance) cy = gy;
            }

            const { x: clientX, y: clientY } = this.toClientCoords({ x: cx, y: cy });
            const { x: offsetX, y: offsetY } = this.toOffsetCoords({ x: clientX, y: clientY });

            this.#svg.dispatchEvent(new CustomEvent('dragging-element', {
                bubbles: true,
                composed: true,
                detail: {
                    element: this.#draggedElement,
                    x: cx,
                    y: cy,
                    clientX,
                    clientY,
                    offsetX,
                    offsetY
                }
            }));
        }
    }
    _endDrag(e){

        if(this.#draggedElement && this.#draggedElement === e.target) {

            this.#draggedElement.releasePointerCapture(e.pointerId);
            this.#draggedElement = null;

            this.#svgScreenCTM = null;
            this.#svgBoundingRect = null;
        }
    }

    _getCoordsByElement(element) {

        let x, y;

        switch(true){
            case element instanceof SVGCircleElement:
            case element instanceof SVGEllipseElement: {
                x = element.cx.baseVal.value;
                y = element.cy.baseVal.value;
                break;
            }
            case element instanceof SVGLineElement: {
                x = element.x1.baseVal.value;
                y = element.y1.baseVal.value;
                break;
            }
            default:{
                x = element.x?.baseVal.value;
                y = element.y?.baseVal.value;    
            }
        }

        return { x, y };
    }


    toSVGCoords(params = {}) {

        this.#svgScreenCTM ??= this.#svg.getScreenCTM();//Fallback to screen coordinates if no transform matrix is set

        const {x = 0, y = 0} = params;

        const point = this.#svgPoint ?? this.#svg.createSVGPoint();
        point.x = x;
        point.y = y;

        const transformedPoint = point.matrixTransform(this.#svgScreenCTM.inverse());

        return { 
            x: Math.round(transformedPoint.x), 
            y: Math.round(transformedPoint.y) 
        };
    }

    toClientCoords(params = {}) {

        this.#svgScreenCTM ??= this.#svg.getScreenCTM();//Fallback to screen coordinates if no transform matrix is set

        const { x = 0, y = 0 } = params;

        const point = this.#svgPoint ?? this.#svg.createSVGPoint();
        point.x = x;
        point.y = y;
        
        const transformedPoint = point.matrixTransform(this.#svgScreenCTM);

        return { 
            x: transformedPoint.x, 
            y: transformedPoint.y 
        };
    }

    toOffsetCoords(params = {}){

        this.#svgBoundingRect ??= this.#svg.getBoundingClientRect();
        
        const {x = 0, y = 0} = params;
        const { left, top } = this.#svgBoundingRect;
        
        return { x: x - left, y: y - top };
    }
}

export default DragHandler;