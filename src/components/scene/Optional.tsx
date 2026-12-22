import React, { Suspense } from "react";
import { useGLTF, Clone, useTexture, Environment } from "@react-three/drei";
import * as T from "three";
import { assets } from "@/data/property";
export class Guard extends React.Component<{
  children: React.ReactNode;
  fallback: React.ReactNode;
  onFail?: () => void;
}> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  componentDidCatch() {
    this.props.onFail?.();
  }
  render() {
    return this.state.bad ? this.props.fallback : this.props.children;
  }
}
function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <Clone object={scene} castShadow receiveShadow />;
}
export function OptionalModel({
  url,
  y = 0,
  fallback,
}: {
  url: string;
  y?: number;
  fallback: React.ReactNode;
}) {
  return (
    <group position-y={y}>
      <Guard fallback={fallback}>
        <Suspense fallback={fallback}>
          <Model url={url} />
        </Suspense>
      </Guard>
    </group>
  );
}
function Panorama({ url }: { url: string }) {
  const tex = useTexture(url, (t) => {
    (t as T.Texture).colorSpace = T.SRGBColorSpace;
  });
  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[25, 64, 40]} />
      <meshBasicMaterial map={tex} side={T.BackSide} toneMapped={false} />
    </mesh>
  );
}
export function PanoramaViewer({
  url,
  children,
}: {
  url?: string;
  children: React.ReactNode;
}) {
  return url ? (
    <Guard key={url} fallback={children}>
      <Suspense fallback={children}>
        <Panorama url={url} />
      </Suspense>
    </Guard>
  ) : (
    children
  );
}
export function LightingMap() {
  return assets.hdr ? (
    <Guard fallback={null}>
      <Suspense>
        <Environment files={assets.hdr} />
      </Suspense>
    </Guard>
  ) : null;
}
