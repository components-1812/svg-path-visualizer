

export class PointsDragHandler {

    static defaults = {
        enabled: true,
        gridSize: 10,
        snap: true,
        snapDistance: 5,
        clampToViewBox: true,
    }

    #svg = null;
    #enabled = false;
    #currentCircle = null;
    #abortController = null;
    #viewBox = null;


    constructor(svg, options = {}){

        const config = Object.assign({}, PointsDragHandler.defaults, options);
 
        this.#svg = svg;
        this.#viewBox = svg.viewBox.baseVal;

        this.#enabled = config.enabled;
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
        this.#currentCircle = null;
    }


    _startDrag(e){

        if(this.#enabled && e.target.matches('circle.point.draggable')) {

            e.preventDefault();
                
            this.#currentCircle = e.target;
            this.#currentCircle.setPointerCapture(e.pointerId);
        }
    }
    _dragging(e){

        if(this.#enabled && this.#currentCircle && this.#currentCircle === e.target) {
            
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

            this.#currentCircle.setAttribute('cx', cx);
            this.#currentCircle.setAttribute('cy', cy);

            this.#svg.dispatchEvent(new CustomEvent('dragging-point', {
                bubbles: true,
                composed: true,
                detail: {
                    point: this.#currentCircle,
                    x: cx,
                    y: cy,
                }
            }));
        }
    }
    _endDrag(e){

        if(this.#currentCircle && this.#currentCircle === e.target) {

            this.#currentCircle.releasePointerCapture(e.pointerId);
            this.#currentCircle = null;
        }
    }


    toSVGCoords(params = {}) {

        const {x = 0, y = 0} = params;

        const point = this.#svg.createSVGPoint();
        point.x = x;
        point.y = y;

        const transformedPoint = point.matrixTransform(this.#svg.getScreenCTM().inverse());

        return { 
            x: Math.round(transformedPoint.x), 
            y: Math.round(transformedPoint.y) 
        };
    }
}

export default PointsDragHandler;