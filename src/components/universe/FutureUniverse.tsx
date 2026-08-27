"use client";

import React, { startTransition, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Maximize2, Minimize2, Plus, Minus, Crosshair, X, ArrowRight, GitBranch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Meter, Tag, Kicker } from "@/components/ui/primitives";
import { HumanFigure } from "@/components/fx/HumanFigure";
import { useSession } from "@/lib/store";
import type { Universe, UniverseNode } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Camera {
  x: number;
  y: number;
  zoom: number;
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function FutureUniverse({ initialFocus }: { initialFocus?: string }) {
  const router = useRouter();
  const session = useSession((s) => s.session);
  const loadDemo = useSession((s) => s.loadDemo);
  const visit = useSession((s) => s.visit);

  const universe = session?.universe ?? null;
  const futures = session?.futures ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(initialFocus ?? null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [camera, setCamera] = useState<Camera>({ x: 750, y: 420, zoom: 1.05 });
  const [dragging, setDragging] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [notLoaded, setNotLoaded] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 1200, h: 800 });

  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ sx: 0, sy: 0, cx: 0, cy: 0, moved: false });
  const camRef = useRef(camera);
  const sizeRef = useRef(size);

  useEffect(() => {
    camRef.current = camera;
  }, [camera]);

  useEffect(() => {
    sizeRef.current = size;
  }, [size]);

  // watch the container for real viewport geometry (no ref reads during render)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // page guard: ensure a session exists (demo fallback), then fit the view
  useEffect(() => {
    if (!session) {
      startTransition(() => {
        loadDemo();
        setNotLoaded(true);
      });
      return;
    }
    startTransition(() => setNotLoaded(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session === null]);

  const extent = useMemo(() => {
    if (!universe) return { minX: -600, minY: -600, maxX: 600, maxY: 600 };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const n of universe.nodes) {
      minX = Math.min(minX, n.x); maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y); maxY = Math.max(maxY, n.y);
    }
    return { minX: minX - 200, minY: minY - 220, maxX: maxX + 200, maxY: maxY + 220 };
  }, [universe]);

  const animateCamera = (target: Camera) => {
    const start = { ...camRef.current };
    const startT = performance.now();
    const dur = 950;
    const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const tick = (now: number) => {
      const p = clamp((now - startT) / dur, 0, 1);
      const e = ease(p);
      setCamera({
        x: start.x + (target.x - start.x) * e,
        y: start.y + (target.y - start.y) * e,
        zoom: start.zoom + (target.zoom - start.zoom) * e,
      });
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const flyTo = (node: { x: number; y: number }, zoom = 1.35) => {
    const { w, h } = sizeRef.current;
    animateCamera({ x: w / 2 - node.x * zoom, y: h / 2 - node.y * zoom, zoom });
  };

  const centerCamera = () => {
    const ext = extent;
    const { w, h } = sizeRef.current;
    const zoom = clamp(Math.min(w / (ext.maxX - ext.minX), h / (ext.maxY - ext.minY), 1.2), 0.4, 1.4);
    setCamera({ x: w / 2, y: h / 2, zoom });
  };

  // fit the view once a session exists
  useEffect(() => {
    if (!session) return;
    startTransition(() => centerCamera());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session === null]);

  // focus a specific future if one was requested via ?focus=
  useEffect(() => {
    if (initialFocus && universe) {
      const node = universe.nodes.find((n) => n.id === initialFocus);
      if (node) flyTo(node, 1.7);
      startTransition(() => setSelectedId(initialFocus));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [universe]);

  const resetCamera = () => {
    centerCamera();
    setSelectedId(null);
  };

  const zoomBy = (factor: number, cx?: number, cy?: number) => {
    const { w, h } = sizeRef.current;
    const pcx = cx ?? w / 2;
    const pcy = cy ?? h / 2;
    const next = clamp(camRef.current.zoom * factor, 0.35, 2.8);
    const k = next / camRef.current.zoom;
    setCamera({
      x: pcx - (pcx - camRef.current.x) * k,
      y: pcy - (pcy - camRef.current.y) * k,
      zoom: next,
    });
  };

  const beginDrag = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("[data-stop-drag]")) return;
    dragRef.current = { sx: e.clientX, sy: e.clientY, cx: camRef.current.x, cy: camRef.current.y, moved: false };
    setDragging(true);
  };
  const moveDrag = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragRef.current.sx;
    const dy = e.clientY - dragRef.current.sy;
    if (Math.abs(dx) + Math.abs(dy) > 3) dragRef.current.moved = true;
    if (dragRef.current.moved) {
      setCamera({ ...camRef.current, x: dragRef.current.cx + dx, y: dragRef.current.cy + dy });
    }
  };
  const endDrag = () => setDragging(false);

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    zoomBy(e.deltaY > 0 ? 0.9 : 1.1, e.clientX - rect.left, e.clientY - rect.top);
  };

  const selected = futures.find((f) => f.id === selectedId);

  const onNodeClick = (node: UniverseNode) => {
    if (node.kind === "current") {
      setSelectedId(null);
      return;
    }
    flyTo(node, 1.55);
    setSelectedId(node.id);
    visit(node.id);
  };

  const enterFuture = () => {
    if (!selected) return;
    router.push(`/future/${selected.id}`);
  };

  const viewBoxW = size.w;
  const viewBoxH = size.h;

  const minimap = useMemo(() => {
    const ext = extent;
    const mw = 176, mh = 176;
    const s = Math.min(mw / (ext.maxX - ext.minX), mh / (ext.maxY - ext.minY)) * 0.74;
    const ox = (mw - (ext.maxX - ext.minX) * s) / 2 - ext.minX * s;
    const oy = (mh - (ext.maxY - ext.minY) * s) / 2 - ext.minY * s;
    return {
      s, ox, oy,
      vp: { x: camera.x * s + ox, y: camera.y * s + oy, w: size.w * s / camera.zoom, h: size.h * s / camera.zoom },
    };
  }, [extent, camera, size]);

  return (
    <main
      ref={containerRef}
      className={cn(
        "relative overflow-hidden bg-void",
        fullscreen ? "fixed inset-0 z-40" : "min-h-[640px]"
      )}
      onPointerDown={beginDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      onWheel={onWheel}
      role="application"
      aria-label="Your Future Universe — zoom, pan and click a future to inspect it"
    >
      <div className="absolute inset-0" style={{ background: "radial-gradient(1100px 700px at 50% 40%, rgba(124,195,232,0.07), transparent 62%)" }} aria-hidden />

      {/* head-up label */}
      <div className="pointer-events-none absolute left-5 top-5 z-20" data-stop-drag>
        <Kicker>Your Future Universe</Kicker>
        <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          THE POSSIBLE VERSIONS OF YOU
        </h1>
        <p className="mt-1 hidden max-w-xs text-[11px] leading-relaxed text-faint sm:block">
          Zoom · pan · click any future. Each node is a branch under different assumptions.
        </p>
      </div>

      <svg
        className="absolute inset-0 h-full w-full touch-none cursor-grab active:cursor-grabbing"
        viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <radialGradient id="fy-node-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#fff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.zoom})`}>
          {universe && (
            <>
              <g>
                {universe.edges.map((edge) => {
                  const from = universe.nodes.find((n) => n.id === edge.from);
                  const to = universe.nodes.find((n) => n.id === edge.to);
                  if (!from || !to) return null;
                  const hot = selectedId === to.id || hoverId === to.id;
                  const mx = (from.x + to.x) / 2;
                  const my = (from.y + to.y) / 2;
                  const color = edge.kind === "primary" ? "#7cc3e8" : "#8a93a9";
                  return (
                    <g key={edge.id}>
                      <path
                        d={`M${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`}
                        fill="none"
                        stroke={color}
                        strokeWidth={(hot ? 1.9 : 1.1) / camera.zoom}
                        strokeDasharray="1 10"
                        strokeLinecap="round"
                        opacity={hot ? 0.9 : 0.22}
                        style={{ transition: "opacity .3s" }}
                      />
                      {edge.label && (
                        <text
                          x={mx}
                          y={my - 8 / camera.zoom}
                          fill="#8a93a9"
                          fontSize={11 / camera.zoom}
                          textAnchor="middle"
                          opacity={hoverId === to.id ? 0.9 : 0}
                          style={{ transition: "opacity .3s" }}
                        >
                          {edge.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>

              {universe.nodes.map((node) => {
                const isSelected = selectedId === node.id;
                const isHover = hoverId === node.id;
                const active = isSelected || isHover;
                const current = node.kind === "current";
                const r = current ? 42 : 24;
                const scale = active ? 1.16 : current ? 1.02 : 1;
                return (
                  <UniverseNodeGlyph
                    key={node.id}
                    node={node}
                    r={r}
                    scale={scale}
                    zoom={camera.zoom}
                    active={active}
                    current={current}
                    onHover={(v) => setHoverId(v)}
                    onClick={() => onNodeClick(node)}
                  />
                );
              })}

              {selected && (
                <g transform={`translate(${camera.x + selectedNodeXY(universe, selected.id)[0] * camera.zoom} ${camera.y + selectedNodeXY(universe, selected.id)[1] * camera.zoom})`}>
                  <circle r={32} fill="none" stroke={selected.color} strokeWidth={1.3}>
                    <animate attributeName="r" values="24;44" dur="2.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0" dur="2.2s" repeatCount="indefinite" />
                  </circle>
                </g>
              )}
            </>
          )}
        </g>
      </svg>

      {/* minimap */}
      <div className="pointer-events-none absolute bottom-5 right-5 z-20 hidden rounded-lg border border-line bg-abyss/80 p-2 backdrop-blur-md lg:block" aria-hidden data-stop-drag>
        <svg width="176" height="176" viewBox="0 0 176 176">
          {universe?.nodes.map((n) => {
            const m = { x: n.x * minimap.s + minimap.ox, y: n.y * minimap.s + minimap.oy };
            const on = n.id === selectedId;
            return <circle key={n.id} cx={m.x} cy={m.y} r={n.kind === "current" ? 5 : on ? 4.5 : 3} fill={n.color} opacity={on ? 1 : 0.7} />;
          })}
          <rect x={minimap.vp.x} y={minimap.vp.y} width={minimap.vp.w} height={minimap.vp.h} fill="none" stroke="#7cc3e8" strokeWidth="1" opacity="0.75" />
        </svg>
      </div>

      {/* controls */}
      <div className="absolute bottom-5 left-5 z-20 flex flex-col gap-1.5" data-stop-drag>
        <ToolBtn label="Zoom in" onClick={() => zoomBy(1.35)}><Plus className="size-4" /></ToolBtn>
        <ToolBtn label="Zoom out" onClick={() => zoomBy(0.74)}><Minus className="size-4" /></ToolBtn>
        <ToolBtn label="Reset view" onClick={() => { resetCamera(); setSelectedId(null); }}><Crosshair className="size-4" /></ToolBtn>
        <ToolBtn label="Toggle fullscreen" onClick={() => setFullscreen(!fullscreen)}>
          {fullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
        </ToolBtn>
      </div>

      {/* legend */}
      <div className="pointer-events-none absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 gap-5 rounded-full border border-line bg-abyss/70 px-5 py-2 backdrop-blur-md md:flex" aria-hidden>
        <LegendDot color="#e4e9f4" label="Current" />
        <LegendDot color="#a48bf2" label="Future" />
        <LegendDot color="#e2b877" label="Branch" />
        <LegendDot color="#7ecf92" label="What-if" />
      </div>

      {/* selected future card */}
      <AnimatePresence>
        {selected && (
          <motion.aside
            key="card"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.3, 1] }}
            className="absolute bottom-5 left-1/2 z-30 w-[min(430px,calc(100vw-24px))] -translate-x-1/2 rounded-2xl border bg-panel/90 p-5 backdrop-blur-xl sm:left-auto sm:right-5 sm:translate-x-0 lg:right-[210px]"
            style={{ borderColor: `${selected.color}44`, boxShadow: `0 0 70px -24px ${selected.color}` }}
            role="dialog"
            aria-label={selected.title}
            data-stop-drag
          >
            <button onClick={() => setSelectedId(null)} className="absolute right-3 top-3 text-faint transition-colors hover:text-ink" aria-label="Close card">
              <X className="size-4" />
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <Tag color={selected.color}>
                {selected.whatIf ? "SIMULATED SCENARIO" : selected.branch ? "DECISION BRANCH" : "POSSIBLE FUTURE"}
              </Tag>
              <Tag>{selected.eraYear}</Tag>
            </div>
            <h3 className="mt-3 font-display text-2xl font-semibold leading-tight text-ink">{selected.title}</h3>
            <p className="mt-1 text-xs text-mist">{selected.role} · {selected.location}</p>
            <p className="mt-3 hidden text-xs leading-relaxed text-ink-dim line-clamp-3 sm:block">{selected.narrative}</p>
            <div className="mt-4 space-y-1.5">
              <Meter value={selected.indicators.risk} color="#d47171" label="Risk" size="sm" />
              <Meter value={selected.indicators.freedom} color={selected.color} label="Freedom" size="sm" />
              <Meter value={selected.indicators.stability} color="#98a1b7" label="Stability" size="sm" />
            </div>
            {selected.branch && (
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-decision">
                <GitBranch className="size-3.5" /> Branch at {selected.branch.year}: {selected.branch.decisionLabel}
              </p>
            )}
            <div className="mt-5 grid gap-2">
              <Button onClick={enterFuture} className="w-full">
                ENTER FUTURE <ArrowRight className="size-4" />
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* loading */}
      {notLoaded && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-void">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-line-strong border-t-future" role="status" aria-label="Loading" />
          <p className="text-[11px] tracking-[0.3em] text-faint">CONSTRUCTING YOUR UNIVERSE</p>
        </div>
      )}
    </main>
  );
}

function selectedNodeXY(u: Universe, id: string): [number, number] {
  const n = u.nodes.find((x) => x.id === id);
  return n ? [n.x, n.y] : [0, 0];
}

function ToolBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="rounded-lg border border-line bg-abyss/80 p-2.5 text-mist backdrop-blur-md transition-colors hover:text-ink" aria-label={label} title={label}>
      {children}
    </button>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[10px] tracking-widest text-mist">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} /> {label.toUpperCase()}
    </span>
  );
}

interface NodeProps {
  node: UniverseNode;
  r: number;
  scale: number;
  zoom: number;
  active: boolean;
  current: boolean;
  onHover: (id: string | null) => void;
  onClick: () => void;
}

function UniverseNodeGlyph({ node, r, scale, zoom, active, current, onHover, onClick }: NodeProps) {
  const labelY = r + 30 / zoom;
  return (
    <g
      transform={`translate(${node.x} ${node.y})`}
      onPointerEnter={() => onHover(node.id)}
      onPointerLeave={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{ cursor: "pointer" }}
      role="button"
      aria-label={`${node.label}${node.sublabel ? ` — ${node.sublabel}` : ""}`}
    >
      <g style={{ transform: `scale(${scale})`, transformOrigin: "center", transition: "transform .25s" }}>
        {current ? (
          <>
            <circle r={r * 1.5} fill="url(#fy-node-glow)" opacity={active ? 0.95 : 0.45} />
            <circle r={r + 8} fill="none" stroke={node.color} strokeWidth={1} opacity={0.35} />
            <circle r={r + 16} fill="none" stroke={node.color} strokeWidth={0.6} strokeDasharray="2 8" opacity={0.22} />
            <circle r={r + 30} fill="none" stroke={node.color} strokeWidth={0.5} opacity={0.12}>
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="40s" repeatCount="indefinite" />
            </circle>
            <HumanFigure size={r * 1.6} color={node.color} animate={active} className="pointer-events-none" />
          </>
        ) : (
          <>
            <circle r={r * 1.45} fill="url(#fy-node-glow)" opacity={active ? 0.9 : 0.4} />
            <circle r={r} fill="rgba(5,6,10,0.72)" stroke={node.color} strokeWidth={active ? 1.6 : 1} />
            <circle r={r} fill="none" stroke={node.color} strokeWidth={0.5} strokeDasharray="3 7" opacity={active ? 0.9 : 0.35}>
              {active && <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="7s" repeatCount="indefinite" />}
            </circle>
            <text
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={13}
              fill={active ? "#fff" : node.color}
              opacity={0.9}
              style={{ transition: "fill .25s" }}
            >
              {node.kind === "whatif" ? "✦" : node.kind === "branch" ? "⤳" : "✳"}
            </text>
          </>
        )}
      </g>
      <text
        x={0}
        y={labelY}
        textAnchor="middle"
        fill={active ? "#e9ecf4" : "#b9c0d1"}
        fontSize={(current ? 13.5 : 12) / zoom + (current ? 0 : 1)}
        fontWeight={600}
        letterSpacing={1.2}
        style={{ pointerEvents: "none", transition: "fill .2s" }}
      >
        {node.label}
      </text>
      {node.sublabel && (
        <text x={0} y={labelY + 15 / zoom} textAnchor="middle" fill="#8a93a9" fontSize={10 / zoom + 0.5} letterSpacing={0.6} style={{ pointerEvents: "none" }}>
          {String(node.sublabel).toUpperCase()}
        </text>
      )}
    </g>
  );
}