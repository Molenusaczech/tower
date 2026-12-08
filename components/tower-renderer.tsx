"use client";

import { useEffect, useRef, useState } from "react";
import type p5 from "p5";
import TowerQR from "./tower-qr";
import { createClient } from "@/lib/supabase/client";
import type { BrickEtching, Point } from "@/types/etching";

type Brick = { id: number; data: BrickEtching; created_by?: string };
type Props = { towerId: number };
type MappingPoint = [number, number];
// Start with a centered 9:16 mapping quad, while retaining the full canvas
// around it so operators can drag its corners into the black side bars.
const DEFAULT_POINTS: MappingPoint[] = [[.21875,.08],[.78125,.08],[.78125,.92],[.21875,.92]];

export default function TowerRenderer({ towerId }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const p5Ref = useRef<p5 | null>(null);
  const bricksRef = useRef<Brick[]>([]);
  const pointsRef = useRef<MappingPoint[]>(DEFAULT_POINTS.map((p) => [...p] as MappingPoint));
  const editRef = useRef(false);
  const [count, setCount] = useState(0);
  const [mapping, setMapping] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const refresh = async () => {
      const { data } = await supabase.from("bricks").select("id,data,created_by").eq("tower_id", towerId).order("created_at", { ascending: true });
      if (!active || !data) return;
      bricksRef.current = data.filter((row) => row.data && typeof row.data === "object").map((row) => ({ id: row.id, data: row.data as BrickEtching, created_by: row.created_by }));
      setCount(bricksRef.current.length);
      p5Ref.current?.redraw();
    };
    void refresh();
    const channel = supabase.channel(`tower-bricks-${towerId}`).on("postgres_changes", { event: "*", schema: "public", table: "bricks", filter: `tower_id=eq.${towerId}` }, () => void refresh()).subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, [towerId]);

  useEffect(() => {
    let mounted = true;
    try { const saved = localStorage.getItem(`tower-mapping-${towerId}`); if (saved) pointsRef.current = JSON.parse(saved); } catch { /* use defaults */ }
    void import("p5").then(({ default: P5 }) => {
      if (!mounted || !hostRef.current) return;
      const sketch = (p: p5) => {
        const point = (index: number) => [pointsRef.current[index][0] * p.width, pointsRef.current[index][1] * p.height] as const;
        const mapped = (x: number, y: number) => {
          const [a,b,c,d] = pointsRef.current;
          const u = x, v = y;
          return [(a[0]*(1-u)*(1-v)+b[0]*u*(1-v)+c[0]*u*v+d[0]*(1-u)*v)*p.width,(a[1]*(1-u)*(1-v)+b[1]*u*(1-v)+c[1]*u*v+d[1]*(1-u)*v)*p.height] as const;
        };
        const drawLine = (a: Point, b: Point, face: [number,number,number,number], color: string) => {
          p.stroke(color); p.strokeWeight(Math.max(2, p.width / 550));
          p.line(...mapped(face[0]+a[0]*face[2], face[1]+a[1]*face[3]), ...mapped(face[0]+b[0]*face[2], face[1]+b[1]*face[3]));
        };
        const canvasSize = () => ({ width: hostRef.current!.clientWidth, height: hostRef.current!.clientHeight });
        p.setup = () => { const size = canvasSize(); p.createCanvas(size.width, size.height); p.pixelDensity(1); p.noLoop(); };
        p.draw = () => {
          p.background("#000000");
          const list = bricksRef.current; 
          //const cols = Math.max(2, Math.ceil(Math.sqrt(list.length || 1) * 1.4)); 
          const cols = 4;
          const rows = Math.max(1, Math.ceil((list.length || 1) / cols));
          const gapX = .008, gapY = .012;
          // BrickEtcher's face is 676×270, so preserve its ~2.5:1 ratio in
          // projected pixels, accounting for the mapping quad's dimensions.
          const brickW = (1-gapX*(cols+1))/cols;
          const [topLeft, topRight, bottomRight, bottomLeft] = pointsRef.current;
          const mappedWidth = (Math.hypot((topRight[0]-topLeft[0])*p.width,(topRight[1]-topLeft[1])*p.height)+Math.hypot((bottomRight[0]-bottomLeft[0])*p.width,(bottomRight[1]-bottomLeft[1])*p.height))/2;
          const mappedHeight = (Math.hypot((bottomLeft[0]-topLeft[0])*p.width,(bottomLeft[1]-topLeft[1])*p.height)+Math.hypot((bottomRight[0]-topRight[0])*p.width,(bottomRight[1]-topRight[1])*p.height))/2;
          const brickH = brickW * (mappedWidth / mappedHeight) * (270 / 676);
          list.forEach((brick, i) => {
            const row = Math.floor(i/cols), col = i%cols; const offset = row%2 ? brickW*.35 : 0;
            const x = gapX + col*brickW + offset, y = 1-gapY-(row+1)*brickH-row*gapY;
            const poly = [[x,y],[x+brickW*.92,y],[x+brickW*.92,y+brickH],[x,y+brickH]];
            p.fill(brick.data.brickColor || "#8a4b38"); p.noStroke(); p.beginShape(); poly.forEach(([u,v]) => p.vertex(...mapped(u,v))); p.endShape(p.CLOSE);
            p.stroke(brick.data.etchColor || "#f2dfbd"); p.strokeWeight(Math.max(2, p.width/550)); p.strokeCap(p.ROUND); p.strokeJoin(p.ROUND);
            const face: [number,number,number,number] = [x+.04*brickW,y+.14*brickH,brickW*.84,brickH*.72];
            (brick.data.strokes || []).forEach((stroke) => { if (stroke.length===1) { const a=stroke[0]; const q=mapped(face[0]+a[0]*face[2],face[1]+a[1]*face[3]); p.point(...q); } else for(let j=1;j<stroke.length;j++) drawLine(stroke[j-1],stroke[j],face,brick.data.etchColor || "#f2dfbd"); });
          });
          if (editRef.current) { p.noFill(); p.stroke("#53d8ff"); p.strokeWeight(2); p.beginShape(); pointsRef.current.forEach((_,i)=>p.vertex(...point(i))); p.endShape(p.CLOSE); pointsRef.current.forEach((_,i)=>{p.fill("#53d8ff");p.circle(...point(i),18);}); }
        };
        p.keyPressed = () => { if (p.key?.toLowerCase()==="m") { editRef.current=!editRef.current; setMapping(editRef.current); p.redraw(); } };
        p.mousePressed = (event: MouseEvent) => { if (!editRef.current || !(event.target instanceof HTMLCanvasElement)) return; let best=-1, dist=28; pointsRef.current.forEach((_,i)=>{const [x,y]=point(i);const d=p.dist(p.mouseX,p.mouseY,x,y);if(d<dist){dist=d;best=i;}}); if(best>=0) (p as p5 & { draggingPoint?: number }).draggingPoint=best; };
        p.mouseDragged = () => { const s=p as p5 & {draggingPoint?:number}; if(s.draggingPoint===undefined)return; pointsRef.current[s.draggingPoint]=[p.constrain(p.mouseX/p.width,0,1),p.constrain(p.mouseY/p.height,0,1)];p.redraw(); };
        p.mouseReleased = () => { const s=p as p5 & {draggingPoint?:number}; if(s.draggingPoint!==undefined){localStorage.setItem(`tower-mapping-${towerId}`,JSON.stringify(pointsRef.current));delete s.draggingPoint;} };
        const observer = new ResizeObserver(() => { if(hostRef.current){const size=canvasSize();if(p.width!==size.width||p.height!==size.height){p.resizeCanvas(size.width,size.height);p.redraw();}} }); observer.observe(hostRef.current!);
      };
      p5Ref.current = new P5(sketch, hostRef.current);
    });
    return () => { mounted=false;p5Ref.current?.remove();p5Ref.current=null; };
  }, [towerId]);

  return <div className="relative h-screen w-full overflow-hidden bg-black">
    <div ref={hostRef} className="h-full w-full [&_canvas]:block" />
    <TowerQR key={towerId} towerId={towerId} editing={mapping} />
  </div>;
}
