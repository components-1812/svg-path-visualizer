

export class Cubic {

    #root = null;

    constructor(params = {}){

        const { points = [], id = null } = params;

        if(points.length % 3 !== 1){
            throw new Error('Invalid points array');
        }

        this.id = id;
        this.type = 'C';

        this.points = [];
        
        for(let i = 0; i < points.length; i++){

            const point = {
                x: points[i].x,
                y: points[i].y,
                className: ['point', 'draggable'],
                dataset: {
                    'shapeId': this.id,
                    'pointIndex': i
                }
            };
            
            // START
            if(i === 0){
                point.className.push('start-point');
                point.dataset['type'] = 'start';
                point.type = 'start';
            }
            
            // END
            if(i === points.length - 1){
                point.className.push('end-point');
                point.dataset['type'] = 'end';
                point.type = 'end';
            }

            const pos = (i - 1) % 3;

            // CONTROL 1 / CONTROL 2
            if(pos === 0 || pos === 1){
                point.className.push('control-point');
                point.dataset['type'] = 'control';
                point.type = `control-${pos + 1}`;
            }

            // ANCHOR
            if(pos === 2){
                point.className.push('anchor-point');
                point.dataset['type'] = 'anchor';
                point.type = 'anchor';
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
        const guides = [];

        for(let i = 0; i < this.points.length; i++){

            const point = this.points[i];

            // DRAW GUIDES
            if(point.type.startsWith('control')){
                const guide = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                guide.setAttribute('x1', point.x);
                guide.setAttribute('y1', point.y);

                if(point.type === 'control-1'){
                    guide.setAttribute('x2',  this.points[i - 1].x);
                    guide.setAttribute('y2', this.points[i - 1].y);
                    guide.dataset['points'] = [i - 1, i].join(' ');
                }
                if(point.type === 'control-2'){
                    guide.setAttribute('x2',  this.points[i + 1].x);
                    guide.setAttribute('y2', this.points[i + 1].y);
                    guide.dataset['points'] = [i, i + 1].join(' ')
                }

                guide.classList.add('guide', `guide-${point.type}`);
                guide.dataset['index'] = i;
                guides.push(guide);
            }
            
            //DRAW POINTS
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');

            circle.setAttribute('cx', point.x);
            circle.setAttribute('cy', point.y);
            circle.setAttribute('r', 5);

            Object.assign(circle.dataset, point.dataset);
            circle.classList.add(...point.className);

            points.push(circle);
        }

        g.append(path, ...guides, ...points);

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

        //UPDATE GUIDES
        const $guides = this.#root.querySelectorAll(`line[data-points~="${index}"]`);

        for(const $guide of $guides){
            
            const [i1, i2] = $guide.dataset.points.split(' ').map(Number);
            
            const p1 = this.points[i1];
            const p2 = this.points[i2];

            $guide.setAttribute('x1', p1.x);
            $guide.setAttribute('y1', p1.y);

            $guide.setAttribute('x2', p2.x);
            $guide.setAttribute('y2', p2.y);
        }

        //UPDATE PATH
        const $path = this.#root.querySelector('path');
        $path.setAttribute('d', this.getD());
    }

    getD(){
        const [m, c1, ...rest] = this.points;
        const result = [
            `M ${m.x} ${m.y} C ${c1.x} ${c1.y}`,
        ];

        for(const point of rest) result.push(`${point.x} ${point.y}`);

        return result.join(', ');
    }
}

export default Cubic;