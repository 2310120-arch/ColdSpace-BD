import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, ThermometerSnowflake } from 'lucide-react';
import { CATEGORY_LABELS, formatBdt, getFacilityCapacitySummary } from '../../lib/pricing';
import { Facility } from '../../types/coldspace';
import { FacilityImage } from './Primitives';

interface FacilityCardProps {
  facility: Facility;
  layout?: 'grid' | 'list';
}

export const FacilityCard: React.FC<FacilityCardProps> = ({ facility, layout = 'grid' }) => {
  const summary = getFacilityCapacitySummary(facility);
  const categories = Array.from(new Set(facility.units.map((u) => CATEGORY_LABELS[u.category])));
  const availabilityColor =
    summary.status === 'available'
      ? 'text-[#0F766E]'
      : summary.status === 'limited'
      ? 'text-[#B45309]'
      : 'text-[#DC2626]';
  const availabilityLabel =
    summary.status === 'available'
      ? 'Available'
      : summary.status === 'limited'
      ? 'Limited Space'
      : 'Full';

  const occupancyBarColor =
    summary.status === 'full'
      ? 'bg-[#DC2626]'
      : summary.status === 'limited'
      ? 'bg-[#D97706]'
      : 'bg-[#0F766E]';

  if (layout === 'list') {
    return (
      <article className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-card flex flex-col sm:flex-row transition-colors hover:border-[#CBD5E1]">
        <div className="sm:w-64 aspect-[4/3] sm:aspect-auto shrink-0 relative overflow-hidden bg-[#142B45]">
          <FacilityImage
            src={facility.heroImage}
            alt={facility.name}
            title={facility.name}
            className="w-full h-full object-cover"
          />
          <span className="absolute top-3 left-3 bg-[#142B45]/90 text-white text-[11px] font-medium px-2.5 py-1 rounded">
            Demo listing
          </span>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
                {facility.district}, {facility.division}
              </span>
              <span className={`font-semibold ${availabilityColor}`}>{availabilityLabel}</span>
            </div>

            <h3 className="font-display text-lg font-bold text-[#142B45] mt-1.5">
              <Link to={`/storage/${facility.id}`} className="hover:text-[#0284C7] transition-colors">
                {facility.name}
              </Link>
            </h3>

            <p className="text-xs text-[#64748B] mt-1">
              {categories.slice(0, 2).join(' · ')}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">
                {summary.minTemp}°C to {summary.maxTemp}°C
              </span>
            </p>
            <p className="text-sm text-[#475569] mt-2.5 line-clamp-2">{facility.description}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-[11px] text-[#64748B]">Available</div>
                <div className="text-sm font-bold text-[#142B45] tabular-nums">
                  {summary.available} / {summary.total} MT
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B]">From</div>
                <div className="text-sm font-bold text-[#142B45] tabular-nums">
                  {formatBdt(summary.minPrice)}
                  <span className="text-xs font-normal text-[#64748B]"> /MT/day</span>
                </div>
              </div>
            </div>

            <Link
              to={`/storage/${facility.id}`}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#142B45] text-white text-xs font-medium hover:bg-[#1E3A5F] transition-colors whitespace-nowrap shrink-0"
            >
              View Details
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-card flex flex-col transition-colors hover:border-[#CBD5E1]">
      <Link to={`/storage/${facility.id}`} className="relative aspect-[4/3] overflow-hidden bg-[#142B45] block">
        <FacilityImage
          src={facility.heroImage}
          alt={facility.name}
          title={facility.name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
        />
        <span className="absolute top-3 left-3 bg-[#142B45]/90 text-white text-[11px] font-medium px-2.5 py-1 rounded">
          Demo listing
        </span>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
              <span className="truncate">
                {facility.district}, {facility.division}
              </span>
            </span>
            <span className={`font-semibold shrink-0 ${availabilityColor}`}>{availabilityLabel}</span>
          </div>

          <h3 className="font-display text-lg font-bold text-[#142B45] mt-1.5 leading-snug">
            <Link to={`/storage/${facility.id}`} className="hover:text-[#0284C7] transition-colors">
              {facility.name}
            </Link>
          </h3>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] mt-1.5">
            <span>{categories.slice(0, 2).join(' · ')}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 tabular-nums text-[#1E293B] font-medium">
              <ThermometerSnowflake className="w-3.5 h-3.5 text-[#0284C7]" />
              {summary.minTemp}°C to {summary.maxTemp}°C
            </span>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#64748B]">Available capacity</span>
              <span className="font-semibold text-[#142B45] tabular-nums">
                {summary.available} of {summary.total} MT
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className={`h-full rounded-full ${occupancyBarColor}`}
                style={{ width: `${Math.max(4, Math.min(100, (summary.available / Math.max(1, summary.total)) * 100))}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div>
              <span className="text-xs text-[#64748B] block">Starting rate</span>
              <span className="text-base font-bold text-[#142B45] tabular-nums">
                {formatBdt(summary.minPrice)}
                <span className="text-xs font-normal text-[#64748B]"> /MT/day</span>
              </span>
            </div>

            <Link
              to={`/storage/${facility.id}`}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#142B45] text-white text-xs font-medium hover:bg-[#1E3A5F] transition-colors whitespace-nowrap shrink-0"
            >
              View Details
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
