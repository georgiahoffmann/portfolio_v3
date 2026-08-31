import { Sirene } from './Sirene.jsx';

// figma node: 109:31417 panico_button (1 variants)
const __venc = (v) => String(v).replace(/[%|=]/g, encodeURIComponent);
const __vkey = (p) => "property1=" + __venc(p.property1);

export function PanicoButton(_p = {}) {
  const props = { ..._p, property1: _p.property1 ?? "panico_on" };
  const __body0 = () => (
    <div className={props.className} style={{
      width: 198,
      height: 198,
      position: "relative",
      ...props.style,
    }}>
      <div style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 198,
        height: 198,
      }}>
        <div style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: "matrix(0,1,1,0,11,11)",
          transformOrigin: "0 0",
          width: 175.043,
          height: 175.043,
          overflow: "hidden",
          borderRadius: 235.4542236328125,
          backgroundColor: "var(--alert-error)",
          display: "flex",
          flexDirection: "row",
          gap: 88.29534149169922,
          padding: "17.217px 17.217px 17.217px 17.217px",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "nowrap",
          boxSizing: "border-box",
        }}>
          <div style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 1103.691650390625,
            display: "flex",
            flexDirection: "row",
            gap: 16.74184226989746,
            padding: "29.298px 29.298px 29.298px 29.298px",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "nowrap",
            boxSizing: "border-box",
            flexGrow: 1,
            alignSelf: "stretch",
          }}>
            <div style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 50.226,
                height: 50.226,
                transform: "matrix(0,1,1,0,45.192,45.192)",
                transformOrigin: "0 0",
                color: "var(--accent-red-light)",
              }}>{props.icon1 ?? <Sirene style={{ transform: "scale(3.139, 3.139)", transformOrigin: "0 0" }} />}</div>
          </div>
        </div>
      </div>
    </div>
  );
  const __impls = {
    // figma: Property 1=panico_off
    "property1=panico_off": __body0,
  };
  return (__impls[__vkey(props)] ?? __body0)();
}
export default PanicoButton;
