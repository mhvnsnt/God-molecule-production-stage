import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GodAtom, GodBond, SplatPoint, ShadingMode, PhysicsParams, CameraKeyframe, EnvironmentSettings } from "../types";

interface Viewport3DProps {
  atoms: GodAtom[];
  bonds: GodBond[];
  splats: SplatPoint[];
  shadingMode: ShadingMode;
  physicsParams: PhysicsParams;
  environment: EnvironmentSettings;
  currentFrame: number;
  keyframes: CameraKeyframe[];
  isPlayingAnimation: boolean;
  selectedAtomId: string | null;
  onSelectAtom: (id: string | null) => void;
  onUpdateAtomPosition?: (id: string, newPos: [number, number, number]) => void;
  onCaptureSnapshot?: (dataUrl: string) => void;
  activeTool: "select" | "move" | "rotate" | "add_atom" | "splat_brush" | "laser_probe";
  onAddAtomAtPosition?: (pos: [number, number, number]) => void;
  onPaintSplatAtPosition?: (pos: [number, number, number]) => void;
  marsAnimationPlan?: any;
}

export const Viewport3D: React.FC<Viewport3DProps> = ({
  atoms,
  bonds,
  splats,
  shadingMode,
  physicsParams,
  environment,
  currentFrame,
  keyframes,
  isPlayingAnimation,
  selectedAtomId,
  onSelectAtom,
  onUpdateAtomPosition,
  activeTool,
  onAddAtomAtPosition,
  onPaintSplatAtPosition,
  marsAnimationPlan,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // References for dynamic 3D objects
  const atomsGroupRef = useRef<THREE.Group>(new THREE.Group());
  const bondsGroupRef = useRef<THREE.Group>(new THREE.Group());
  const marsGroupRef = useRef<THREE.Group>(new THREE.Group());
  const splatPointsRef = useRef<THREE.Points | null>(null);
  const gridHelperRef = useRef<THREE.GridHelper | null>(null);
  const lightsGroupRef = useRef<THREE.Group>(new THREE.Group());

  // Orbit state
  const isDraggingRef = useRef(false);
  const isPanningRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });
  const cameraTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const sphericalRef = useRef(new THREE.Spherical(9, Math.PI / 3, Math.PI / 4));

  // Physics simulation state (local atom positions & velocities for high-speed 60fps simulation)
  const simAtomsRef = useRef<Map<string, { pos: THREE.Vector3; vel: THREE.Vector3; mass: number }>>(new Map());

  // Performance stats
  const [fps, setFps] = useState(60);
  const lastTimeRef = useRef(performance.now());
  const frameCountRef = useRef(0);
  
  const currentFrameRef = useRef(currentFrame);
  const marsAnimationPlanRef = useRef(marsAnimationPlan);
  
  useEffect(() => {
    currentFrameRef.current = currentFrame;
  }, [currentFrame]);
  
  useEffect(() => {
    marsAnimationPlanRef.current = marsAnimationPlan;
  }, [marsAnimationPlan]);

  // Initialize and update simulation atoms cache
  useEffect(() => {
    const map = new Map<string, { pos: THREE.Vector3; vel: THREE.Vector3; mass: number }>();
    atoms.forEach((a) => {
      const existing = simAtomsRef.current.get(a.id);
      map.set(a.id, {
        pos: existing ? existing.pos : new THREE.Vector3(...a.position),
        vel: existing ? existing.vel : new THREE.Vector3(...a.velocity),
        mass: a.mass || 12,
      });
    });
    simAtomsRef.current = map;
  }, [atoms]);

  // Interpolate camera if keyframes exist
  useEffect(() => {
    if (keyframes.length === 0 || !cameraRef.current) return;
    // Find surrounding keyframes
    const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
    let prevKf = sorted[0];
    let nextKf = sorted[sorted.length - 1];

    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].frame <= currentFrame) {
        prevKf = sorted[i];
      }
      if (sorted[i].frame >= currentFrame) {
        nextKf = sorted[i];
        break;
      }
    }

    let alpha = 0;
    if (nextKf.frame !== prevKf.frame) {
      alpha = (currentFrame - prevKf.frame) / (nextKf.frame - prevKf.frame);
    }
    alpha = Math.max(0, Math.min(1, alpha));

    const camPos = new THREE.Vector3().lerpVectors(
      new THREE.Vector3(...prevKf.position),
      new THREE.Vector3(...nextKf.position),
      alpha
    );
    const targetPos = new THREE.Vector3().lerpVectors(
      new THREE.Vector3(...prevKf.target),
      new THREE.Vector3(...nextKf.target),
      alpha
    );

    cameraRef.current.position.copy(camPos);
    cameraTargetRef.current.copy(targetPos);
    cameraRef.current.lookAt(targetPos);

    // Sync spherical
    const offset = camPos.clone().sub(targetPos);
    sphericalRef.current.setFromVector3(offset);
  }, [currentFrame, keyframes]);

  // Initialize Three.js WebGL Scene
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 600;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(environment.skyColor || "#09090b");

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    cameraRef.current = camera;
    camera.position.setFromSpherical(sphericalRef.current);
    camera.lookAt(cameraTargetRef.current);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // Lights
    const lightsGroup = lightsGroupRef.current;
    lightsGroup.clear();

    const ambientLight = new THREE.AmbientLight(0xffffff, environment.ambientIntensity || 0.7);
    lightsGroup.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, environment.sunIntensity || 1.2);
    dirLight.position.set(10, 20, 15);
    lightsGroup.add(dirLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 2.5, 40);
    rimLight.position.set(-10, -5, -10);
    lightsGroup.add(rimLight);

    const quantumLight = new THREE.PointLight(0xa855f7, 2.0, 30);
    quantumLight.position.set(0, 8, 0);
    lightsGroup.add(quantumLight);

    scene.add(lightsGroup);

    // Grid Floor
    const grid = new THREE.GridHelper(24, 24, 0x3b82f6, 0x27272a);
    grid.position.y = -3;
    gridHelperRef.current = grid;
    if (environment.gridVisible) {
      scene.add(grid);
    }

    // Groups
    scene.add(atomsGroupRef.current);
    scene.add(bondsGroupRef.current);
    scene.add(marsGroupRef.current);

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0 && cameraRef.current && rendererRef.current) {
          cameraRef.current.aspect = newW / newH;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(newW, newH);
        }
      }
    });
    resizeObserver.observe(containerRef.current);

    // Animation / Render Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const renderLoop = () => {
      animationFrameId = requestAnimationFrame(renderLoop);

      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.getElapsedTime();

      // FPS Calculation
      frameCountRef.current++;
      const now = performance.now();
      if (now - lastTimeRef.current >= 1000) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      // 1. Run God Molecule Physics if enabled
      if (physicsParams.isPlayingSimulation && atoms.length > 0) {
        const simAtoms = simAtomsRef.current;
        const resonance = Math.sin(time * physicsParams.quantumResonanceFrequency) * (physicsParams.godFieldPower * 0.05);

        // Spring forces between bonded atoms
        bonds.forEach((b) => {
          const a1 = simAtoms.get(b.atomAId);
          const a2 = simAtoms.get(b.atomBId);
          if (!a1 || !a2) return;

          const deltaVec = new THREE.Vector3().subVectors(a2.pos, a1.pos);
          const dist = deltaVec.length();
          if (dist > 0.0001) {
            const eqDist = b.equilibriumDist || 1.2;
            const displacement = dist - eqDist;
            const forceMag = displacement * (b.stiffness * physicsParams.bondStiffnessMultiplier * 14.0);
            const forceVec = deltaVec.normalize().multiplyScalar(forceMag);

            // Apply force
            a1.vel.addScaledVector(forceVec, delta / a1.mass);
            a2.vel.addScaledVector(forceVec, -delta / a2.mass);
          }
        });

        // Brownian Thermal & God Field Oscillation
        simAtoms.forEach((sim, id) => {
          // Centripetal harmonic pull toward origin
          const pull = sim.pos.clone().multiplyScalar(-0.4);
          sim.vel.addScaledVector(pull, delta);

          // Thermal noise
          if (physicsParams.thermalAgitation > 0) {
            const noise = new THREE.Vector3(
              (Math.random() - 0.5) * physicsParams.thermalAgitation * 0.8,
              (Math.random() - 0.5) * physicsParams.thermalAgitation * 0.8,
              (Math.random() - 0.5) * physicsParams.thermalAgitation * 0.8
            );
            sim.vel.add(noise);
          }

          // Quantum resonance modulation
          sim.vel.y += resonance * delta;

          // Gravity
          sim.vel.y -= physicsParams.gravity * delta * 2.0;

          // Damping
          sim.vel.multiplyScalar(Math.pow(1 - physicsParams.damping, delta * 60));

          // Update position
          sim.pos.addScaledVector(sim.vel, delta);
        });

        // Update atom visual meshes in 3D group
        atomsGroupRef.current.children.forEach((mesh) => {
          const atomId = mesh.userData.atomId;
          const sim = simAtoms.get(atomId);
          if (sim) {
            mesh.position.copy(sim.pos);
          }
        });

        // Update bond visual cylinders
        updateBondPositions();
      }

      // 2. Splat Cloud Floating Animation (subtle quantum breathing)
      if (splatPointsRef.current) {
        if (shadingMode === "quantum" || shadingMode === "cinematic") {
          splatPointsRef.current.rotation.y = time * 0.04;
          const positions = splatPointsRef.current.geometry.attributes.position;
          if (positions) {
            positions.needsUpdate = true;
          }
        }
      }

      // 2.5 Mars Animation (Canon)
      if (marsAnimationPlanRef.current && marsGroupRef.current) {
         const plan = marsAnimationPlanRef.current;
         const frame = currentFrameRef.current;
         
         const headGroup = marsGroupRef.current.children.find(c => c.name === "mars_head");
         
         if (headGroup) {
             // Default floating motion
             headGroup.position.y = Math.sin(time * 2) * 0.1;
             
             let targetRotationY = 0;
             let targetRotationX = 0;

             if (plan.animation && Array.isArray(plan.animation)) {
                 for (const clip of plan.animation) {
                     if (frame >= (clip.start || 0) && frame <= (clip.end || 0)) {
                         if (clip.type === "look_left") targetRotationY = Math.PI / 4;
                         else if (clip.type === "look_right") targetRotationY = -Math.PI / 4;
                         else if (clip.type === "look_away") targetRotationY = -Math.PI / 2;
                         else if (clip.type === "look_camera") {
                             targetRotationY = 0;
                             targetRotationX = 0;
                         }
                     }
                 }
             }

             // Smooth interpolation for gazing
             headGroup.rotation.y += (targetRotationY - headGroup.rotation.y) * 0.1;
             headGroup.rotation.x += (targetRotationX - headGroup.rotation.x) * 0.1;
         }
      }

      // 3. Render
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, []);

  // Update Background & Lights based on Environment & Shading Mode
  useEffect(() => {
    if (!sceneRef.current || !gridHelperRef.current) return;

    if (shadingMode === "wireframe") {
      sceneRef.current.background = new THREE.Color("#050508");
      gridHelperRef.current.visible = true;
    } else if (shadingMode === "solid") {
      sceneRef.current.background = new THREE.Color("#18181b");
      gridHelperRef.current.visible = environment.gridVisible;
    } else if (shadingMode === "quantum") {
      sceneRef.current.background = new THREE.Color("#030712");
      gridHelperRef.current.visible = environment.gridVisible;
    } else if (shadingMode === "cinematic") {
      sceneRef.current.background = new THREE.Color(environment.skyColor || "#0a0a0f");
      gridHelperRef.current.visible = environment.gridVisible;
    } else {
      sceneRef.current.background = new THREE.Color(environment.skyColor || "#09090b");
      gridHelperRef.current.visible = environment.gridVisible;
    }

    if (environment.fogDensity > 0) {
      sceneRef.current.fog = new THREE.FogExp2(environment.skyColor || "#09090b", environment.fogDensity);
    } else {
      sceneRef.current.fog = null;
    }
  }, [shadingMode, environment]);

  // Sync MARS Character (Placeholder)
  useEffect(() => {
    const group = marsGroupRef.current;
    group.clear();

    // Sync MARS Character (Canon: Floating Head)
    const headGroup = new THREE.Group();
    headGroup.name = "mars_head";

    // Skin Material (Cobalt/Electric Blue)
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0x0044ff,
      roughness: 0.4,
      metalness: 0.1,
    });

    // Glowing Eyes
    const eyeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    // Dreads (Indigo/Violet)
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x4b0082,
      roughness: 0.8,
    });

    // Forehead Symbol / Door
    const symbolMat = new THREE.MeshStandardMaterial({
      color: 0xffaa00,
      emissive: 0xffaa00,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });
    
    // Head Geometry
    const headGeom = new THREE.SphereGeometry(0.6, 32, 32);
    const headMesh = new THREE.Mesh(headGeom, skinMat);
    headGroup.add(headMesh);

    // Eyes
    const eyeGeom = new THREE.SphereGeometry(0.12, 16, 16);
    const leftEye = new THREE.Mesh(eyeGeom, eyeMat);
    leftEye.position.set(-0.25, 0.1, 0.52);
    leftEye.name = "left_eye";
    headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeom, eyeMat);
    rightEye.position.set(0.25, 0.1, 0.52);
    rightEye.name = "right_eye";
    headGroup.add(rightEye);

    // Forehead Symbol (The Door)
    const symbolGeom = new THREE.PlaneGeometry(0.15, 0.2);
    const symbol = new THREE.Mesh(symbolGeom, symbolMat);
    symbol.position.set(0, 0.35, 0.54);
    symbol.rotation.x = -0.2; // Slight tilt to follow head curve
    symbol.name = "forehead_door";
    headGroup.add(symbol);

    // Dreads (Simplified abstract representation)
    for (let i = 0; i < 8; i++) {
        const dread = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.02, 0.8), hairMat);
        const angle = (i / 8) * Math.PI * 2;
        dread.position.set(Math.cos(angle) * 0.4, -0.4, Math.sin(angle) * 0.4 - 0.2);
        dread.rotation.x = Math.PI / 4;
        dread.rotation.z = Math.cos(angle) * 0.5;
        headGroup.add(dread);
    }

    group.add(headGroup);

    // Center floating in space
    group.position.set(0, 0, 0);

  }, []);

  // Build / Update Atoms Visual Geometry
  useEffect(() => {
    const group = atomsGroupRef.current;
    group.clear();

    const sphereGeom = new THREE.SphereGeometry(1, 24, 24);
    const ringGeom = new THREE.TorusGeometry(1.4, 0.03, 8, 32);

    atoms.forEach((atom) => {
      const sim = simAtomsRef.current.get(atom.id);
      const pos = sim ? sim.pos : new THREE.Vector3(...atom.position);

      const isSelected = selectedAtomId === atom.id;

      let mat: THREE.Material;
      if (shadingMode === "wireframe") {
        mat = new THREE.MeshBasicMaterial({
          color: isSelected ? 0xf59e0b : new THREE.Color(atom.color),
          wireframe: true,
        });
      } else if (shadingMode === "solid") {
        mat = new THREE.MeshLambertMaterial({
          color: isSelected ? 0xf59e0b : 0x94a3b8,
        });
      } else if (shadingMode === "quantum") {
        mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(atom.color),
          emissive: new THREE.Color(atom.color),
          emissiveIntensity: isSelected ? 1.4 : 0.7,
          roughness: 0.1,
          metalness: 0.9,
        });
      } else {
        // Material & Cinematic
        mat = new THREE.MeshStandardMaterial({
          color: isSelected ? 0xf59e0b : new THREE.Color(atom.color),
          roughness: 0.25,
          metalness: 0.6,
          emissive: isSelected ? 0xd97706 : 0x000000,
          emissiveIntensity: 0.4,
        });
      }

      const mesh = new THREE.Mesh(sphereGeom, mat);
      const radius = atom.radius || 0.35;
      mesh.scale.set(radius, radius, radius);
      mesh.position.copy(pos);
      mesh.userData = { atomId: atom.id, type: "atom" };

      // Add Quantum Orbital Ring for Quantum elements
      if (atom.element === "Quantum" || shadingMode === "quantum" || isSelected) {
        const ringMat = new THREE.MeshBasicMaterial({
          color: isSelected ? 0xfbbf24 : new THREE.Color(atom.color),
          transparent: true,
          opacity: 0.75,
        });
        const ringMesh = new THREE.Mesh(ringGeom, ringMat);
        ringMesh.rotation.x = Math.PI / 3;
        ringMesh.rotation.y = Math.PI / 6;
        mesh.add(ringMesh);
      }

      group.add(mesh);
    });

    updateBondPositions();
  }, [atoms, shadingMode, selectedAtomId]);

  // Helper to re-orient bond cylinders between atoms
  const updateBondPositions = useCallback(() => {
    const group = bondsGroupRef.current;
    group.children.forEach((mesh) => {
      const bData = mesh.userData;
      const a1 = simAtomsRef.current.get(bData.atomAId);
      const a2 = simAtomsRef.current.get(bData.atomBId);
      if (!a1 || !a2) return;

      const p1 = a1.pos;
      const p2 = a2.pos;
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const dist = p1.distanceTo(p2);

      mesh.position.copy(mid);
      mesh.scale.set(1, dist, 1);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(p2, p1).normalize());
    });
  }, []);

  // Build / Update Bonds Visual Cylinders
  useEffect(() => {
    const group = bondsGroupRef.current;
    group.clear();

    const cylinderGeom = new THREE.CylinderGeometry(0.06, 0.06, 1, 12);

    bonds.forEach((bond) => {
      const a1 = simAtomsRef.current.get(bond.atomAId);
      const a2 = simAtomsRef.current.get(bond.atomBId);
      if (!a1 || !a2) return;

      let mat: THREE.Material;
      if (shadingMode === "wireframe") {
        mat = new THREE.MeshBasicMaterial({ color: 0x64748b, wireframe: true });
      } else if (shadingMode === "quantum") {
        mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(bond.color || "#38bdf8"),
          emissive: new THREE.Color(bond.color || "#38bdf8"),
          emissiveIntensity: 0.9,
          roughness: 0.1,
        });
      } else {
        mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(bond.color || "#cbd5e1"),
          roughness: 0.3,
          metalness: 0.4,
        });
      }

      const mesh = new THREE.Mesh(cylinderGeom, mat);
      mesh.userData = {
        bondId: bond.id,
        atomAId: bond.atomAId,
        atomBId: bond.atomBId,
        type: "bond",
      };

      group.add(mesh);
    });

    updateBondPositions();
  }, [bonds, shadingMode, updateBondPositions]);

  // Build / Update 3D Gaussian Splat Cloud Renderer
  useEffect(() => {
    if (!sceneRef.current) return;

    if (splatPointsRef.current) {
      sceneRef.current.remove(splatPointsRef.current);
      splatPointsRef.current.geometry.dispose();
      splatPointsRef.current = null;
    }

    if (splats.length === 0) return;

    // Create Gaussian Splat Point Geometry with customized billboard alpha falloff
    const count = splats.length;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const s = splats[i];
      positions[i * 3 + 0] = s.position[0];
      positions[i * 3 + 1] = s.position[1];
      positions[i * 3 + 2] = s.position[2];

      colors[i * 3 + 0] = s.color[0];
      colors[i * 3 + 1] = s.color[1];
      colors[i * 3 + 2] = s.color[2];

      // Scale magnitude for gaussian ellipsoid size
      const maxScale = Math.max(s.scale[0], s.scale[1], s.scale[2]);
      sizes[i] = maxScale * (shadingMode === "splats" ? 18.0 : 12.0);
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    // Custom Canvas Texture for smooth 2D Gaussian Radial Falloff exp(-3.0 * r^2)
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = 64;
    textureCanvas.height = 64;
    const ctx = textureCanvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    grad.addColorStop(0.3, "rgba(255, 255, 255, 0.75)");
    grad.addColorStop(0.7, "rgba(255, 255, 255, 0.25)");
    grad.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const splatTexture = new THREE.CanvasTexture(textureCanvas);

    const pointsMaterial = new THREE.PointsMaterial({
      size: shadingMode === "splats" ? 0.38 : 0.28,
      vertexColors: true,
      map: splatTexture,
      transparent: true,
      opacity: shadingMode === "splats" ? 0.92 : 0.72,
      depthWrite: false,
      blending: shadingMode === "quantum" ? THREE.AdditiveBlending : THREE.NormalBlending,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, pointsMaterial);
    splatPointsRef.current = points;
    sceneRef.current.add(points);
  }, [splats, shadingMode]);

  // Handle Mouse Interactions: Orbit, Pan, Zoom, Selection, Add Atom, Splat Brush
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      isDraggingRef.current = true;
    } else if (e.button === 2) {
      isPanningRef.current = true;
    }
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };

    // Check Raycast for selection or click actions
    if (!containerRef.current || !cameraRef.current || !sceneRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), cameraRef.current);

    if (activeTool === "add_atom" && onAddAtomAtPosition) {
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hitPoint = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, hitPoint);
      if (hitPoint) {
        onAddAtomAtPosition([hitPoint.x, hitPoint.y, hitPoint.z]);
      }
      return;
    }

    if (activeTool === "splat_brush" && onPaintSplatAtPosition) {
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hitPoint = new THREE.Vector3();
      raycaster.ray.intersectPlane(plane, hitPoint);
      if (hitPoint) {
        onPaintSplatAtPosition([hitPoint.x, hitPoint.y, hitPoint.z]);
      }
      return;
    }

    // Default Selection
    const intersects = raycaster.intersectObjects(atomsGroupRef.current.children);
    if (intersects.length > 0) {
      const hitAtomId = intersects[0].object.userData.atomId;
      if (hitAtomId) {
        onSelectAtom(hitAtomId);
      }
    } else if (e.button === 0) {
      onSelectAtom(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };

    if (!cameraRef.current) return;

    if (isDraggingRef.current && (e.buttons & 1)) {
      // Rotate Orbit
      sphericalRef.current.theta -= deltaX * 0.006;
      sphericalRef.current.phi -= deltaY * 0.006;
      // Clamp phi so camera doesn't flip
      sphericalRef.current.phi = Math.max(0.05, Math.min(Math.PI - 0.05, sphericalRef.current.phi));

      const newPos = new THREE.Vector3().setFromSpherical(sphericalRef.current).add(cameraTargetRef.current);
      cameraRef.current.position.copy(newPos);
      cameraRef.current.lookAt(cameraTargetRef.current);
    } else if (isPanningRef.current || (e.shiftKey && isDraggingRef.current)) {
      // Pan
      const panSpeed = 0.008 * (sphericalRef.current.radius / 10);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cameraRef.current.quaternion);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cameraRef.current.quaternion);

      const offset = right.multiplyScalar(-deltaX * panSpeed).add(up.multiplyScalar(deltaY * panSpeed));
      cameraTargetRef.current.add(offset);
      cameraRef.current.position.add(offset);
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    isPanningRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!cameraRef.current) return;
    const zoomFactor = e.deltaY > 0 ? 1.08 : 0.92;
    sphericalRef.current.radius = Math.max(1.2, Math.min(60, sphericalRef.current.radius * zoomFactor));

    const newPos = new THREE.Vector3().setFromSpherical(sphericalRef.current).add(cameraTargetRef.current);
    cameraRef.current.position.copy(newPos);
    cameraRef.current.lookAt(cameraTargetRef.current);
  };

  // Reset Camera View
  const handleResetCamera = () => {
    if (!cameraRef.current) return;
    cameraTargetRef.current.set(0, 0, 0);
    sphericalRef.current.set(9, Math.PI / 3, Math.PI / 4);
    cameraRef.current.position.setFromSpherical(sphericalRef.current);
    cameraRef.current.lookAt(cameraTargetRef.current);
  };

  return (
    <div
      ref={containerRef}
      id="viewport-3d-container"
      className="relative w-full h-full select-none overflow-hidden bg-zinc-950 cursor-grab active:cursor-grabbing"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas ref={canvasRef} id="three-viewport-canvas" className="w-full h-full block" />

      {/* Top Left Viewport Overlay Info */}
      <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none text-xs text-zinc-400 font-mono bg-zinc-900/80 backdrop-blur-md px-3 py-2 rounded-lg border border-zinc-800/80 shadow-lg">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-zinc-200 font-semibold uppercase tracking-wider">3D Real-Time Engine</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-zinc-400">
          <span>FPS: <strong className="text-emerald-400">{fps}</strong></span>
          <span>Atoms: <strong className="text-cyan-400">{atoms.length}</strong></span>
          <span>Bonds: <strong className="text-sky-400">{bonds.length}</strong></span>
          <span>Splats: <strong className="text-violet-400">{splats.length.toLocaleString()}</strong></span>
        </div>
        <div className="text-[10px] text-zinc-500">
          Shading: <span className="text-zinc-300 capitalize">{shadingMode}</span> | Tool: <span className="text-amber-400 capitalize">{activeTool.replace("_", " ")}</span>
        </div>
      </div>

      {/* Top Right Camera Preset Quick Actions */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-zinc-900/80 backdrop-blur-md px-2 py-1.5 rounded-lg border border-zinc-800 text-xs">
        <button
          onClick={handleResetCamera}
          className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-[11px] transition-colors"
          title="Reset Camera Target and Distance"
        >
          Reset Cam
        </button>
        <button
          onClick={() => {
            if (cameraRef.current) {
              sphericalRef.current.theta = 0;
              sphericalRef.current.phi = Math.PI / 2;
              cameraRef.current.position.setFromSpherical(sphericalRef.current).add(cameraTargetRef.current);
              cameraRef.current.lookAt(cameraTargetRef.current);
            }
          }}
          className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[11px] transition-colors"
          title="Front View (Numpad 1)"
        >
          Front
        </button>
        <button
          onClick={() => {
            if (cameraRef.current) {
              sphericalRef.current.theta = Math.PI / 2;
              sphericalRef.current.phi = 0.05;
              cameraRef.current.position.setFromSpherical(sphericalRef.current).add(cameraTargetRef.current);
              cameraRef.current.lookAt(cameraTargetRef.current);
            }
          }}
          className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[11px] transition-colors"
          title="Top View (Numpad 7)"
        >
          Top
        </button>
      </div>

      {/* Selected Atom Info Pill */}
      {selectedAtomId && (
        <div className="absolute bottom-4 left-4 bg-zinc-900/90 border border-amber-500/50 text-zinc-200 text-xs px-3 py-2 rounded-lg shadow-xl backdrop-blur-sm flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-amber-400"></div>
          <div>
            <div className="font-semibold text-amber-300">Atom Selected: {selectedAtomId}</div>
            <div className="text-[10px] text-zinc-400">Drag to reorient or inspect properties in sidebar</div>
          </div>
          <button
            onClick={() => onSelectAtom(null)}
            className="ml-2 text-zinc-400 hover:text-zinc-100 text-sm font-bold"
          >
            ×
          </button>
        </div>
      )}

      {/* Navigation hints bottom center */}
      <div className="absolute bottom-2 right-4 text-[10px] text-zinc-500 pointer-events-none">
        Left-drag: Orbit | Shift + Drag / Right-drag: Pan | Wheel: Zoom
      </div>
    </div>
  );
};
