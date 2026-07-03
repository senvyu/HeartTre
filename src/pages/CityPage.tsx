import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ZoomIn, ZoomOut, ChevronLeft, Sun, Moon } from 'lucide-react';
import * as d3 from 'd3';
import { getEmotionById } from '../mock/emotions';
import { useTheme } from '../context/ThemeContext';
import type { EmotionId, CityEmotionStat } from '../types';

interface GeoFeature {
  type: 'Feature';
  properties: { name: string; adcode?: number; center?: [number, number] };
  geometry: any;
  id?: string;
}

interface RegionEmotionData {
  primaryEmotionId: EmotionId;
  emotionStats: CityEmotionStat[];
  peopleCount: number;
}

const emotionIds: EmotionId[] = ['joy', 'excitement', 'love', 'calm', 'curiosity', 'wonder', 'contemplation', 'passion'];

const seededRandom = (seed: number) => {
  let s = seed;
  return () => {
    s = Math.sin(s) * 10000;
    return s - Math.floor(s);
  };
};

const generateEmotionData = (name: string): RegionEmotionData => {
  let seed = 0;
  for (let i = 0; i < name.length; i++) {
    seed += name.charCodeAt(i);
  }
  const rand = seededRandom(seed);
  
  const primaryIndex = Math.floor(rand() * emotionIds.length);
  const primaryEmotionId = emotionIds[primaryIndex];
  
  const stats: CityEmotionStat[] = [];
  const remainingEmotions = emotionIds.filter(e => e !== primaryEmotionId);
  
  let remaining = 100 - (25 + Math.floor(rand() * 15));
  stats.push({ emotionId: primaryEmotionId, percentage: 100 - remaining });
  
  for (let i = 0; i < 4 && remaining > 0; i++) {
    const idx = Math.floor(rand() * remainingEmotions.length);
    const emotion = remainingEmotions.splice(idx, 1)[0];
    const pct = Math.min(remaining, 8 + Math.floor(rand() * 15));
    stats.push({ emotionId: emotion, percentage: pct });
    remaining -= pct;
  }
  
  if (remaining > 0) {
    stats[0].percentage += remaining;
  }
  
  const peopleCount = Math.floor(10000 + rand() * 500000);
  
  return { primaryEmotionId, emotionStats: stats, peopleCount };
};

const getEmotionData = (name: string): RegionEmotionData => {
  const cacheKey = name;
  if (!(window as any).__emotionCache) {
    (window as any).__emotionCache = {};
  }
  if (!(window as any).__emotionCache[cacheKey]) {
    (window as any).__emotionCache[cacheKey] = generateEmotionData(name);
  }
  return (window as any).__emotionCache[cacheKey];
};

const SHENZHEN_ADCODE = 440300;
const GUANGDONG_ADCODE = 440000;
const CITY_ZOOM_THRESHOLD = 4;

export function CityPage() {
  const svgRef = useRef<SVGSVGElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const [hoveredFeature, setHoveredFeature] = useState<GeoFeature | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0, flipX: false, flipY: false });
  const [currentZoom, setCurrentZoom] = useState(1);
  
  const [provinceFeatures, setProvinceFeatures] = useState<GeoFeature[]>([]);
  const [cityFeatures, setCityFeatures] = useState<GeoFeature[]>([]);
  const [currentProvince, setCurrentProvince] = useState<{ adcode: number; name: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  
  const clickHandlerRef = useRef<((f: GeoFeature) => void) | null>(null);
  
  const stateRef = useRef({
    provinceFeatures: [] as GeoFeature[],
    cityFeatures: [] as GeoFeature[],
    currentProvince: null as { adcode: number; name: string } | null,
    cityCache: {} as Record<number, GeoFeature[]>,
    projection: null as d3.GeoProjection | null,
    pathGenerator: null as d3.GeoPath<any, GeoFeature> | null,
    zoom: null as d3.ZoomBehavior<SVGSVGElement, unknown> | null,
    g: null as d3.Selection<SVGGElement, unknown, null, undefined> | null,
    svg: null as d3.Selection<SVGSVGElement, unknown, null, undefined> | null,
    gNode: null as SVGGElement | null,
    defsNode: null as SVGDefsElement | null,
  });

  const setCurrentProvinceSync = useCallback((val: { adcode: number; name: string } | null) => {
    stateRef.current.currentProvince = val;
    setCurrentProvince(val);
  }, []);

  const setCityFeaturesSync = useCallback((features: GeoFeature[]) => {
    stateRef.current.cityFeatures = features;
    setCityFeatures(features);
  }, []);

  const setProvinceFeaturesSync = useCallback((features: GeoFeature[]) => {
    stateRef.current.provinceFeatures = features;
    setProvinceFeatures(features);
  }, []);

  const getEmotionFill = useCallback((name: string) => {
    const emotionData = getEmotionData(name);
    const emotion = getEmotionById(emotionData.primaryEmotionId);
    return emotion?.softColor || 'rgba(106, 111, 128, 0.15)';
  }, []);

  const getEmotionStroke = useCallback((name: string) => {
    const emotionData = getEmotionData(name);
    const emotion = getEmotionById(emotionData.primaryEmotionId);
    return emotion?.color || '#252A3D';
  }, []);

  const renderFeatures = useCallback((features: GeoFeature[], level: string) => {
    const { g, pathGenerator } = stateRef.current;
    if (!g || !pathGenerator) return;

    g.selectAll('path').remove();

    g.selectAll('path')
      .data(features, (d: any) => d.properties.adcode || d.properties.name)
      .enter()
      .append('path')
      .attr('d', (d: any) => pathGenerator(d) || '')
      .attr('fill', (d: any) => getEmotionFill(d.properties.name))
      .attr('stroke', (d: any) => getEmotionStroke(d.properties.name))
      .attr('stroke-width', level === 'province' ? 0.4 : 0.6)
      .style('cursor', 'pointer')
      .style('transition', 'fill 0.2s, stroke-width 0.2s')
      .on('mouseenter', function(event: MouseEvent, d: any) {
        d3.select(this)
          .attr('stroke-width', (level === 'province' ? 0.4 : 0.6) * 2)
          .style('filter', 'url(#map-glow)');
        setHoveredFeature(d);
      })
      .on('mousemove', function(event: MouseEvent, d: any) {
        if (svgRef.current && mapContainerRef.current) {
          const rect = svgRef.current.getBoundingClientRect();
          const containerRect = mapContainerRef.current.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          
          const tooltipWidth = 208;
          const tooltipHeight = tooltipRef.current?.offsetHeight || 180;
          const gap = 12;
          
          let finalX = x + gap;
          let finalY = y - 10;
          let flipX = false;
          let flipY = false;
          
          if (finalX + tooltipWidth > containerRect.width - 8) {
            finalX = x - tooltipWidth - gap;
            flipX = true;
          }
          if (finalX < 8) {
            finalX = 8;
          }
          
          if (finalY + tooltipHeight > containerRect.height - 8) {
            finalY = y - tooltipHeight + 10;
            flipY = true;
          }
          if (finalY < 8) {
            finalY = 8;
          }
          
          setTooltipPos({ x: finalX, y: finalY, flipX, flipY });
        }
      })
      .on('mouseleave', function() {
        d3.select(this)
          .attr('stroke-width', level === 'province' ? 0.4 : 0.6)
          .style('filter', 'none');
        setHoveredFeature(null);
      })
      .on('click', (event: MouseEvent, d: any) => {
        clickHandlerRef.current?.(d);
      });
  }, [getEmotionFill, getEmotionStroke]);

  const zoomToFeature = useCallback((feature: GeoFeature, scale?: number) => {
    const { svg, zoom, pathGenerator } = stateRef.current;
    if (!svg || !zoom || !pathGenerator || !svgRef.current) return;

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const bounds = pathGenerator.bounds(feature);
    const dx = bounds[1][0] - bounds[0][0];
    const dy = bounds[1][1] - bounds[0][1];
    const x = (bounds[0][0] + bounds[1][0]) / 2;
    const y = (bounds[0][1] + bounds[1][1]) / 2;
    const newScale = scale || Math.min(20, 0.85 / Math.max(dx / width, dy / height));
    const translate = [width / 2 - newScale * x, height / 2 - newScale * y];

    svg
      .transition()
      .duration(1000)
      .ease(d3.easeCubicInOut)
      .call(
        zoom.transform,
        d3.zoomIdentity.translate(translate[0], translate[1]).scale(newScale)
      );
  }, []);

  const loadCitiesForProvince = useCallback(async (adcode: number, name: string): Promise<GeoFeature[]> => {
    const state = stateRef.current;
    
    if (state.cityCache[adcode]) {
      setCityFeaturesSync(state.cityCache[adcode]);
      setCurrentProvinceSync({ adcode, name });
      renderFeatures(state.cityCache[adcode], 'city');
      return state.cityCache[adcode];
    }

    setIsLoadingCities(true);
    try {
      const response = await fetch(`https://geo.datav.aliyun.com/areas_v3/bound/${adcode}_full.json`);
      const data = await response.json();
      const features = (data.features || []).map((f: GeoFeature) => {
        const newF = JSON.parse(JSON.stringify(f));
        if (newF.geometry.type === 'MultiPolygon') {
          newF.geometry.coordinates = newF.geometry.coordinates.map((poly: any) =>
            poly.map((ring: any) => [...ring].reverse())
          );
        } else if (newF.geometry.type === 'Polygon') {
          newF.geometry.coordinates = newF.geometry.coordinates.map((ring: any) =>
            [...ring].reverse()
          );
        }
        return newF;
      });
      state.cityCache[adcode] = features;
      setCityFeaturesSync(features);
      setCurrentProvinceSync({ adcode, name });
      renderFeatures(features, 'city');
      return features;
    } catch (e) {
      console.error(`Failed to load cities for ${name}:`, e);
      return [];
    } finally {
      setIsLoadingCities(false);
    }
  }, [setCityFeaturesSync, setCurrentProvinceSync, renderFeatures]);

  const handleFeatureClick = useCallback(async (feature: GeoFeature) => {
    const adcode = feature.properties.adcode;
    const name = feature.properties.name;
    const state = stateRef.current;

    if (!state.currentProvince && adcode) {
      const cities = await loadCitiesForProvince(adcode, name);
      if (cities.length > 0) {
        zoomToFeature(feature);
      }
    } else {
      zoomToFeature(feature);
    }
  }, [loadCitiesForProvince, zoomToFeature]);

  const handleBackToProvinces = useCallback(() => {
    const state = stateRef.current;
    setCurrentProvinceSync(null);
    setCityFeaturesSync([]);

    if (state.provinceFeatures.length > 0 && state.projection && state.zoom && state.svg) {
      renderFeatures(state.provinceFeatures, 'province');

      state.svg
        .transition()
        .duration(1000)
        .ease(d3.easeCubicInOut)
        .call(state.zoom.transform, d3.zoomIdentity);
    }
  }, [setCurrentProvinceSync, setCityFeaturesSync, renderFeatures]);

  const handleLocate = useCallback(async () => {
    const state = stateRef.current;
    const guangdongFeature = state.provinceFeatures.find(f => f.properties.adcode === GUANGDONG_ADCODE);
    if (guangdongFeature) {
      const cities = await loadCitiesForProvince(GUANGDONG_ADCODE, '广东省');
      const shenzhenFeature = cities.find((f: GeoFeature) => f.properties.adcode === SHENZHEN_ADCODE);
      if (shenzhenFeature) {
        zoomToFeature(shenzhenFeature, 12);
      }
    }
  }, [loadCitiesForProvince, zoomToFeature]);

  const handleZoomIn = useCallback(() => {
    const { svg, zoom } = stateRef.current;
    if (svg && zoom) {
      svg.transition().duration(300).call(zoom.scaleBy, 1.4);
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    const { svg, zoom } = stateRef.current;
    if (svg && zoom) {
      svg.transition().duration(300).call(zoom.scaleBy, 0.7);
    }
  }, []);

  useEffect(() => {
    clickHandlerRef.current = handleFeatureClick;
  }, [handleFeatureClick]);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const state = stateRef.current;
    state.svg = svg;

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    const projection = d3.geoMercator()
      .center([103, 37])
      .scale(360)
      .translate([width / 2, height / 2 + 10]);
    const pathGenerator = d3.geoPath(projection);
    state.projection = projection;
    state.pathGenerator = pathGenerator;

    const g = svg.append('g');
    state.g = g;
    state.gNode = g.node() || null;

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 30])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
        setCurrentZoom(event.transform.k);

        if (state.currentProvince && event.transform.k < CITY_ZOOM_THRESHOLD * 0.6) {
          setCurrentProvinceSync(null);
          setCityFeaturesSync([]);
          if (state.provinceFeatures.length > 0) {
            renderFeatures(state.provinceFeatures, 'province');
          }
        }
      });

    state.zoom = zoom;
    svg.call(zoom);

    const defs = svg.append('defs');
    state.defsNode = defs.node() || null;
    const filter = defs.append('filter')
      .attr('id', 'map-glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    filter.append('feGaussianBlur')
      .attr('stdDeviation', 2)
      .attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const loadData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/data/china.json');
        const data = await response.json();
        
        const fixedFeatures = data.features.map((f: GeoFeature) => {
          const newF = JSON.parse(JSON.stringify(f));
          if (newF.geometry.type === 'MultiPolygon') {
            newF.geometry.coordinates = newF.geometry.coordinates.map((poly: any) =>
              poly.map((ring: any) => [...ring].reverse())
            );
          } else if (newF.geometry.type === 'Polygon') {
            newF.geometry.coordinates = newF.geometry.coordinates.map((ring: any) =>
              [...ring].reverse()
            );
          }
          return newF;
        });
        
        setProvinceFeaturesSync(fixedFeatures);
        renderFeatures(fixedFeatures, 'province');
        svg.call(zoom.transform, d3.zoomIdentity);
      } catch (e) {
        console.error('Failed to load province data:', e);
      }
      setIsLoading(false);
    };

    loadData();

    return () => {
      if (state.gNode && svgRef.current) {
        svgRef.current.removeChild(state.gNode);
      }
      if (state.defsNode && svgRef.current) {
        svgRef.current.removeChild(state.defsNode);
      }
      state.svg = null;
      state.g = null;
      state.gNode = null;
      state.defsNode = null;
      state.projection = null;
      state.pathGenerator = null;
      state.zoom = null;
    };
  }, [setProvinceFeaturesSync, setCurrentProvinceSync, setCityFeaturesSync, renderFeatures]);

  const displayFeatures = useMemo(() => {
    if (currentProvince && cityFeatures.length > 0) {
      return cityFeatures;
    }
    return provinceFeatures;
  }, [currentProvince, cityFeatures, provinceFeatures]);

  const displayLevel = useMemo(() => {
    if (currentProvince && cityFeatures.length > 0) return 'city';
    return 'province';
  }, [currentProvince, cityFeatures]);

  const totalPeople = useMemo(() => {
    return displayFeatures.reduce((sum, f) => {
      const data = getEmotionData(f.properties.name);
      return sum + data.peopleCount;
    }, 0);
  }, [displayFeatures]);

  const levelEmotionStats = useMemo(() => {
    if (displayFeatures.length === 0) return [];
    const total = totalPeople;
    const emotionTotals: Record<string, number> = {};

    displayFeatures.forEach((f) => {
      const data = getEmotionData(f.properties.name);
      data.emotionStats.forEach((stat) => {
        const count = (stat.percentage / 100) * data.peopleCount;
        emotionTotals[stat.emotionId] = (emotionTotals[stat.emotionId] || 0) + count;
      });
    });

    return Object.entries(emotionTotals)
      .map(([emotionId, count]) => ({
        emotionId: emotionId as EmotionId,
        percentage: Math.max(1, Math.round((count / total) * 100)),
      }))
      .sort((a, b) => b.percentage - a.percentage);
  }, [displayFeatures, totalPeople]);

  const levelName = useMemo(() => {
    if (displayLevel === 'city' && currentProvince) {
      return `${currentProvince.name} · 市级`;
    }
    return '中国 · 省级';
  }, [displayLevel, currentProvince]);

  const stars = useMemo(
    () => Array.from({ length: 80 }, (_, i) => ({
      cx: Math.random() * 100,
      cy: Math.random() * 100,
      r: Math.random() * 1.5 + 0.5,
      delay: Math.random() * 3,
      duration: 2 + Math.random() * 2,
    })),
    []
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-5 py-4 flex-shrink-0 flex items-center justify-between">
        <div>
          <h1 className="font-serif-sc text-xl font-medium tracking-widest text-ink">
            城市心情
          </h1>
          <p className="text-ink-muted text-xs mt-1">今夜的情绪星图 · {levelName}</p>
        </div>
        <button 
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full text-ink-soft hover:text-ink transition-colors flex-shrink-0"
          title={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={theme}
              initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </motion.div>
          </AnimatePresence>
        </button>
      </div>

      <div className="px-5 pb-4 flex-shrink-0">
        <div ref={mapContainerRef} className="relative bg-deep rounded-2xl border border-border overflow-hidden" style={{ height: 340 }}>
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {stars.map((star, i) => (
              <motion.circle
                key={i}
                cx={star.cx}
                cy={star.cy}
                r={star.r * 0.15}
                fill="rgba(200, 210, 255, 0.6)"
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{
                  duration: star.duration,
                  delay: star.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </svg>

          <svg
            ref={svgRef}
            className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
          />

          <AnimatePresence>
            {hoveredFeature && (
              <motion.div
                ref={tooltipRef}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
                className="absolute z-30 pointer-events-none"
                style={{
                  left: `${tooltipPos.x}px`,
                  top: `${tooltipPos.y}px`,
                  transformOrigin: tooltipPos.flipX ? 'right center' : 'left center',
                }}
              >
                <FeatureTooltip feature={hoveredFeature} showHint={displayLevel === 'province'} />
              </motion.div>
            )}
          </AnimatePresence>

          {(isLoading || isLoadingCities) && (
            <div className="absolute inset-0 flex items-center justify-center bg-deep/50 backdrop-blur-sm z-20">
              <div className="text-ink-muted text-sm">加载中...</div>
            </div>
          )}

          <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
            {currentProvince && (
              <button
                onClick={handleBackToProvinces}
                className="w-8 h-8 rounded-full bg-surface/80 backdrop-blur-sm border border-border flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface transition-colors"
                title="返回省级"
              >
                <ChevronLeft size={16} />
              </button>
            )}
            <button
              onClick={handleZoomIn}
              className="w-8 h-8 rounded-full bg-surface/80 backdrop-blur-sm border border-border flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface transition-colors"
              title="放大"
            >
              <ZoomIn size={16} />
            </button>
            <button
              onClick={handleZoomOut}
              className="w-8 h-8 rounded-full bg-surface/80 backdrop-blur-sm border border-border flex items-center justify-center text-ink-soft hover:text-ink hover:bg-surface transition-colors"
              title="缩小"
            >
              <ZoomOut size={16} />
            </button>
            <button
              onClick={handleLocate}
              className="w-8 h-8 rounded-full bg-surface/80 backdrop-blur-sm border border-border flex items-center justify-center text-accent hover:text-accent/80 hover:bg-surface transition-colors"
              title="定位到我的位置"
            >
              <MapPin size={16} />
            </button>
          </div>

          <div className="absolute bottom-3 left-0 right-0 text-center">
            <p className="text-ink-muted text-xs">
              {displayFeatures.length > 0 ? `${totalPeople.toLocaleString()} 颗心绪在此刻闪烁` : '加载中...'}
            </p>
          </div>
        </div>
      </div>

      <div className="px-5 flex-shrink-0 mb-3">
        <h2 className="text-ink text-sm font-medium mb-3">情绪分布榜</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6 space-y-3">
        {levelEmotionStats.map((stat, index) => {
          const emotion = getEmotionById(stat.emotionId);
          if (!emotion) return null;
          return (
            <motion.div
              key={stat.emotionId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + index * 0.08, duration: 0.4 }}
              className="flex items-center gap-3"
            >
              <span className="text-xl w-7 text-center">{emotion.emoji}</span>
              <span className="text-ink-soft text-sm w-14">{emotion.name}</span>
              <div className="flex-1 h-2 bg-elevate rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stat.percentage}%` }}
                  transition={{ delay: 0.7 + index * 0.1, duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: emotion.color }}
                />
              </div>
              <span className="text-ink-muted text-xs w-10 text-right">{stat.percentage}%</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function FeatureTooltip({ feature, showHint }: { feature: GeoFeature; showHint?: boolean }) {
  const emotionData = getEmotionData(feature.properties.name);
  const primaryEmotion = getEmotionById(emotionData.primaryEmotionId);

  return (
    <div
      className="bg-surface/95 backdrop-blur-md rounded-xl border border-border p-3 shadow-card w-52"
      style={{
        borderColor: primaryEmotion?.color + '60',
        boxShadow: `0 0 24px ${primaryEmotion?.color}20, 0 8px 32px rgba(0,0,0,0.4)`,
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-ink font-medium text-sm truncate">{feature.properties.name}</span>
        <span
          className="text-xs px-2 py-0.5 rounded-full flex-shrink-0 ml-2"
          style={{
            backgroundColor: primaryEmotion?.softColor,
            color: primaryEmotion?.color,
          }}
        >
          {primaryEmotion?.emoji} {primaryEmotion?.name}
        </span>
      </div>
      <p className="text-ink-muted text-xs mb-2.5">
        {emotionData.peopleCount.toLocaleString()} 人在此刻共鸣
      </p>
      <div className="space-y-1.5">
        {emotionData.emotionStats.slice(0, 4).map((stat) => {
          const emotion = getEmotionById(stat.emotionId);
          if (!emotion) return null;
          return (
            <div key={stat.emotionId} className="flex items-center gap-2">
              <span className="text-xs w-4 flex-shrink-0">{emotion.emoji}</span>
              <span className="text-ink-soft text-xs w-10 truncate">{emotion.name}</span>
              <div className="flex-1 h-1.5 bg-elevate rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${stat.percentage}%`,
                    backgroundColor: emotion.color,
                  }}
                />
              </div>
              <span className="text-ink-muted text-xs w-7 text-right flex-shrink-0">{stat.percentage}%</span>
            </div>
          );
        })}
      </div>
      {showHint && (
        <div className="mt-2.5 pt-2.5 border-t border-border/50 text-center">
          <span className="text-xs text-ink-muted">点击查看市级分布 →</span>
        </div>
      )}
    </div>
  );
}
