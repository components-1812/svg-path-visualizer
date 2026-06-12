import SVGBezierCurve from "./SVGBezierCurve.js";

try {
    const result = await import('./SVGBezierCurve.css', { 
        with: { type: 'css' }
    });

    const styles = result.default;

    SVGBezierCurve.define(null, { adopted: [styles] });
}
catch (error) {
    
    console.warn('Could not load styles for SVGBezierCurve:', error);

    SVGBezierCurve.define();
}

export default SVGBezierCurve;