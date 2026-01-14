"use client";
import { cn } from "@/utils/cn";
import React, { useEffect, useRef, useCallback, useMemo } from "react";
import { createNoise3D } from "simplex-noise";

export const WavyBackground = ({
  children,
  className,
  containerClassName,
  colors,
  waveWidth,
  backgroundFill,
  blur = 10,
  speed = "fast",
  waveOpacity = 0.5,
  ...props
}: {
  children?: any;
  className?: string;
  containerClassName?: string;
  colors?: string[];
  waveWidth?: number;
  backgroundFill?: string;
  blur?: number;
  speed?: "slow" | "fast";
  waveOpacity?: number;
  [key: string]: any;
}) => {
  const noise = createNoise3D();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationIdRef = useRef<number | null>(null);
  const stateRef = useRef({
    w: 0,
    h: 0,
    nt: 0,
    i: 0,
    x: 0,
    ctx: null as any,
    canvas: null as any,
  });

  const getSpeed = useCallback(() => {
    switch (speed) {
      case "slow":
        return 0.001;
      case "fast":
        return 0.002;
      default:
        return 0.001;
    }
  }, [speed]);

  const waveColors = useMemo(
    () => colors ?? [
      "#38bdf8",
      "#818cf8",
      "#c084fc",
      "#e879f9",
      "#22d3ee",
    ],
    [colors]
  );

  const drawWave = useCallback((n: number) => {
    const state = stateRef.current;
    state.nt += getSpeed();
    for (state.i = 0; state.i < n; state.i++) {
      state.ctx.beginPath();
      state.ctx.lineWidth = waveWidth || 50;
      state.ctx.strokeStyle = waveColors[state.i % waveColors.length];
      for (state.x = 0; state.x < state.w; state.x += 5) {
        var y = noise(state.x / 800, 0.3 * state.i, state.nt) * 100;
        state.ctx.lineTo(state.x, y + state.h * 0.5);
      }
      state.ctx.stroke();
      state.ctx.closePath();
    }
  }, [waveWidth, waveColors, noise, getSpeed]);

  const render = useCallback(() => {
    const state = stateRef.current;
    state.ctx.fillStyle = backgroundFill || "black";
    state.ctx.globalAlpha = waveOpacity || 0.5;
    state.ctx.fillRect(0, 0, state.w, state.h);
    drawWave(5);
    animationIdRef.current = requestAnimationFrame(render);
  }, [backgroundFill, waveOpacity, drawWave]);

  const init = useCallback(() => {
    const state = stateRef.current;
    state.canvas = canvasRef.current;
    state.ctx = state.canvas.getContext("2d");
    state.w = state.ctx.canvas.width = window.innerWidth;
    state.h = state.ctx.canvas.height = window.innerHeight;
    state.ctx.filter = `blur(${blur}px)`;
    state.nt = 0;
    window.onresize = function () {
      state.w = state.ctx.canvas.width = window.innerWidth;
      state.h = state.ctx.canvas.height = window.innerHeight;
      state.ctx.filter = `blur(${blur}px)`;
    };
    render();
  }, [blur, render]);

  useEffect(() => {
    init();
    return () => {
      if (animationIdRef.current !== null) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [init]);

  return (
    <div
      className={cn(
        "h-screen flex flex-col items-center justify-center",
        containerClassName
      )}
    >
      <canvas
        className="absolute inset-0 z-0"
        ref={canvasRef}
        id="canvas"
      ></canvas>
      <div className={cn("relative z-10", className)} {...props}>
        {children}
      </div>
    </div>
  );
};
