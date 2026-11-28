import React from 'react';
import { Facility } from '../../types/coldspace';
import { getFacilityCapacitySummary } from '../../lib/pricing';

interface BangladeshMapProps {
  facilities: Facility[];
  selectedFacilityId?: string;
  onSelectFacility?: (facility: Facility) => void;
  showCorridors?: boolean;
  heightClass?: string;
}

// Normalize Bangladesh lat/lng roughly into SVG 360x420 canvas
// Lat range: ~20.7 to ~26.6, Lng range: ~88.0 to ~92.7
function projectPoint(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - 87.8) / (92.8 - 87.8)) * 300 + 30;
  const y = ((26.6 - lat) / (26.6 - 20.7)) * 360 + 25;
  return { x, y };
}

export const BangladeshMap: React.FC<BangladeshMapProps> = ({
  facilities,
  selectedFacilityId,
  onSelectFacility,
  showCorridors = false,
  heightClass = 'h-72',
}) => {
  const dhaka = facilities.find((f) => f.district === 'Dhaka');
  const dhakaPos = dhaka ? projectPoint(dhaka.lat, dhaka.lng) : projectPoint(23.8, 90.3);

  return (
    <div className={`relative w-full ${heightClass} bg-[#F0F5FA] border border-[#E2E8F0] rounded-xl overflow-hidden`}>
      <svg
        viewBox="0 0 360 410"
        className="w-full h-full"
        role="img"
        aria-label="Interactive Bangladesh regional cold-storage facility map"
      >
        {/* Subtle latitude/longitude grid lines */}
        <g stroke="#CBD5E1" strokeWidth="0.6" strokeDasharray="3 3" opacity="0.6">
          <line x1="0" y1="90" x2="360" y2="90" />
          <line x1="0" y1="180" x2="360" y2="180" />
          <line x1="0" y1="270" x2="360" y2="270" />
          <line x1="90" y1="0" x2="90" y2="410" />
          <line x1="180" y1="0" x2="180" y2="410" />
          <line x1="270" y1="0" x2="270" y2="410" />
        </g>

        {/* Simplified schematic silhouette of Bangladesh boundaries */}
        <path
          d="M105 32 L145 28 L175 56 L220 82 L268 110 L315 112 L310 148 L268 175 L258 215 L292 255 L312 315 L295 365 L270 335 L252 295 L224 282 L195 305 L165 318 L125 312 L105 275 L100 225 L75 190 L58 145 L88 105 L82 65 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {/* River schematic hint */}
        <path
          d="M148 45 Q165 135 195 195 T228 282"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* MoveSmart highway logistics corridors */}
        {showCorridors &&
          facilities.map((fac) => {
            if (fac.district === 'Dhaka') return null;
            const pt = projectPoint(fac.lat, fac.lng);
            return (
              <path
                key={`route-${fac.id}`}
                d={`M${dhakaPos.x} ${dhakaPos.y} Q${(dhakaPos.x + pt.x) / 2} ${
                  Math.min(dhakaPos.y, pt.y) - 18
                } ${pt.x} ${pt.y}`}
                fill="none"
                stroke="#0284C7"
                strokeWidth="1.6"
                strokeDasharray="4 4"
                opacity="0.7"
              />
            );
          })}

        {/* Facility markers */}
        {facilities.map((fac) => {
          const { x, y } = projectPoint(fac.lat, fac.lng);
          const isSelected = fac.id === selectedFacilityId;
          const summary = getFacilityCapacitySummary(fac);
          const fillColor =
            summary.status === 'full'
              ? '#DC2626'
              : isSelected
              ? '#38BDF8'
              : '#142B45';

          return (
            <g
              key={fac.id}
              transform={`translate(${x}, ${y})`}
              onClick={() => onSelectFacility?.(fac)}
              className={onSelectFacility ? 'cursor-pointer' : ''}
            >
              {isSelected && <circle r="14" fill="#38BDF8" opacity="0.25" />}
              <circle
                r={isSelected ? 7.5 : 6}
                fill={fillColor}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x="10"
                y="4"
                className="text-[10px] font-semibold fill-[#142B45]"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {fac.district}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-[#475569] bg-white/95 border border-[#E2E8F0] rounded-lg px-3 py-1.5">
        <span>Regional schematic map (Bangladesh demo hubs)</span>
        <span className="font-mono tabular-nums text-[#142B45] font-medium">
          {facilities.length} Hubs
        </span>
      </div>
    </div>
  );
};
