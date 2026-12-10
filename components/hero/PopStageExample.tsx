import { PopLayer } from "./PopLayer";
import { PopStage } from "./PopStage";

export function PopStageExample() {
  return (
    <PopStage className="mx-auto aspect-[4/3] w-full max-w-md">
      <PopLayer depth={-100} delay={0} width="66%" position={{ top: "12%", left: "12%" }} parallax={0.25}>
        <div className="aspect-[4/3] rounded-3xl bg-rose-200" />
      </PopLayer>
      <PopLayer depth={-25} delay={0.15} width="46%" position={{ top: "28%", left: "38%" }} parallax={0.25}>
        <div className="aspect-square rounded-3xl bg-amber-400" />
      </PopLayer>
      <PopLayer depth={65} delay={0.3} width="33%" position={{ top: "48%", left: "24%" }} parallax={0.25}>
        <div className="aspect-square rounded-3xl bg-rose-800" />
      </PopLayer>
    </PopStage>
  );
}
