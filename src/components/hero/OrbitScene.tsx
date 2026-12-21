import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface OrbitSceneProps {
  enabled: boolean;
  spin: number;
}

/**
 * Deux anneaux métalliques liés : une interprétation 3D du logo Noovy.
 * Aucun asset externe, rendu transparent, DPR limité et pause hors écran.
 */
export function OrbitScene({ enabled, spin }: OrbitSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ enabled, spin });
  const [ready, setReady] = useState(false);
  stateRef.current = { enabled, spin };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return; // Le repli CSS reste visible si WebGL est indisponible.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    camera.position.set(0, 0, 8.8);
    camera.lookAt(0, 0, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.8;
    room.dispose();
    pmrem.dispose();

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const key = new THREE.DirectionalLight(0xdedaff, 3);
    key.position.set(-3, 5, 5);
    scene.add(key);
    const fill = new THREE.PointLight(0x20e8cf, 20, 20);
    fill.position.set(4, -1, 3);
    scene.add(fill);
    const rim = new THREE.PointLight(0xff6b5e, 12, 20);
    rim.position.set(-4, -3, 2);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);
    const geometry = new THREE.TorusGeometry(1.22, 0.33, 48, 160);
    const indigo = new THREE.MeshPhysicalMaterial({
      color: 0x4f46e5, metalness: 0.8, roughness: 0.22,
      clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 1.2,
    });
    const turquoise = new THREE.MeshPhysicalMaterial({
      color: 0x14b8a6, metalness: 0.72, roughness: 0.23,
      clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 1.2,
    });
    const ringA = new THREE.Mesh(geometry, indigo);
    ringA.position.set(-0.72, 0.3, 0.1);
    ringA.rotation.set(0.35, -0.55, -0.28);
    const ringB = new THREE.Mesh(geometry, turquoise);
    ringB.position.set(0.72, -0.25, -0.1);
    ringB.rotation.set(1.03, 0.53, 0.38);
    group.add(ringA, ringB);
    group.rotation.set(0.04, -0.12, -0.1);

    const orbitGroup = new THREE.Group();
    const orbitMaterial = new THREE.LineDashedMaterial({ color: 0x9097bd, transparent: true, opacity: 0.3, dashSize: 0.045, gapSize: 0.075 });
    const orbitPoints = new THREE.EllipseCurve(0, 0, 2.65, 1.95, 0, Math.PI * 2, false, 0).getPoints(180);
    const orbitGeometry = new THREE.BufferGeometry().setFromPoints(orbitPoints.map((p) => new THREE.Vector3(p.x, p.y, 0)));
    const orbit = new THREE.Line(orbitGeometry, orbitMaterial);
    orbit.computeLineDistances();
    orbit.rotation.set(0.7, -0.2, -0.25);
    orbitGroup.add(orbit);
    scene.add(orbitGroup);

    const satelliteGeometry = new THREE.SphereGeometry(0.075, 24, 24);
    const satelliteMaterial = new THREE.MeshPhysicalMaterial({ color: 0xff6b5e, metalness: 0.3, roughness: 0.2 });
    const satellite = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
    satellite.position.set(2.25, 1.12, 0.4);
    scene.add(satellite);
    const secondSatellite = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), new THREE.MeshBasicMaterial({ color: 0x7bffdf }));
    secondSatellite.position.set(-2.15, -1.25, 0.5);
    scene.add(secondSatellite);

    const pointer = { x: 0, y: 0 };
    const onPointer = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width - 0.5;
      pointer.y = (event.clientY - rect.top) / rect.height - 0.5;
    };
    const resetPointer = () => { pointer.x = 0; pointer.y = 0; };
    mount.addEventListener('pointermove', onPointer, { passive: true });
    mount.addEventListener('pointerleave', resetPointer);

    const resize = () => {
      const width = mount.clientWidth || 500;
      const height = mount.clientHeight || 500;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    let visible = true;
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { rootMargin: '80px' });
    intersection.observe(mount);
    let frame = 0;
    let time = 0;
    let last = performance.now();
    let previousSpin = stateRef.current.spin;
    let extraRotation = 0;
    const animate = (now: number) => {
      frame = requestAnimationFrame(animate);
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;
      if (stateRef.current.spin !== previousSpin) {
        previousSpin = stateRef.current.spin;
        extraRotation += Math.PI * 2;
      }
      if (stateRef.current.enabled) {
        time += delta;
        group.rotation.y += ((-0.12 + pointer.x * 0.45 + Math.sin(time * 0.28) * 0.12 + extraRotation) - group.rotation.y) * 0.045;
        group.rotation.x += ((0.04 + pointer.y * 0.22) - group.rotation.x) * 0.04;
        group.position.y = Math.sin(time * 0.75) * 0.065;
        orbitGroup.rotation.z = Math.sin(time * 0.18) * 0.15;
        satellite.position.y = 1.12 + Math.sin(time * 0.6) * 0.12;
      }
      renderer.render(scene, camera);
    };
    renderer.render(scene, camera);
    setReady(true);
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      mount.removeEventListener('pointermove', onPointer);
      mount.removeEventListener('pointerleave', resetPointer);
      geometry.dispose();
      indigo.dispose();
      turquoise.dispose();
      orbitGeometry.dispose();
      orbitMaterial.dispose();
      satelliteGeometry.dispose();
      satelliteMaterial.dispose();
      secondSatellite.geometry.dispose();
      (secondSatellite.material as THREE.Material).dispose();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={mountRef} className={`orbit-canvas ${ready ? 'is-ready' : ''}`} aria-hidden="true">
      {!ready && <div className="orbit-fallback"><i /><i /></div>}
    </div>
  );
}
