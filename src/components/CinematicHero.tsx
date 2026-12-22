"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import {
  DEFAULT_ARTWORKS,
  HERO_COPY,
  NAV_LINKS,
  PRESETS_COPY,
  WEDDING_IMAGES,
  type ArtworkSpec,
} from "@/lib/constants";

const CARD_VERTEX_SHADER = `
uniform float uTime;
uniform float uSeed;
uniform float uBend;
uniform float uFlutter;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 pos = position;
  vec2 artUv = clamp((uv - 0.15) / 0.70, 0.0, 1.0);
  float nx = (artUv.x - 0.5) * 2.0;
  float ny = (artUv.y - 0.5) * 2.0;

  float cup = (nx * nx * 0.52 + ny * ny * 0.48) * uBend;
  float edgeWeight = smoothstep(0.0, 1.0, 1.0 - artUv.y * 0.65);
  float wave = sin(artUv.y * 3.4 + artUv.x * 1.8 + uTime * 2.2 + uSeed) * uFlutter * edgeWeight;
  float cornerCurl = (nx * ny) * uFlutter * 0.42;

  pos.z += cup + wave + cornerCurl;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const CARD_FRAGMENT_SHADER = `
uniform sampler2D uMap;
uniform float uOpacity;
uniform float uBlurStrength;
uniform float uBottomBlurMask;
uniform vec2 uBlurDir;
uniform float uChromatic;
uniform float uCornerRadius;
varying vec2 vUv;

float roundedBoxSDF(vec2 centerPos, vec2 size, float radius) {
  return length(max(abs(centerPos) - size + radius, 0.0)) - radius;
}

vec4 sampleArtwork(vec2 pUv, float cornerR) {
  vec2 artUv = (pUv - 0.15) / 0.70;
  if (artUv.x < 0.0 || artUv.x > 1.0 || artUv.y < 0.0 || artUv.y > 1.0) {
    return vec4(0.0);
  }
  vec2 centered = artUv - 0.5;
  float dist = roundedBoxSDF(centered, vec2(0.5), cornerR);
  float mask = 1.0 - smoothstep(-0.005, 0.005, dist);
  if (mask <= 0.001) {
    return vec4(0.0);
  }
  vec3 rgb = texture2D(uMap, clamp(artUv, 0.002, 0.998)).rgb;
  return vec4(rgb * mask, mask);
}

void main() {
  vec2 uv = vUv;
  if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

  vec2 artUv = (uv - 0.15) / 0.70;
  float trailGrad = smoothstep(0.92, 0.06, clamp(artUv.y, 0.0, 1.0));
  float gradFactor = mix(1.0, trailGrad, uBottomBlurMask);

  vec2 dir = normalize(uBlurDir + vec2(0.0001, 0.0));
  float blurSpan = uBlurStrength * gradFactor * 0.155;
  vec2 chromaVec = dir * (uChromatic * mix(0.22, 1.0, gradFactor) * 0.048);

  vec3 accumRGB = vec3(0.0);
  vec3 accumA = vec3(0.0);
  float totalWeight = 0.0;

  for (int i = -8; i <= 8; i++) {
    float fi = float(i) / 8.0;
    float w = 1.0 - abs(fi) * 0.45;
    vec2 baseOffset = dir * fi * blurSpan;

    vec4 sR = sampleArtwork(uv + baseOffset - chromaVec, uCornerRadius);
    vec4 sG = sampleArtwork(uv + baseOffset, uCornerRadius);
    vec4 sB = sampleArtwork(uv + baseOffset + chromaVec, uCornerRadius);

    float warmTint = smoothstep(0.0, -1.0, fi) * uChromatic * 0.42;
    float coolTint = smoothstep(0.0, 1.0, fi) * uChromatic * 0.42;

    accumRGB.r += sR.r * w * (1.0 + warmTint);
    accumRGB.g += sG.g * w * (1.0 + (warmTint + coolTint) * 0.22);
    accumRGB.b += sB.b * w * (1.0 + coolTint);

    accumA.r += sR.a * w;
    accumA.g += sG.a * w;
    accumA.b += sB.a * w;
    totalWeight += w;
  }

  vec3 chanA = accumA / totalWeight;
  float maxA = max(chanA.g, max(chanA.r, chanA.b));
  float finalAlpha = maxA * uOpacity;
  if (finalAlpha < 0.002) discard;

  vec3 straightRGB = vec3(
    chanA.r > 0.0005 ? (accumRGB.r / totalWeight) / chanA.r : 0.0,
    chanA.g > 0.0005 ? (accumRGB.g / totalWeight) / chanA.g : 0.0,
    chanA.b > 0.0005 ? (accumRGB.b / totalWeight) / chanA.b : 0.0
  );

  vec3 outCol = straightRGB * (chanA / max(maxA, 0.0001));
  gl_FragColor = vec4(outCol, finalAlpha);
}
`;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) * 0.5;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * 0.5;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function renderPosterCanvas(
  canvas: HTMLCanvasElement,
  spec: ArtworkSpec,
  img: HTMLImageElement | null,
  seed: number
) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#1C1917");
  grad.addColorStop(1, "#09090B");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (img && img.complete && img.naturalWidth > 0) {
    drawCoverImage(ctx, img, 0, 0, W, H);
    // Subtle dark cinematic vignette so hero text remains crisp
    const vignette = ctx.createLinearGradient(0, 0, 0, H);
    vignette.addColorStop(0, "rgba(10,10,10,0.28)");
    vignette.addColorStop(0.5, "rgba(10,10,10,0.10)");
    vignette.addColorStop(1, "rgba(10,10,10,0.38)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = "rgba(252,211,77,0.08)";
    ctx.beginPath();
    ctx.arc(W * (0.35 + (seed % 3) * 0.15), H * 0.48, 165, 0, Math.PI * 2);
    ctx.fill();
  }
}

function CharacterSweep({
  text,
  delay = 0,
  stagger = 0.025,
  duration = 0.26,
  active = true,
  className = "",
}: {
  text: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  active?: boolean;
  className?: string;
}) {
  const words = useMemo(() => text.split(" "), [text]);
  let runningCharIdx = 0;

  return (
    <span className={`inline-block ${className}`}>
      {words.map((word, wIdx) => {
        const chars = Array.from(word);
        const startCharIdx = runningCharIdx;
        runningCharIdx += chars.length + 1;
        return (
          <span
            key={`${wIdx}-${word}`}
            className={`inline-block whitespace-nowrap ${
              wIdx < words.length - 1 ? "mr-[0.26em]" : ""
            }`}
          >
            {chars.map((char, cIdx) => {
              const globalIdx = startCharIdx + cIdx;
              return (
                <motion.span
                  key={`${cIdx}-${char}`}
                  className="inline-block"
                  initial={{ opacity: 0, y: 4 }}
                  animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
                  transition={{
                    duration,
                    delay: active ? delay + globalIdx * stagger : 0,
                    ease: "easeOut",
                  }}
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

interface CinematicHeroProps {
  onScrollTo: (id: string) => void;
}

export default function CinematicHero({ onScrollTo }: CinematicHeroProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const tickRefs = useRef<(HTMLDivElement | null)[]>([]);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  });

  const navOpacity = useTransform(smoothScroll, [0.02, 0.14], [1, 0]);
  const navY = useTransform(smoothScroll, [0.02, 0.14], [0, -18]);
  const heroOpacity = useTransform(smoothScroll, [0.02, 0.16], [1, 0]);
  const heroScale = useTransform(smoothScroll, [0.02, 0.16], [1, 0.97]);
  const voidOpacity = useTransform(
    smoothScroll,
    [0.1, 0.25, 0.72, 0.85],
    [0, 1, 1, 0]
  );
  const splitPanelOpacity = useTransform(smoothScroll, [0.76, 0.84], [0, 1]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const totalCards = 32;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);

    let viewportIsMobile = width < 768;
    const updateCameraForAspect = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      viewportIsMobile = w < 768;
      const baseZ = 8.2;
      camera.aspect = aspect;
      camera.fov = 42;
      camera.position.set(
        0,
        0,
        aspect < 1 ? baseZ / Math.max(aspect, 0.72) : baseZ
      );
      camera.updateProjectionMatrix();
    };
    updateCameraForAspect(width, height);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const geometry = new THREE.PlaneGeometry(1.93, 2.64, 14, 18);
    const cards: {
      mesh: THREE.Mesh;
      material: THREE.ShaderMaterial;
      index: number;
      tunnelAngle: number;
      radialJitter: number;
      zSeed: number;
      speedMul: number;
      ringAngle: number;
      gridCol: number;
      gridRow: number;
      morphStagger: number;
      unfurlRank: number;
    }[] = [];
    const textures: THREE.CanvasTexture[] = [];
    const materials: THREE.ShaderMaterial[] = [];
    const canvasRecords: {
      offscreen: HTMLCanvasElement;
      texture: THREE.CanvasTexture;
      spec: ArtworkSpec;
      index: number;
    }[] = [];

    for (let i = 0; i < totalCards; i++) {
      const spec = DEFAULT_ARTWORKS[i % DEFAULT_ARTWORKS.length];
      const offscreen = document.createElement("canvas");
      offscreen.width = 512;
      offscreen.height = 680;
      renderPosterCanvas(offscreen, spec, null, i);

      const texture = new THREE.CanvasTexture(offscreen);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;

      const material = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        uniforms: {
          uMap: { value: texture },
          uTime: { value: 0.0 },
          uSeed: { value: i * 1.37 },
          uBend: { value: 0.0 },
          uFlutter: { value: 0.0 },
          uOpacity: { value: 1.0 },
          uBlurStrength: { value: 0.0 },
          uBottomBlurMask: { value: 0.0 },
          uBlurDir: { value: new THREE.Vector2(0, 1) },
          uChromatic: { value: 0.0 },
          uCornerRadius: { value: 0.009 },
        },
      });

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const col = i % 4;
      const row = Math.floor(i / 4);
      const radialSlot = (i * 5) % totalCards;
      const tunnelAngle =
        (radialSlot / totalCards) * Math.PI * 2 + (i % 4) * 0.08;

      cards.push({
        mesh,
        material,
        index: i,
        tunnelAngle,
        radialJitter: ((i % 5) - 2) * 0.14,
        zSeed: -14.0 + (i / totalCards) * 19.5,
        speedMul: 0.92 + (i % 4) * 0.05,
        ringAngle: (i / totalCards) * Math.PI * 2,
        gridCol: col,
        gridRow: row,
        morphStagger: ((i % 7) - 3) * 0.009,
        unfurlRank: (i + 16) % totalCards,
      });

      textures.push(texture);
      materials.push(material);
      canvasRecords.push({ offscreen, texture, spec, index: i });
    }

    let cancelled = false;
    WEDDING_IMAGES.forEach((url, imgIdx) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (cancelled) return;
        canvasRecords.forEach((rec) => {
          if (rec.spec.imageIndex === imgIdx) {
            renderPosterCanvas(rec.offscreen, rec.spec, img, rec.index);
            rec.texture.needsUpdate = true;
          }
        });
      };
      img.src = url;
    });

    const handleResize = () => {
      if (!host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      updateCameraForAspect(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const tunnelPos = new THREE.Vector3();
    const tunnelQuat = new THREE.Quaternion();
    const tunnelScale = new THREE.Vector3();
    const tunnelEuler = new THREE.Euler();

    const ringPos = new THREE.Vector3();
    const ringQuat = new THREE.Quaternion();
    const ringScale = new THREE.Vector3();
    const ringEuler = new THREE.Euler();
    const ringGroupQuat = new THREE.Quaternion();
    const ringGroupEuler = new THREE.Euler();

    const gridPos = new THREE.Vector3();
    const gridQuat = new THREE.Quaternion();
    const gridScale = new THREE.Vector3();
    const gridGroupQuat = new THREE.Quaternion();
    const gridGroupEuler = new THREE.Euler(-0.4, 0.24, 0.34, "XYZ");
    gridGroupQuat.setFromEuler(gridGroupEuler);

    let smoothP = 0;
    let prevRingSpin = 0;
    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const elapsed = (now - startTime) * 0.001;

      const track = trackRef.current;
      const trackHeight = track
        ? Math.max(track.offsetHeight - window.innerHeight, 1)
        : 1;
      const rawP = clamp(window.scrollY / trackHeight, 0, 1);
      smoothP += (rawP - smoothP) * 0.085;
      const scrollVel = Math.abs(rawP - smoothP);

      const ticks = tickRefs.current;
      const tickCount = ticks.length;
      for (let t = 0; t < tickCount; t++) {
        const el = ticks[t];
        if (!el) continue;
        const normPos = t / (tickCount - 1);
        const d = normPos - smoothP;
        const gauss = Math.exp(-(d * d) / 0.0018);
        el.style.width = `${(4 + gauss * 8).toFixed(2)}px`;
        el.style.opacity = `${(0.18 + gauss * 0.67).toFixed(3)}`;
      }

      const introT = easeOutCubic(clamp((elapsed - 0.25) / 0.85, 0, 1));
      const ringPhaseProgress = smoothstep(0.32, 0.64, smoothP);
      const ringSpin = ringPhaseProgress * 3.05 + elapsed * 0.08;
      const ringAngVel = Math.abs(ringSpin - prevRingSpin) * 60;
      prevRingSpin = ringSpin;

      const ringTiltX = 0.22 + smoothstep(0.36, 0.62, smoothP) * 0.14;
      const ringTiltZ = Math.sin(ringPhaseProgress * Math.PI) * -0.09;
      ringGroupEuler.set(ringTiltX, ringSpin, ringTiltZ, "XYZ");
      ringGroupQuat.setFromEuler(ringGroupEuler);

      const ringRadius = viewportIsMobile ? 1.18 : 1.48;
      const gridCenterX = viewportIsMobile ? 0 : -2.45;
      const gridCenterY = viewportIsMobile ? 1.55 : 0;
      const gridCardScale = viewportIsMobile ? 0.68 : 0.94;
      const coneSpread = viewportIsMobile ? 0.62 : 1.0;

      for (let i = 0; i < totalCards; i++) {
        const c = cards[i];
        const depthRange = 19.5;
        const zRaw = c.zSeed + elapsed * 0.55 * c.speedMul + smoothP * 13.0;
        const z =
          ((((zRaw + 14.0) % depthRange) + depthRange) % depthRange) - 14.0;
        const depthT = clamp((z + 14.0) / depthRange, 0, 1);

        const orbitAngle = c.tunnelAngle + elapsed * 0.015;
        const coneRadius =
          (2.15 + depthT * (5.8 - 2.15) + c.radialJitter) *
          coneSpread *
          (0.78 + 0.22 * introT);

        tunnelPos.set(
          Math.cos(orbitAngle) * coneRadius,
          Math.sin(orbitAngle) * coneRadius,
          z
        );
        tunnelEuler.set(
          0.14 * (1.0 - depthT * 0.5),
          Math.sin(elapsed * 0.45 + i) * 0.025,
          orbitAngle - Math.PI * 0.5,
          "ZXY"
        );
        tunnelQuat.setFromEuler(tunnelEuler);
        const tScaleVal =
          (0.72 + depthT * 0.42) *
          (viewportIsMobile ? 0.84 : 1.0) *
          (0.78 + 0.22 * introT);
        tunnelScale.set(tScaleVal, tScaleVal, 1);

        const tunnelAlpha =
          smoothstep(-14.0, -10.5, z) * (1.0 - smoothstep(3.8, 5.5, z)) * introT;
        const innerEmerge = 1.0 - smoothstep(0.14, 0.52, depthT);
        const outerAccel = smoothstep(0.76, 0.96, depthT);
        const tunnelBlur = clamp(
          0.02 + innerEmerge * 0.32 + outerAccel * 0.24 + scrollVel * 1.6,
          0,
          0.72
        );
        const tunnelChroma = clamp(
          0.02 + innerEmerge * 0.28 + outerAccel * 0.22 + scrollVel * 1.4,
          0,
          0.65
        );

        const rx = Math.cos(c.ringAngle) * ringRadius;
        const rz = Math.sin(c.ringAngle) * ringRadius;
        ringPos.set(rx, 0, rz).applyQuaternion(ringGroupQuat);
        ringEuler.set(0, -c.ringAngle, 0, "XYZ");
        ringQuat.setFromEuler(ringEuler).premultiply(ringGroupQuat);
        ringScale.set(1.0, 1.0, 1.0);

        const ringBlur = clamp(ringAngVel * 0.12 + scrollVel * 3.8, 0, 0.75);
        const ringChroma = clamp(ringAngVel * 0.1 + scrollVel * 3.2, 0, 0.72);

        const colGap = 1.56;
        const rowGap = 2.06;
        const localX = (c.gridCol - 1.5) * colGap;
        const rowDir = c.gridCol % 2 === 0 ? 1 : -1;
        const spanY = 8 * rowGap;
        const conveyorOffset = (elapsed * 0.14 * rowDir) % spanY;
        const rawLocalY =
          (3.5 - c.gridRow) * rowGap + (c.gridCol % 2) * 0.65 + conveyorOffset;
        const wrappedLocalY =
          ((((rawLocalY + spanY * 0.5) % spanY) + spanY) % spanY) -
          spanY * 0.5;

        gridPos
          .set(localX, wrappedLocalY, 0)
          .multiplyScalar(gridCardScale)
          .applyQuaternion(gridGroupQuat);
        gridPos.x += gridCenterX;
        gridPos.y += gridCenterY;
        gridPos.z += 0.4;
        gridQuat.copy(gridGroupQuat);
        gridScale.set(gridCardScale, gridCardScale, 1);

        const m1 = easeInOutCubic(
          clamp((smoothP - (0.14 + c.morphStagger)) / 0.22, 0, 1)
        );
        const cardStart = 0.62 + (c.unfurlRank / totalCards) * 0.11;
        const m2 = easeInOutCubic(clamp((smoothP - cardStart) / 0.09, 0, 1));

        c.mesh.position.copy(tunnelPos).lerp(ringPos, m1).lerp(gridPos, m2);
        c.mesh.quaternion
          .copy(tunnelQuat)
          .slerp(ringQuat, m1)
          .slerp(gridQuat, m2);
        c.mesh.scale.copy(tunnelScale).lerp(ringScale, m1).lerp(gridScale, m2);

        c.material.uniforms.uTime.value = elapsed;
        c.material.uniforms.uBend.value = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(-0.2 - innerEmerge * 0.14, 0.12, m1),
          0.0,
          m2
        );
        c.material.uniforms.uFlutter.value = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(0.04 + scrollVel * 0.65, 0.035, m1),
          0.0,
          m2
        );
        c.material.uniforms.uOpacity.value = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(tunnelAlpha, 1.0, m1),
          1.0,
          m2
        );
        c.material.uniforms.uBlurStrength.value = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(tunnelBlur, ringBlur, m1),
          0.0,
          m2
        );
        c.material.uniforms.uBottomBlurMask.value = THREE.MathUtils.lerp(
          1.0,
          0.0,
          m1
        );
        c.material.uniforms.uChromatic.value = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(tunnelChroma, ringChroma, m1),
          0.0,
          m2
        );
        c.material.uniforms.uBlurDir.value.set(m1, 1.0 - m1);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const ticks = useMemo(() => Array.from({ length: 90 }), []);

  return (
    <div
      ref={trackRef}
      className="relative h-[230vh] md:h-[420vh] w-full bg-[#0A0A0A] select-none"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 z-0 bg-[#0A0A0A]">
          <motion.div
            className="absolute inset-0 bg-[#050505]"
            style={{ opacity: voidOpacity }}
          />
        </div>

        {/* 3D Stage */}
        <div
          ref={canvasHostRef}
          className="absolute inset-0 z-20 pointer-events-none"
        />

        {/* Sticky Scroll Ruler on Right Edge */}
        <div className="hidden md:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-[3px] pointer-events-none">
          {ticks.map((_, i) => (
            <div
              key={i}
              ref={(el) => {
                tickRefs.current[i] = el;
              }}
              className="h-[1px] bg-white/80 rounded-full transition-opacity"
              style={{ width: "4px", opacity: 0.18 }}
            />
          ))}
        </div>

        {/* Hero Nav */}
        <motion.header
          className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between gap-2 px-4 sm:px-6 md:px-10 py-4 md:py-6 bg-gradient-to-b from-[#0A0A0A]/90 via-[#0A0A0A]/45 to-transparent"
          style={{ opacity: navOpacity, y: navY }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,0.8)] shrink-0" />
            <span className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-white whitespace-nowrap truncate">
              Mukul Gautam
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs tracking-[0.12em] uppercase text-neutral-300">
            {NAV_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onScrollTo(item.target)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/admin"
              className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-full border border-white/20 bg-black/50 text-[11px] uppercase tracking-wider text-neutral-200 hover:text-white hover:border-white/40 transition-colors whitespace-nowrap"
            >
              Admin
            </Link>
            <button
              type="button"
              onClick={() => onScrollTo("booking-section")}
              className="px-3.5 py-1.5 min-h-[34px] rounded-full bg-amber-200 text-black text-xs font-semibold tracking-wide hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Book Date
            </button>
          </div>
        </motion.header>

        {/* Hero Typography */}
        <motion.div
          className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between md:block pt-[74px] pb-[78px] px-4 sm:px-6 md:p-0"
          style={{ opacity: heroOpacity, scale: heroScale }}
        >
          {/* Top Headline Block — clean & compact on phone so 3D cards shine in the middle */}
          <div className="md:absolute md:top-[12%] md:left-[4.5%] max-w-full">
            <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-amber-200 mb-1.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
              {HERO_COPY.eyebrow}
            </p>
            <h1
              className="font-medium text-[#F5F5F5] tracking-[-0.04em] leading-[0.94] drop-shadow-[0_4px_22px_rgba(0,0,0,0.85)]"
              style={{ fontSize: "clamp(2.55rem, 11vw, 5.6rem)" }}
            >
              <span className="block">
                <CharacterSweep text={HERO_COPY.leftLines[0]} delay={0.1} />
              </span>
              <span className="block font-serif-display italic font-normal text-amber-200">
                <CharacterSweep text={HERO_COPY.leftLines[1]} delay={0.25} />
              </span>
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-neutral-300 tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] md:hidden">
              {HERO_COPY.roleTag}
            </p>
          </div>

          {/* Desktop Right Headline — hidden on narrow mobile so center 3D stage stays unobstructed */}
          <h2
            className="hidden md:block md:absolute md:top-[14%] md:right-[4.5%] text-right font-medium text-[#F5F5F5] tracking-[-0.04em] leading-[0.94] drop-shadow-[0_2px_18px_rgba(0,0,0,0.6)]"
            style={{ fontSize: "clamp(2.4rem, 6.2vw, 5.4rem)" }}
          >
            <span className="block">
              <CharacterSweep text={HERO_COPY.rightTop} delay={0.4} />
            </span>
            <span className="inline-flex items-baseline justify-end whitespace-nowrap">
              <CharacterSweep text={HERO_COPY.rightPrefix} delay={0.55} />
              <span className="font-serif-display italic font-normal text-amber-200">
                <CharacterSweep text={HERO_COPY.marqueeWord} delay={0.62} />
              </span>
              <CharacterSweep text={HERO_COPY.rightSuffix} delay={0.72} />
            </span>
          </h2>

          {/* Bottom Caption Block with subtle dark readability gradient */}
          <div className="md:absolute md:bottom-8 md:left-[4.5%] md:right-[4.5%] flex flex-col md:flex-row md:items-end justify-between gap-2.5 md:gap-4 text-xs md:text-sm text-neutral-300 bg-gradient-to-t from-[#0A0A0A]/90 via-[#0A0A0A]/60 to-transparent md:bg-none -mx-4 px-4 pt-6 pb-2 md:m-0 md:p-0">
            <p className="max-w-md leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              {HERO_COPY.captions[0]}
            </p>
            <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-amber-200/95">
                {HERO_COPY.captions[2]}
              </span>
              <span className="text-neutral-400 whitespace-nowrap">
                ↓ Scroll
              </span>
            </div>
          </div>
        </motion.div>

        {/* Split Reveal Panel at end of 3D scroll */}
        <motion.div
          className="absolute inset-0 z-30 flex flex-col md:flex-row items-center justify-end pb-20 md:pb-0 px-4 sm:px-6 md:px-16 pointer-events-none"
          style={{ opacity: splitPanelOpacity }}
        >
          <div className="w-full md:w-[46%] lg:w-[42%] text-left space-y-4 md:space-y-6 pointer-events-auto bg-[#0A0A0A]/88 md:bg-transparent backdrop-blur-md md:backdrop-blur-none p-5 md:p-0 rounded-2xl border border-white/10 md:border-none">
            <p className="text-[11px] md:text-xs uppercase tracking-[0.24em] text-amber-200/90">
              {HERO_COPY.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-medium tracking-[-0.03em] leading-[1.04] text-white">
              {PRESETS_COPY.headlineLines[0]}{" "}
              <br className="hidden md:block" />
              {PRESETS_COPY.headlineLines[1]}{" "}
              <br />
              <span className="font-serif-display italic font-normal text-amber-200">
                {PRESETS_COPY.headlineLines[2]}
              </span>
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-neutral-300 leading-relaxed max-w-md">
              {PRESETS_COPY.rightSub}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onScrollTo("booking-section")}
                className="px-5 py-3 min-h-[44px] rounded-full bg-amber-200 text-black text-xs sm:text-sm font-semibold hover:bg-white transition-colors cursor-pointer"
              >
                Check Availability
              </button>
              <button
                type="button"
                onClick={() => onScrollTo("works-section")}
                className="px-5 py-3 min-h-[44px] rounded-full border border-white/25 text-white text-xs sm:text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
              >
                {PRESETS_COPY.cta}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
