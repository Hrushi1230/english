import React from 'react';

interface SunBloomProps {
  opacity: number;
  scale?: number;
  bloomRadius?: number;
}

export const SunBloom: React.FC<SunBloomProps> = ({
  opacity,
  scale = 1.0,
  bloomRadius = 16,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 395 - 90,
        left: 960 - 90,
        width: 180,
        height: 180,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        zIndex: 8,
      }}
    >
      {/* Soft Ambient Radiance */}
      <div
        style={{
          position: 'absolute',
          inset: -60,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(224, 122, 95, 0.45) 0%, rgba(255, 226, 166, 0.25) 50%, transparent 75%)',
          filter: `blur(${bloomRadius}px)`,
        }}
      />

      {/* Primary Coral/Terracotta Sun Disc */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          background: 'linear-gradient(180deg, #E07A5F 0%, #C58D6B 80%, #A77B58 100%)',
          boxShadow: '0 4px 20px rgba(224, 122, 95, 0.35)',
        }}
      />
    </div>
  );
};
