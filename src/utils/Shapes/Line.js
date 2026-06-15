

export class Line {

    #root = null;

    constructor(params = {}){

        const { points = [], id = null } = params;

        this.id = id;
        this.type = 'L';

        this.points = [];
        
        for(let i = 0; i < points.length; i++){

            const point = {
                id: this.id,
                x: points[i].x,
                y: points[i].y,
                className: ['point', 'draggable'],
                dataset: {
                    'shapeId': this.id,
                    'pointIndex': i
                }
            };
            
            switch (i) {
                case 0: {
                    point.className.push('start-point');
                    point.dataset['type'] = 'start';
                    point.type = 'start';
                    break;
                }
                case points.length - 1: {
                    point.className.push('end-point');
                    point.dataset['type'] = 'end';
                    point.type = 'end';
                    break;
                }
                default: {
                    point.className.push('anchor-point');
                    point.dataset['type'] = 'anchor';
                    point.type = 'anchor';
                    break;
                }
            }
            
            this.points.push(point);
        }
    }

    render(){
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.classList.add('bezier-curve');
        g.dataset.type = this.type;
        g.dataset.id = this.id;

        //DRAW THE CURVE
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', this.getD());
        path.classList.add('curve');

        const points = [];

        for(let i = 0; i < this.points.length; i++){

            const point = this.points[i];

            //DRAW POINTS
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

            circle.setAttribute('cx', point.x);
            circle.setAttribute('cy', point.y);
            circle.setAttribute('r', 5);

            Object.assign(circle.dataset, point.dataset);
            circle.classList.add(...point.className);

            points.push(circle);
        }

        g.append(path, ...points);

        this.#root = g;

        return g;
    }
    updatePoint(params = {}){

        const { index, x, y} = params;

        if(!this.#root){
            throw new Error('Cannot update point before rendering the curve, call render() first');
        }
        if(index == null || x == null || y == null){
            throw new Error('Invalid params: index, x, and y are required');
        }
        if(index < 0 || index >= this.points.length){
            throw new Error(`Index out of bounds: index must be between 0 and ${this.points.length - 1}`);
        }

        const point = this.points[index];
        point.x = x;
        point.y = y;

        //UPDATE POINT
        const $point = this.#root.querySelector(`circle[data-point-index="${index}"]`);
        $point.setAttribute('cx', x);
        $point.setAttribute('cy', y);

        //UPDATE PATH
        const $path = this.#root.querySelector('path');
        $path.setAttribute('d', this.getD());
    }

    getD(){
        const [m, l, ...rest] = this.points;
        const result = [
            `M ${m.x} ${m.y} L ${l.x} ${l.y}`,
        ];

        for(const point of rest) result.push(`${point.x} ${point.y}`);

        return result.join(', ');
    }
}

export default Line;