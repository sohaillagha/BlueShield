import { Fragment, useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Polygon, Polyline, Popup, TileLayer } from "react-leaflet";

const tabs = [
  { id: "overview", label: "Overview", desc: "What this solves" },
  { id: "operations", label: "Operations Map", desc: "Live field map and alerts" },
  { id: "solution", label: "Solution", desc: "How the system works" },
  { id: "live", label: "Live Demo", desc: "Model behavior simulator" },
  { id: "calculator", label: "Impact Calculator", desc: "Savings and emissions" },
  { id: "climate", label: "Climate Case", desc: "Water-energy-carbon links" },
  { id: "model", label: "Classification Model", desc: "Performance metrics" },
  { id: "roadmap", label: "Roadmap", desc: "Execution phases" },
];

const judgeOverview = [
  {
    title: "Problem",
    body: "Water utilities lose large volumes of treated water before it reaches consumers, while traditional detection is delayed, reactive, and costly.",
  },
  {
    title: "Solution",
    body: "PipeWhisper uses piezo sensing, edge signal processing, and ML classification to detect and localize leaks quickly.",
  },
  {
    title: "Operational value",
    body: "Teams get map-based priority actions, faster response cycles, and measurable savings in water, energy, and emissions.",
  },
  {
    title: "Scale pathway",
    body: "The platform is designed for pilot-first deployment, then ward, city, and multi-city expansion with clear milestones.",
  },
];

const judgeFlow = [
  "Sensors capture vibration from underground pipe segments.",
  "Edge FFT extracts frequency signatures and transmits anomaly windows.",
  "1D-CNN model classifies leak type with confidence scores.",
  "TDOA triangulation estimates location for field repair prioritization.",
];

const scenarioData = {
  burst: { label: "Burst", confidence: 94.2, bars: [3, 2, 1, 94], color: "var(--red)" },
  drip: { label: "Drip", confidence: 72.1, bars: [15, 72, 9, 4], color: "var(--amber)" },
  normal: { label: "Normal", confidence: 93.4, bars: [93, 4, 2, 1], color: "var(--cyan)" },
  fracture: { label: "Fracture", confidence: 81.7, bars: [5, 8, 81, 6], color: "var(--amber)" },
};

const solutionSteps = [
  {
    id: "sensing",
    title: "Acoustic sensing",
    detail:
      "Piezo sensors sample pipe vibration and detect signatures that are not audible to human operators.",
    metrics: "1 kHz sampling, 16-bit input",
  },
  {
    id: "edge",
    title: "Edge FFT",
    detail:
      "ESP32 extracts frequency features locally and sends only anomaly windows, reducing bandwidth and latency.",
    metrics: "Up to 94% less data transfer",
  },
  {
    id: "model",
    title: "1D-CNN inference",
    detail:
      "The model classifies normal, drip, fracture, and burst events with calibrated confidence values.",
    metrics: "4-class acoustic classification",
  },
  {
    id: "triangulation",
    title: "TDOA triangulation",
    detail:
      "Arrival-time delta across sensors estimates the leak location and prioritizes field action order.",
    metrics: "Target localization less than 50 cm",
  },
];

const materialProfiles = {
  pvc: { label: "PVC", gain: 0.88, damping: 1.12 },
  ci: { label: "Cast Iron", gain: 1.1, damping: 0.95 },
  di: { label: "Ductile Iron", gain: 1.04, damping: 1.0 },
};

const signalPresets = {
  normal: [0.12, 0.22, 0.18, 0.21, 0.14, 0.09, 0.11, 0.08, 0.13, 0.17, 0.15, 0.1, 0.08, 0.09, 0.11, 0.13],
  drip: [0.22, 0.28, 0.2, 0.35, 0.18, 0.31, 0.16, 0.3, 0.24, 0.32, 0.2, 0.27, 0.16, 0.28, 0.22, 0.31],
  fracture: [0.35, 0.18, 0.48, 0.22, 0.52, 0.26, 0.61, 0.24, 0.55, 0.29, 0.64, 0.27, 0.58, 0.3, 0.62, 0.28],
  burst: [0.62, 0.35, 0.78, 0.42, 0.86, 0.48, 0.91, 0.5, 0.84, 0.46, 0.89, 0.44, 0.81, 0.47, 0.88, 0.43],
};

const climateSustainabilityPillars = [
  {
    title: "Resource sustainability",
    body: "Recovered treated water lowers raw-water extraction pressure and reduces non-revenue water.",
    metric: "Water preserved for essential service continuity",
  },
  {
    title: "Energy sustainability",
    body: "Lower leakage means less pumping and treatment load, reducing total electricity demand.",
    metric: "Energy intensity avoided across treatment and distribution",
  },
  {
    title: "Carbon sustainability",
    body: "Reduced energy demand directly lowers indirect emissions from water utility operations.",
    metric: "CO2 abatement from avoided kWh consumption",
  },
];

const climateImpactChecks = [
  "Short term: faster leak response reduces daily water and power loss.",
  "Medium term: stable distribution lowers emergency tanker dependence.",
  "Long term: cumulative CO2 reduction supports city climate action targets.",
];

const climateFlowSteps = [
  "Leakage is detected earlier, so less treated water is lost.",
  "Lower water loss reduces pumping and treatment electricity demand.",
  "Lower electricity demand directly reduces indirect utility emissions.",
];

const CLIMATE_BASELINE = {
  leakMlPerDay: 8,
  recoveryPct: 42,
  energyPerMl: 500,
};

const zoneAreas = [
  {
    id: "A-07",
    name: "Junction A-07",
    status: "pending",
    risk: "high",
    issues: 2,
    lastVisited: "3 days ago",
    center: [18.5236, 73.8576],
    coords: [
      [18.5242, 73.8568],
      [18.5242, 73.8583],
      [18.5232, 73.8583],
      [18.5232, 73.8568],
    ],
  },
  {
    id: "B-03",
    name: "Junction B-03",
    status: "pending",
    risk: "medium",
    issues: 1,
    lastVisited: "47 min ago",
    center: [18.5227, 73.8593],
    coords: [
      [18.5232, 73.8586],
      [18.5232, 73.8601],
      [18.5222, 73.8601],
      [18.5222, 73.8586],
    ],
  },
  {
    id: "C-11",
    name: "Junction C-11",
    status: "visited",
    risk: "low",
    issues: 0,
    lastVisited: "today, 11:05",
    center: [18.5245, 73.8598],
    coords: [
      [18.5250, 73.8591],
      [18.5250, 73.8606],
      [18.5240, 73.8606],
      [18.5240, 73.8591],
    ],
  },
  {
    id: "D-02",
    name: "Junction D-02",
    status: "visited",
    risk: "low",
    issues: 0,
    lastVisited: "today, 09:40",
    center: [18.5234, 73.8608],
    coords: [
      [18.5239, 73.8601],
      [18.5239, 73.8616],
      [18.5229, 73.8616],
      [18.5229, 73.8601],
    ],
  },
  {
    id: "E-09",
    name: "Junction E-09",
    status: "pending",
    risk: "high",
    issues: 3,
    lastVisited: "5 days ago",
    center: [18.5218, 73.8578],
    coords: [
      [18.5223, 73.8571],
      [18.5223, 73.8585],
      [18.5213, 73.8585],
      [18.5213, 73.8571],
    ],
  },
];

const leaks = [
  { id: "L1", label: "Burst", severity: 9, position: [18.52355, 73.85765], segment: "A-07" },
  { id: "L2", label: "Drip", severity: 3, position: [18.5227, 73.8592], segment: "B-03" },
];

const alertsData = [
  { id: "L1", title: "Burst detected", segment: "A-07", detail: "12 m from junction", age: "3 min ago", severity: 9, type: "critical" },
  { id: "L2", title: "Slow drip", segment: "B-03", detail: "~2 L/hr", age: "47 min ago", severity: 3, type: "warning" },
  { id: "L3", title: "Repair confirmed", segment: "C-11", detail: "stabilized pressure", age: "6 h ago", severity: 1, type: "ok" },
];

const healthLog = [
  { segment: "A-07", inspected: "Today, 09:12", score: 38, status: "active" },
  { segment: "B-03", inspected: "Today, 08:45", score: 72, status: "monitor" },
  { segment: "C-11", inspected: "Yesterday, 14:20", score: 91, status: "fixed" },
  { segment: "D-02", inspected: "3 days ago", score: 85, status: "healthy" },
];

const modelClasses = ["Normal", "Drip", "Fracture", "Burst"];

const modelBaselines = {
  pilot: {
    name: "Pilot validation set",
    samples: 4200,
    latency: 38,
    accuracy: 91.8,
    precision: [95, 86, 88, 94],
    recall: [93, 84, 85, 96],
  },
  ward: {
    name: "Ward deployment set",
    samples: 16800,
    latency: 34,
    accuracy: 93.6,
    precision: [96, 89, 90, 95],
    recall: [94, 87, 88, 96],
  },
  city: {
    name: "City mixed distribution",
    samples: 52400,
    latency: 36,
    accuracy: 92.9,
    precision: [95, 88, 89, 94],
    recall: [93, 86, 87, 95],
  },
};

const roadmapPhases = [
  {
    id: "P1",
    title: "Pilot validation",
    timeline: "0-3 months",
    objective: "Prove detection reliability and response workflow in one representative zone.",
    outcomes: ["Acoustic baseline finalized", "False alerts below target threshold"],
    actions: ["Sensor calibration", "Ground truth checks", "Alert workflow setup"],
  },
  {
    id: "P2",
    title: "Ward expansion",
    timeline: "3-9 months",
    objective: "Scale from pilot to multi-ward operations with repeatable field routines.",
    outcomes: ["Priority repair routing operational", "Weekly reliability dashboard adopted"],
    actions: ["Coverage expansion", "Field team routing", "Weekly performance reviews"],
  },
  {
    id: "P3",
    title: "City operations",
    timeline: "9-18 months",
    objective: "Move to city-grade operations with SLA-linked monitoring and reporting.",
    outcomes: ["24x7 command center readiness", "Carbon and NRW reporting standardized"],
    actions: ["24x7 dashboard", "SLA automation", "Carbon and NRW reporting"],
  },
  {
    id: "P4",
    title: "State replication",
    timeline: "18+ months",
    objective: "Institutionalize the model for multi-city rollout and procurement reuse.",
    outcomes: ["Replication playbook published", "Cross-city benchmarks in place"],
    actions: ["Procurement framework", "Playbook handoff", "Multi-city benchmarking"],
  },
];

function getZoneColor(area) {
  if (area.status === "visited") return "#4fae62";
  if (area.risk === "high") return "#d14545";
  return "#e29a2f";
}

function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [scenario, setScenario] = useState("burst");
  const [dailyLossMl, setDailyLossMl] = useState(5);
  const [recoverablePct, setRecoverablePct] = useState(38);
  const [energyPerMl, setEnergyPerMl] = useState(500);
  const [waterTariffPerKl, setWaterTariffPerKl] = useState(42);
  const [analysisMonths, setAnalysisMonths] = useState(12);
  const [deploymentCapexLakh, setDeploymentCapexLakh] = useState(28);
  const [areas, setAreas] = useState(zoneAreas);
  const [areaFilter, setAreaFilter] = useState("all");
  const [activeAreaId, setActiveAreaId] = useState(zoneAreas[0].id);
  const [solutionStep, setSolutionStep] = useState(solutionSteps[0].id);
  const [modelDataset, setModelDataset] = useState("ward");
  const [modelThreshold, setModelThreshold] = useState(72);
  const [focusClass, setFocusClass] = useState("Burst");
  const [roadmapPhase, setRoadmapPhase] = useState(0);
  const [showPipes, setShowPipes] = useState(true);
  const [showLeaks, setShowLeaks] = useState(true);
  const [pipeMaterial, setPipeMaterial] = useState("pvc");
  const [coupling, setCoupling] = useState(68);
  const [solutionSignal, setSolutionSignal] = useState("burst");
  const [tdoaUs, setTdoaUs] = useState(9);
  const [isLiveRunning, setIsLiveRunning] = useState(true);
  const [autoMode, setAutoMode] = useState(true);
  const [liveTick, setLiveTick] = useState(0);
  const [livePacket, setLivePacket] = useState(1024);
  const [liveLatencyMs, setLiveLatencyMs] = useState(36);
  const [liveSeries, setLiveSeries] = useState(() => Array.from({ length: 72 }, () => 0));
  const [liveEvents, setLiveEvents] = useState([
    { id: 1, level: "info", msg: "Sensor S1 stream initialized", ago: "just now" },
    { id: 2, level: "ok", msg: "Baseline profile loaded for Zone 4B", ago: "15 sec ago" },
  ]);

  const currentScenario = scenarioData[scenario];
  const currentStep = solutionSteps.find((step) => step.id === solutionStep) || solutionSteps[0];
  const material = materialProfiles[pipeMaterial];
  const climateLeakMl = CLIMATE_BASELINE.leakMlPerDay;
  const climateRecoveryPct = CLIMATE_BASELINE.recoveryPct;
  const climateEnergyPerMl = CLIMATE_BASELINE.energyPerMl;

  const areaSummary = useMemo(() => {
    const pending = areas.filter((area) => area.status === "pending").length;
    const visited = areas.filter((area) => area.status === "visited").length;
    const highRisk = areas.filter((area) => area.risk === "high").length;
    return { pending, visited, highRisk };
  }, [areas]);

  const filteredAreas = useMemo(() => {
    if (areaFilter === "all") return areas;
    if (areaFilter === "high") return areas.filter((area) => area.risk === "high");
    return areas.filter((area) => area.status === areaFilter);
  }, [areaFilter, areas]);

  const activeArea = areas.find((area) => area.id === activeAreaId) || areas[0];

  const calculator = useMemo(() => {
    const recoverableMlPerDay = dailyLossMl * (recoverablePct / 100);
    const energySavedPerDay = recoverableMlPerDay * energyPerMl;
    const co2KgPerDay = energySavedPerDay * 0.82;
    const annualWaterMl = recoverableMlPerDay * 365;
    const annualCo2Tons = (co2KgPerDay * 365) / 1000;
    const treeEquivalent = Math.round(annualCo2Tons * 45);
    const waterRecoveredKlPerDay = recoverableMlPerDay * 1000;
    const waterSavingsPerDayRs = waterRecoveredKlPerDay * waterTariffPerKl;
    const energySavingsPerDayRs = energySavedPerDay * 8.1;
    const co2SavingsPerDayRs = (co2KgPerDay / 1000) * 1400;
    const totalSavingsPerDayRs = waterSavingsPerDayRs + energySavingsPerDayRs + co2SavingsPerDayRs;
    const monthlySavingsRs = totalSavingsPerDayRs * 30;
    const capexRs = deploymentCapexLakh * 100000;
    const paybackMonths = capexRs / Math.max(1, monthlySavingsRs);
    const periodSavingsRs = monthlySavingsRs * analysisMonths;
    const roiPct = ((periodSavingsRs - capexRs) / Math.max(1, capexRs)) * 100;

    return {
      recoverableMlPerDay,
      energySavedPerDay,
      co2KgPerDay,
      annualWaterMl,
      annualCo2Tons,
      treeEquivalent,
      waterSavingsPerDayRs,
      energySavingsPerDayRs,
      co2SavingsPerDayRs,
      totalSavingsPerDayRs,
      monthlySavingsRs,
      paybackMonths,
      roiPct,
      capexRs,
    };
  }, [dailyLossMl, recoverablePct, energyPerMl, waterTariffPerKl, deploymentCapexLakh, analysisMonths]);

  const calcSeries = useMemo(() => {
    const months = Array.from({ length: analysisMonths }, (_, index) => index + 1);
    const seasonality = [0.94, 0.97, 1.0, 1.03, 1.07, 1.1, 1.06, 1.01, 0.98, 0.96, 0.93, 0.95];
    return months.map((month) => {
      const factor = seasonality[(month - 1) % seasonality.length];
      const valueRs = calculator.monthlySavingsRs * factor;
      return { month, valueRs };
    });
  }, [analysisMonths, calculator.monthlySavingsRs]);

  const calcSeriesPath = useMemo(() => {
    if (calcSeries.length === 0) return "";
    const maxVal = Math.max(...calcSeries.map((item) => item.valueRs));
    return calcSeries
      .map((item, index) => {
        const x = 16 + (index / Math.max(1, calcSeries.length - 1)) * 620;
        const y = 176 - (item.valueRs / Math.max(1, maxVal)) * 142;
        return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
  }, [calcSeries]);

  const savingsBreakdown = useMemo(() => {
    const parts = [
      { key: "water", label: "Water value", value: calculator.waterSavingsPerDayRs, color: "#00cdb8" },
      { key: "energy", label: "Energy saved", value: calculator.energySavingsPerDayRs, color: "#1a8cff" },
      { key: "carbon", label: "Carbon offset", value: calculator.co2SavingsPerDayRs, color: "#2dd67a" },
    ];
    const total = parts.reduce((sum, part) => sum + part.value, 0);
    let start = -90;
    return parts.map((part) => {
      const pct = (part.value / Math.max(1, total)) * 100;
      const sweep = (pct / 100) * 360;
      const segment = { ...part, pct, start, end: start + sweep };
      start += sweep;
      return segment;
    });
  }, [calculator.waterSavingsPerDayRs, calculator.energySavingsPerDayRs, calculator.co2SavingsPerDayRs]);

  const compareBars = useMemo(() => {
    const beforeWater = dailyLossMl;
    const afterWater = Math.max(0.3, dailyLossMl - calculator.recoverableMlPerDay);
    const beforeCo2 = (dailyLossMl * energyPerMl * 0.82) / 1000;
    const afterCo2 = ((dailyLossMl - calculator.recoverableMlPerDay) * energyPerMl * 0.82) / 1000;
    return [
      { label: "Water loss (ML/day)", before: beforeWater, after: afterWater },
      { label: "CO2 load (t/day)", before: beforeCo2, after: afterCo2 },
    ];
  }, [dailyLossMl, calculator.recoverableMlPerDay, energyPerMl]);

  const climateInfographic = useMemo(() => {
    const recoveredMl = climateLeakMl * (climateRecoveryPct / 100);
    const residualMl = Math.max(0, climateLeakMl - recoveredMl);
    const energyAvoidedKwh = recoveredMl * climateEnergyPerMl;
    const co2AvoidedKg = energyAvoidedKwh * 0.82;
    const householdsEquivalent = Math.round((recoveredMl * 1000000) / 550);
    const tankerTripsAvoided = Math.round((recoveredMl * 1000000) / 12000);

    return {
      recoveredMl,
      residualMl,
      energyAvoidedKwh,
      co2AvoidedKg,
      householdsEquivalent,
      tankerTripsAvoided,
    };
  }, [climateLeakMl, climateRecoveryPct, climateEnergyPerMl]);

  const climateSummary = useMemo(() => {
    const withoutEnergyKwh = climateLeakMl * climateEnergyPerMl;
    const withoutCo2Kg = withoutEnergyKwh * 0.82;
    const energySavedPct = (climateInfographic.energyAvoidedKwh / Math.max(1, withoutEnergyKwh)) * 100;
    const co2SavedPct = (climateInfographic.co2AvoidedKg / Math.max(1, withoutCo2Kg)) * 100;
    return {
      withoutEnergyKwh,
      withoutCo2Kg,
      energySavedPct,
      co2SavedPct,
      annualWaterRecoveredMl: climateInfographic.recoveredMl * 365,
    };
  }, [climateLeakMl, climateEnergyPerMl, climateInfographic.energyAvoidedKwh, climateInfographic.co2AvoidedKg, climateInfographic.recoveredMl]);

  const overviewClimateCompare = useMemo(() => {
    const withoutPipeWhisper = {
      leakMl: climateLeakMl,
      energyKwh: climateLeakMl * climateEnergyPerMl,
    };
    const withPipeWhisper = {
      leakMl: climateInfographic.residualMl,
      energyKwh: climateInfographic.residualMl * climateEnergyPerMl,
    };

    const withoutCo2Kg = withoutPipeWhisper.energyKwh * 0.82;
    const withCo2Kg = withPipeWhisper.energyKwh * 0.82;
    const leakReductionPct = ((withoutPipeWhisper.leakMl - withPipeWhisper.leakMl) / Math.max(0.01, withoutPipeWhisper.leakMl)) * 100;
    const energyReductionPct = ((withoutPipeWhisper.energyKwh - withPipeWhisper.energyKwh) / Math.max(1, withoutPipeWhisper.energyKwh)) * 100;

    return {
      without: { ...withoutPipeWhisper, co2Kg: withoutCo2Kg },
      with: { ...withPipeWhisper, co2Kg: withCo2Kg },
      leakReductionPct,
      energyReductionPct,
      annualCo2AvoidedTons: (climateInfographic.co2AvoidedKg * 365) / 1000,
    };
  }, [climateLeakMl, climateEnergyPerMl, climateInfographic.co2AvoidedKg, climateInfographic.residualMl]);

  const climateSeries = useMemo(() => {
    const factors = [0.92, 0.95, 0.99, 1.03, 1.06, 1.1, 1.07, 1.01, 0.98, 0.96, 0.93, 0.95];
    return factors.map((factor, idx) => ({
      month: idx + 1,
      value: (climateInfographic.co2AvoidedKg * 30 * factor) / 1000,
    }));
  }, [climateInfographic.co2AvoidedKg]);

  const climateSeriesPath = useMemo(() => {
    if (climateSeries.length === 0) return "";
    const maxVal = Math.max(...climateSeries.map((point) => point.value));
    return climateSeries
      .map((point, index) => {
        const x = 20 + (index / Math.max(1, climateSeries.length - 1)) * 510;
        const y = 130 - (point.value / Math.max(1, maxVal)) * 95;
        return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
  }, [climateSeries]);

  const modelMetrics = useMemo(() => {
    const baseline = modelBaselines[modelDataset];
    const t = modelThreshold / 100;
    const precision = baseline.precision.map((value) => Math.min(99, Math.max(65, value + (t - 0.7) * 18)));
    const recall = baseline.recall.map((value) => Math.min(99, Math.max(55, value - (t - 0.7) * 20)));
    const f1 = precision.map((p, idx) => (2 * p * recall[idx]) / Math.max(1, p + recall[idx]));
    const macroF1 = f1.reduce((sum, value) => sum + value, 0) / f1.length;
    const accuracy = Math.min(99, Math.max(70, baseline.accuracy + (t - 0.7) * 3.2));
    const classIndex = modelClasses.indexOf(focusClass);

    const confusion = recall.map((tp, row) => {
      const rem = Math.max(0, 100 - tp);
      const spread = [0.55, 0.3, 0.15];
      const rowData = [];
      let k = 0;
      for (let col = 0; col < modelClasses.length; col += 1) {
        if (col === row) {
          rowData.push(tp);
        } else {
          rowData.push(rem * spread[k]);
          k += 1;
        }
      }
      return rowData;
    });

    const rocThresholds = [0.5, 0.6, 0.7, 0.8, 0.9, 0.95];
    const rocPoints = rocThresholds.map((thr) => {
      const x = 560 - ((1 - thr) / 0.5) * 520;
      const y = 160 - Math.max(0.15, 0.98 - (thr - 0.5) * 0.9) * 130;
      return { x, y, label: thr };
    });

    const rocPath = rocPoints
      .map((point, idx) => `${idx === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
      .join(" ");

    return {
      baseline,
      precision,
      recall,
      f1,
      macroF1,
      accuracy,
      classIndex,
      confusion,
      rocPath,
      rocPoints,
    };
  }, [modelDataset, modelThreshold, focusClass]);

  const liveWavePath = useMemo(() => {
    if (liveSeries.length === 0) return "";
    return liveSeries
      .map((point, index) => {
        const x = 12 + (index / (liveSeries.length - 1)) * 640;
        const y = 86 - point * 58;
        return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
      })
      .join(" ");
  }, [liveSeries]);

  const liveFftBins = useMemo(() => {
    const bins = 16;
    const chunk = Math.max(1, Math.floor(liveSeries.length / bins));
    return Array.from({ length: bins }, (_, index) => {
      const slice = liveSeries.slice(index * chunk, (index + 1) * chunk);
      const avg = slice.reduce((sum, value) => sum + Math.abs(value), 0) / Math.max(1, slice.length);
      return Math.max(6, Math.round(avg * 92));
    });
  }, [liveSeries]);

  const liveInference = useMemo(() => {
    const base = scenarioData[scenario].bars;
    const jittered = base.map((value, index) => {
      const jitter = (Math.sin(liveTick / (4 + index)) + Math.cos(liveTick / (6 + index * 0.8))) * 1.8;
      return Math.max(1, value + jitter);
    });
    const total = jittered.reduce((sum, value) => sum + value, 0);
    const normalized = jittered.map((value) => Math.round((value / total) * 100));
    const maxVal = Math.max(...normalized);
    const maxIndex = normalized.indexOf(maxVal);
    const labels = ["Normal", "Drip", "Fracture", "Burst"];

    return {
      bars: normalized,
      topLabel: labels[maxIndex],
      confidence: maxVal,
    };
  }, [scenario, liveTick]);

  useEffect(() => {
    if (!isLiveRunning) return undefined;

    const interval = setInterval(() => {
      setLiveTick((tick) => tick + 1);
      setLivePacket((packet) => packet + 1);
      setLiveLatencyMs(24 + Math.round(Math.random() * 24));

      setLiveSeries((current) => {
        const t = (Date.now() % 100000) / 1000;
        const ampByScenario = {
          normal: 0.24,
          drip: 0.38,
          fracture: 0.58,
          burst: 0.78,
        };
        const amp = ampByScenario[scenario] || 0.4;
        const nextPoint =
          Math.sin(t * 9.4) * amp +
          Math.sin(t * 16.2) * amp * 0.55 +
          (Math.random() - 0.5) * amp * 0.28;
        return [...current.slice(1), nextPoint];
      });

      if (autoMode && Math.random() < 0.035) {
        const keys = Object.keys(scenarioData);
        const nextScenario = keys[Math.floor(Math.random() * keys.length)];
        setScenario(nextScenario);
      }

      if (Math.random() < 0.08) {
        const eventTemplates = {
          normal: { level: "ok", msg: "Flow pattern within baseline envelope" },
          drip: { level: "warn", msg: "Low-intensity drip signature detected" },
          fracture: { level: "warn", msg: "Fracture harmonics increasing" },
          burst: { level: "critical", msg: "Burst acoustic spike exceeds threshold" },
        };
        const event = eventTemplates[scenario] || eventTemplates.normal;
        setLiveEvents((current) => [
          { id: Date.now(), level: event.level, msg: event.msg, ago: "just now" },
          ...current.slice(0, 4),
        ]);
      }
    }, 120);

    return () => clearInterval(interval);
  }, [isLiveRunning, scenario, autoMode]);

  const piezoStats = useMemo(() => {
    const sensitivityMv = 240 * material.gain * (0.65 + coupling / 120);
    const snrDb = 16 + material.gain * 9 + coupling * 0.11;
    const nyquistHz = 500;
    return {
      sensitivityMv,
      snrDb,
      nyquistHz,
      dampingFactor: material.damping,
    };
  }, [material, coupling]);

  const waveformPoints = useMemo(() => {
    const preset = signalPresets[solutionSignal];
    const amp = material.gain * (0.7 + coupling / 160);
    return preset.map((value, index) => {
      const x = 20 + index * 34;
      const y = 120 - value * amp * 95;
      return `${x},${y.toFixed(2)}`;
    }).join(" ");
  }, [solutionSignal, material.gain, coupling]);

  const fftBars = useMemo(() => {
    const preset = signalPresets[solutionSignal];
    return preset.map((value, index) => {
      const weighted = value * material.gain * (0.85 + coupling / 150);
      return {
        band: `${index * 30}-${index * 30 + 30}Hz`,
        height: Math.max(8, Math.round(weighted * 110)),
      };
    });
  }, [solutionSignal, material.gain, coupling]);

  const triangulation = useMemo(() => {
    const distanceM = 30;
    const velocity = 1400;
    const dt = tdoaUs / 1000000;
    const raw = (distanceM + velocity * dt) / 2;
    const leakPosM = Math.min(distanceM, Math.max(0, raw));
    return {
      distanceM,
      leakPosM,
      leftM: leakPosM,
      rightM: distanceM - leakPosM,
      dt,
    };
  }, [tdoaUs]);

  const updateAreaStatus = (id, status) => {
    setAreas((current) =>
      current.map((area) =>
        area.id === id
          ? {
              ...area,
              status,
              lastVisited: status === "visited" ? "just now" : area.lastVisited,
            }
          : area,
      ),
    );
  };

  const resetLiveDemo = () => {
    setLiveTick(0);
    setLivePacket(1024);
    setLiveLatencyMs(36);
    setLiveSeries(Array.from({ length: 72 }, () => 0));
    setLiveEvents([
      { id: Date.now(), level: "info", msg: "Live pipeline reset", ago: "just now" },
    ]);
    setScenario("burst");
    setIsLiveRunning(true);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          PIPEWHISPER
        </div>
        <div className="badge-row">
          <span className="badge badge-cyan">SDG 6</span>
          <span className="badge badge-amber">SDG 11</span>
          <span className="badge badge-green">SDG 13</span>
        </div>
      </header>

      <main className="layout">
        <aside className="tabs-panel">
          <p className="panel-label">Navigation</p>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
            >
              <span>{tab.label}</span>
              <small>{tab.desc}</small>
            </button>
          ))}
        </aside>

        <section className="content-panel">
          {activeTab === "overview" && (
            <div className="tab-view">
              <p className="eyebrow">Judge briefing</p>
              <h1>
                FIND LEAKS FAST.<br />
                <span>REDUCE WATER LOSS.</span>
              </h1>
              <p className="lead">
                PipeWhisper is an end-to-end leak intelligence system for municipal water networks.
                It combines sensing, machine learning, and field operations workflow into one decision
                dashboard so utilities can move from delayed detection to proactive intervention.
              </p>

              <div className="overview-brief-grid">
                {judgeOverview.map((item) => (
                  <article key={item.title} className="overview-brief-card">
                    <p className="panel-label">{item.title}</p>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>

              <div className="metric-grid">
                <article className="metric-card">
                  <h3>2.3 s</h3>
                  <p>Detection response time</p>
                </article>
                <article className="metric-card">
                  <h3>50B L/day</h3>
                  <p>Estimated daily water loss baseline</p>
                </article>
                <article className="metric-card">
                  <h3>Less than 50 cm</h3>
                  <p>Target location precision</p>
                </article>
                <article className="metric-card">
                  <h3>Rs 14,000 Cr</h3>
                  <p>Annual treated-water loss impact</p>
                </article>
              </div>

              <section className="overview-impact-compare">
                <div className="overview-impact-head">
                  <p className="panel-label">Judge spotlight</p>
                  <h3>Climate impact comparison: before vs after PipeWhisper</h3>
                  <p>
                    Same network assumptions, two operating modes. This makes the environmental
                    difference explicit in one glance.
                  </p>
                </div>
                <div className="overview-impact-grid">
                  <article className="impact-card baseline">
                    <p className="panel-label">Without PipeWhisper</p>
                    <ul className="roadmap-list">
                      <li>Leakage handled mostly after visible failure</li>
                      <li>{overviewClimateCompare.without.leakMl.toFixed(2)} ML/day leakage burden</li>
                      <li>{overviewClimateCompare.without.energyKwh.toFixed(0)} kWh/day treatment + pumping load</li>
                      <li>{overviewClimateCompare.without.co2Kg.toFixed(0)} kg CO2/day indirect emissions</li>
                    </ul>
                  </article>

                  <div className="impact-vs" aria-hidden="true">VS</div>

                  <article className="impact-card improved">
                    <p className="panel-label">With PipeWhisper</p>
                    <ul className="roadmap-list">
                      <li>Earlier anomaly detection and targeted field repair</li>
                      <li>{overviewClimateCompare.with.leakMl.toFixed(2)} ML/day residual leakage</li>
                      <li>{overviewClimateCompare.with.energyKwh.toFixed(0)} kWh/day remaining treatment load</li>
                      <li>{overviewClimateCompare.with.co2Kg.toFixed(0)} kg CO2/day remaining emissions</li>
                    </ul>
                  </article>
                </div>
                <div className="overview-impact-kpis">
                  <article>
                    <strong>{overviewClimateCompare.leakReductionPct.toFixed(1)}%</strong>
                    <p>Leakage reduction potential</p>
                  </article>
                  <article>
                    <strong>{overviewClimateCompare.energyReductionPct.toFixed(1)}%</strong>
                    <p>Energy-load reduction potential</p>
                  </article>
                  <article>
                    <strong>{overviewClimateCompare.annualCo2AvoidedTons.toFixed(1)} tCO2/yr</strong>
                    <p>Avoided emissions from current assumptions</p>
                  </article>
                </div>
              </section>

              <section className="overview-flow-panel">
                <h4>How the system works in practice</h4>
                <div className="overview-flow-steps">
                  {judgeFlow.map((step, index) => (
                    <article key={step} className="overview-flow-step">
                      <span>{index + 1}</span>
                      <p>{step}</p>
                    </article>
                  ))}
                </div>
              </section>

              <div className="quick-actions">
                <button type="button" className="chip active" onClick={() => setActiveTab("operations")}>Open operations map</button>
                <button type="button" className="chip" onClick={() => setActiveTab("calculator")}>Open impact calculator</button>
                <button type="button" className="chip" onClick={() => setActiveTab("solution")}>See technical flow</button>
              </div>
            </div>
          )}

          {activeTab === "operations" && (
            <div className="tab-view">
              <h2>Operations Map</h2>
              <p className="lead">Interactive city map with visited and pending zones, leaks, and field-ready actions.</p>

              <div className="ops-kpi-grid">
                <article className="ops-kpi-card"><p>Active leaks</p><h3 className="kpi-red">2</h3><small>+1 since yesterday</small></article>
                <article className="ops-kpi-card"><p>Est. loss today</p><h3 className="kpi-amber">5,097 L</h3><small>Rs 1,240 treated water</small></article>
                <article className="ops-kpi-card"><p>Detection time</p><h3 className="kpi-cyan">2.3 s</h3><small>vs manual 4-6 h</small></article>
                <article className="ops-kpi-card"><p>Pipe health</p><h3 className="kpi-blue">71%</h3><small>A-07 currently degraded</small></article>
              </div>

              <div className="map-control-row">
                <div className="area-chip-row">
                  <button type="button" className={`chip ${areaFilter === "all" ? "active" : ""}`} onClick={() => setAreaFilter("all")}>all ({areas.length})</button>
                  <button type="button" className={`chip ${areaFilter === "pending" ? "active" : ""}`} onClick={() => setAreaFilter("pending")}>pending ({areaSummary.pending})</button>
                  <button type="button" className={`chip ${areaFilter === "visited" ? "active" : ""}`} onClick={() => setAreaFilter("visited")}>visited ({areaSummary.visited})</button>
                  <button type="button" className={`chip ${areaFilter === "high" ? "active" : ""}`} onClick={() => setAreaFilter("high")}>high risk ({areaSummary.highRisk})</button>
                </div>
                <div className="toggle-row">
                  <label><input type="checkbox" checked={showPipes} onChange={(e) => setShowPipes(e.target.checked)} /> pipes</label>
                  <label><input type="checkbox" checked={showLeaks} onChange={(e) => setShowLeaks(e.target.checked)} /> leaks</label>
                </div>
              </div>

              <div className="ops-grid">
                <section className="ops-panel map-panel">
                  <MapContainer center={[18.5235, 73.8587]} zoom={16} className="leaflet-map" scrollWheelZoom>
                    <TileLayer
                      attribution='&copy; OpenStreetMap contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {filteredAreas.map((area) => (
                      <Polygon
                        key={area.id}
                        positions={area.coords}
                        pathOptions={{
                          color: getZoneColor(area),
                          weight: activeAreaId === area.id ? 4 : 2,
                          fillOpacity: area.status === "visited" ? 0.35 : 0.2,
                        }}
                        eventHandlers={{ click: () => setActiveAreaId(area.id) }}
                      >
                        <Popup>
                          <strong>{area.name}</strong>
                          <br />
                          Status: {area.status}
                          <br />
                          Risk: {area.risk}
                          <br />
                          Issues: {area.issues}
                        </Popup>
                      </Polygon>
                    ))}

                    {showPipes && (
                      <Polyline
                        positions={[
                          [18.5246, 73.8569],
                          [18.5238, 73.8577],
                          [18.5232, 73.8588],
                          [18.5224, 73.8602],
                        ]}
                        pathOptions={{ color: "#2f7ec8", weight: 4, opacity: 0.7 }}
                      />
                    )}

                    {showLeaks && leaks.map((leak) => (
                      <CircleMarker
                        key={leak.id}
                        center={leak.position}
                        radius={6 + leak.severity * 0.7}
                        pathOptions={{ color: leak.severity >= 8 ? "#d14545" : "#e29a2f", fillOpacity: 0.55 }}
                      >
                        <Popup>
                          <strong>{leak.label}</strong>
                          <br />
                          Segment: {leak.segment}
                          <br />
                          Severity: {leak.severity}/10
                        </Popup>
                      </CircleMarker>
                    ))}
                  </MapContainer>
                  <div className="map-legend">
                    <span><i className="dot red" />high-risk pending</span>
                    <span><i className="dot amber" />pending watch</span>
                    <span><i className="dot green" />visited</span>
                    <span><i className="dot blue" />pipe line</span>
                  </div>
                </section>

                <section className="ops-panel">
                  <h4>Area detail</h4>
                  <div className="area-detail">
                    <h5>{activeArea.name}</h5>
                    <p className="muted">Area ID: {activeArea.id}</p>
                    <ul>
                      <li>Status: {activeArea.status}</li>
                      <li>Risk level: {activeArea.risk}</li>
                      <li>Open issues: {activeArea.issues}</li>
                      <li>Last visited: {activeArea.lastVisited}</li>
                    </ul>
                    <div className="area-actions">
                      <button type="button" className="btn-mark-visited" onClick={() => updateAreaStatus(activeArea.id, "visited")}>Mark visited</button>
                      <button type="button" className="btn-mark-pending" onClick={() => updateAreaStatus(activeArea.id, "pending")}>Mark pending</button>
                    </div>
                  </div>

                  <h4 className="subheading">Alerts · last 24 h</h4>
                  <div className="alert-stack">
                    {alertsData.map((alert) => (
                      <article key={alert.id} className={`alert-card ${alert.type}`}>
                        <div className="alert-head"><p>{alert.title}</p><strong>severity {alert.severity}/10</strong></div>
                        <p className="alert-sub">{alert.segment} · {alert.detail} · {alert.age}</p>
                        <div className="severity-track"><div className="severity-fill" style={{ width: `${alert.severity * 10}%` }} /></div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>

              <section className="ops-panel health-log-panel">
                <h4>Pipe health log</h4>
                <div className="health-table-wrap">
                  <table className="health-table">
                    <thead>
                      <tr><th>Segment</th><th>Last inspected</th><th>Health score</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {healthLog.map((row) => (
                        <tr key={row.segment}>
                          <td>{row.segment}</td>
                          <td>{row.inspected}</td>
                          <td>{row.score} / 100</td>
                          <td><span className={`status-pill ${row.status}`}>{row.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {activeTab === "solution" && (
            <div className="tab-view">
              <h2>Solution Flow</h2>
              <p className="lead">
                This is the core of PipeWhisper. Explore each stage with engineering diagrams,
                signal graphs, and a physically accurate piezo mounting figure.
              </p>
              <div className="scenario-row">
                {solutionSteps.map((step) => (
                  <button
                    key={step.id}
                    type="button"
                    className={`chip ${solutionStep === step.id ? "active" : ""}`}
                    onClick={() => setSolutionStep(step.id)}
                  >
                    {step.title}
                  </button>
                ))}
              </div>

              <div className="focus-panel">
                <h3>{currentStep.title}</h3>
                <p>{currentStep.detail}</p>
                <p className="mono-highlight">{currentStep.metrics}</p>
              </div>

              <div className="solution-layout">
                <section className="ops-panel">
                  <h4>Figure A · Piezo sensor mounting on pipe</h4>
                  <div className="piezo-figure">
                    <svg viewBox="0 0 680 280" role="img" aria-label="Piezo sensor clamp diagram">
                      <rect x="40" y="86" width="600" height="110" rx="55" className="pipe-shell" />
                      <rect x="40" y="116" width="600" height="50" rx="25" className="pipe-water" />
                      <rect x="240" y="52" width="200" height="36" rx="9" className="sensor-pad" />
                      <rect x="225" y="43" width="230" height="14" rx="7" className="strap" />
                      <rect x="225" y="88" width="230" height="14" rx="7" className="strap" />
                      <line x1="340" y1="52" x2="340" y2="12" className="wire" />
                      <line x1="355" y1="52" x2="355" y2="16" className="wire" />
                      <rect x="320" y="0" width="56" height="18" rx="4" className="esp-box" />

                      <path d="M95 140 C120 120, 145 160, 170 140 C195 120, 220 160, 245 140" className="acoustic-wave" />
                      <path d="M430 140 C455 120, 480 160, 505 140 C530 120, 555 160, 580 140" className="acoustic-wave" />

                      <text x="318" y="76">PIEZO DISC</text>
                      <text x="320" y="13">ESP32 ADC</text>
                      <text x="72" y="108">PIPE WALL</text>
                      <text x="74" y="147">WATER FLOW</text>
                      <text x="86" y="214">Leak vibration wavefront</text>
                    </svg>
                  </div>

                  <div className="slider-grid solution-controls">
                    <label>
                      Pipe material:
                      <div className="scenario-row compact-row">
                        {Object.entries(materialProfiles).map(([id, item]) => (
                          <button
                            key={id}
                            type="button"
                            className={`chip ${pipeMaterial === id ? "active" : ""}`}
                            onClick={() => setPipeMaterial(id)}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </label>
                    <label>
                      Sensor coupling quality: <strong>{coupling}%</strong>
                      <input
                        type="range"
                        min="30"
                        max="100"
                        step="1"
                        value={coupling}
                        onChange={(e) => setCoupling(Number(e.target.value))}
                      />
                    </label>
                  </div>

                  <div className="metric-grid three-col compact-metrics">
                    <article className="metric-card">
                      <h3>{piezoStats.sensitivityMv.toFixed(0)} mV/g</h3>
                      <p>Effective sensitivity</p>
                    </article>
                    <article className="metric-card">
                      <h3>{piezoStats.snrDb.toFixed(1)} dB</h3>
                      <p>Estimated signal-to-noise</p>
                    </article>
                    <article className="metric-card">
                      <h3>{piezoStats.nyquistHz} Hz</h3>
                      <p>Nyquist for 1 kHz sampling</p>
                    </article>
                  </div>
                </section>

                <section className="ops-panel">
                  <h4>Figure B · Signal waveform and FFT bands</h4>
                  <div className="scenario-row compact-row">
                    {Object.keys(signalPresets).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        className={`chip ${solutionSignal === kind ? "active" : ""}`}
                        onClick={() => setSolutionSignal(kind)}
                      >
                        {kind}
                      </button>
                    ))}
                  </div>

                  <div className="signal-plot">
                    <svg viewBox="0 0 580 180" role="img" aria-label="Waveform plot">
                      <line x1="20" y1="140" x2="560" y2="140" className="axis" />
                      <line x1="20" y1="20" x2="20" y2="140" className="axis" />
                      <polyline points={waveformPoints} className="wave-line" />
                      <text x="22" y="16">Amplitude</text>
                      <text x="500" y="164">Time window</text>
                    </svg>
                  </div>

                  <div className="fft-grid">
                    {fftBars.map((bar) => (
                      <div key={bar.band} className="fft-item" title={bar.band}>
                        <div className="fft-visual" style={{ height: `${bar.height}px` }} />
                      </div>
                    ))}
                  </div>
                  <p className="mono-highlight">Dominant band behavior shifts by leak type and coupling quality.</p>
                </section>
              </div>

              <section className="ops-panel triang-panel">
                <h4>Figure C · TDOA geometry (interactive)</h4>
                <p className="lead small-lead">
                  Change time delta between sensors to see how location estimate moves along the pipe.
                </p>
                <label className="tdoa-control">
                  Δt (microseconds): <strong>{tdoaUs} us</strong>
                  <input
                    type="range"
                    min="-20"
                    max="20"
                    step="1"
                    value={tdoaUs}
                    onChange={(e) => setTdoaUs(Number(e.target.value))}
                  />
                </label>

                <div className="tdoa-diagram">
                  <svg viewBox="0 0 700 150" role="img" aria-label="TDOA location figure">
                    <line x1="60" y1="76" x2="640" y2="76" className="pipe-main" />
                    <circle cx="70" cy="76" r="9" className="sensor-dot" />
                    <circle cx="630" cy="76" r="9" className="sensor-dot" />
                    <circle
                      cx={70 + (triangulation.leakPosM / triangulation.distanceM) * 560}
                      cy="76"
                      r="10"
                      className="leak-dot"
                    />

                    <line x1="70" y1="112" x2={70 + (triangulation.leakPosM / triangulation.distanceM) * 560} y2="112" className="measure-left" />
                    <line x1={70 + (triangulation.leakPosM / triangulation.distanceM) * 560} y1="124" x2="630" y2="124" className="measure-right" />

                    <text x="52" y="60">S1</text>
                    <text x="636" y="60">S2</text>
                    <text x={74 + (triangulation.leakPosM / triangulation.distanceM) * 560} y="60">Leak</text>
                    <text x="220" y="106">{triangulation.leftM.toFixed(2)} m</text>
                    <text x="455" y="138">{triangulation.rightM.toFixed(2)} m</text>
                  </svg>
                </div>

                <div className="metric-grid three-col compact-metrics">
                  <article className="metric-card">
                    <h3>{triangulation.leakPosM.toFixed(2)} m</h3>
                    <p>Estimated leak position from S1</p>
                  </article>
                  <article className="metric-card">
                    <h3>{(triangulation.dt * 1000000).toFixed(0)} us</h3>
                    <p>Sensor arrival delta</p>
                  </article>
                  <article className="metric-card">
                    <h3>x = (d + vΔt) / 2</h3>
                    <p>TDOA estimator used in dashboard</p>
                  </article>
                </div>
              </section>
            </div>
          )}

          {activeTab === "live" && (
            <div className="tab-view">
              <h2>Live Demo</h2>
              <p className="lead">
                Streaming simulation of sensor packets, waveform dynamics, FFT energy, and model
                inference. Use controls to run, pause, reset, or switch to auto scenario mode.
              </p>

              <div className="scenario-row">
                {Object.keys(scenarioData).map((key) => (
                  <button key={key} type="button" className={`chip ${scenario === key ? "active" : ""}`} onClick={() => setScenario(key)}>{key}</button>
                ))}
                <button type="button" className={`chip ${isLiveRunning ? "active" : ""}`} onClick={() => setIsLiveRunning((running) => !running)}>
                  {isLiveRunning ? "pause" : "resume"}
                </button>
                <button type="button" className={`chip ${autoMode ? "active" : ""}`} onClick={() => setAutoMode((mode) => !mode)}>
                  {autoMode ? "auto mode on" : "auto mode off"}
                </button>
                <button type="button" className="chip" onClick={resetLiveDemo}>reset</button>
              </div>

              <div className="metric-grid three-col live-kpi-grid">
                <article className="metric-card">
                  <h3>{isLiveRunning ? "LIVE" : "PAUSED"}</h3>
                  <p>Pipeline state</p>
                </article>
                <article className="metric-card">
                  <h3>{livePacket.toLocaleString()}</h3>
                  <p>Packets processed</p>
                </article>
                <article className="metric-card">
                  <h3>{liveLatencyMs} ms</h3>
                  <p>Current infer latency</p>
                </article>
              </div>

              <div className="live-demo-layout">
                <section className="ops-panel">
                  <h4>Sensor stream · S1</h4>
                  <div className="live-wave-plot">
                    <svg viewBox="0 0 664 178" role="img" aria-label="Live waveform plot">
                      <line x1="12" y1="86" x2="652" y2="86" className="axis" />
                      <line x1="12" y1="20" x2="12" y2="156" className="axis" />
                      <path d={liveWavePath} className="wave-line" />
                      <text x="14" y="16">amplitude</text>
                      <text x="566" y="170">time (rolling window)</text>
                    </svg>
                  </div>
                  <div className="fft-grid live-fft-grid">
                    {liveFftBins.map((height, index) => (
                      <div key={`fft-${index}`} className="fft-item" title={`Band ${index + 1}`}>
                        <div className="fft-visual" style={{ height }} />
                      </div>
                    ))}
                  </div>
                </section>

                <section className="ops-panel">
                  <h4>Model inference</h4>
                  <div className="demo-panel live-model-panel">
                    <div>
                      <p className="panel-label">Current detection</p>
                      <h3 style={{ color: currentScenario.color }}>{liveInference.topLabel}</h3>
                      <p className="muted">Confidence: {liveInference.confidence}%</p>
                      <p className="mono-highlight">scenario seed: {scenario}</p>
                    </div>
                    <div className="bar-stack">
                      {["Normal", "Drip", "Fracture", "Burst"].map((label, index) => (
                        <div className="bar-row" key={label}>
                          <span>{label}</span>
                          <div className="bar-track"><div className="bar-fill" style={{ width: `${liveInference.bars[index]}%` }} /></div>
                          <strong>{liveInference.bars[index]}%</strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  <h4 className="subheading">Stream events</h4>
                  <div className="event-log">
                    {liveEvents.map((event) => (
                      <article key={event.id} className={`event-item ${event.level}`}>
                        <span>{event.level}</span>
                        <p>{event.msg}</p>
                        <small>{event.ago}</small>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === "calculator" && (
            <div className="tab-view">
              <h2>Impact Calculator</h2>
              <p className="lead">
                Scenario-based financial and climate simulator with trend graphs, breakdown figures,
                and before/after visual comparison.
              </p>
              <div className="slider-grid">
                <label>
                  Daily leak volume (ML/day): <strong>{dailyLossMl.toFixed(1)}</strong>
                  <input type="range" min="0.5" max="20" step="0.5" value={dailyLossMl} onChange={(e) => setDailyLossMl(Number(e.target.value))} />
                </label>
                <label>
                  Recoverable share (%): <strong>{recoverablePct}%</strong>
                  <input type="range" min="10" max="80" step="1" value={recoverablePct} onChange={(e) => setRecoverablePct(Number(e.target.value))} />
                </label>
                <label>
                  Energy intensity (kWh/ML): <strong>{energyPerMl}</strong>
                  <input type="range" min="200" max="800" step="10" value={energyPerMl} onChange={(e) => setEnergyPerMl(Number(e.target.value))} />
                </label>
                <label>
                  Water tariff (Rs/kL): <strong>{waterTariffPerKl}</strong>
                  <input type="range" min="10" max="90" step="1" value={waterTariffPerKl} onChange={(e) => setWaterTariffPerKl(Number(e.target.value))} />
                </label>
                <label>
                  Deployment CAPEX (lakh Rs): <strong>{deploymentCapexLakh}</strong>
                  <input type="range" min="5" max="150" step="1" value={deploymentCapexLakh} onChange={(e) => setDeploymentCapexLakh(Number(e.target.value))} />
                </label>
                <label>
                  Analysis horizon (months): <strong>{analysisMonths}</strong>
                  <input type="range" min="6" max="36" step="1" value={analysisMonths} onChange={(e) => setAnalysisMonths(Number(e.target.value))} />
                </label>
              </div>
              <div className="metric-grid three-col">
                <article className="metric-card"><h3>{calculator.recoverableMlPerDay.toFixed(2)} ML</h3><p>Recoverable water per day</p></article>
                <article className="metric-card"><h3>{calculator.co2KgPerDay.toFixed(0)} kg</h3><p>CO2 avoided per day</p></article>
                <article className="metric-card"><h3>{calculator.annualCo2Tons.toFixed(1)} t</h3><p>CO2 avoided per year</p></article>
                <article className="metric-card"><h3>{calculator.annualWaterMl.toFixed(0)} ML</h3><p>Annual water recovered</p></article>
                <article className="metric-card"><h3>{calculator.energySavedPerDay.toFixed(0)} kWh</h3><p>Daily energy saved</p></article>
                <article className="metric-card"><h3>{calculator.treeEquivalent}</h3><p>Estimated tree equivalent</p></article>
              </div>

              <div className="calc-viz-grid">
                <section className="ops-panel">
                  <h4>Figure 1 · Monthly savings trend</h4>
                  <div className="calc-line-chart">
                    <svg viewBox="0 0 660 210" role="img" aria-label="Monthly savings trend chart">
                      <line x1="16" y1="176" x2="644" y2="176" className="axis" />
                      <line x1="16" y1="24" x2="16" y2="176" className="axis" />
                      <path d={calcSeriesPath} className="calc-line" />
                      {calcSeries.map((item, index) => {
                        const maxVal = Math.max(...calcSeries.map((point) => point.valueRs));
                        const x = 16 + (index / Math.max(1, calcSeries.length - 1)) * 620;
                        const y = 176 - (item.valueRs / Math.max(1, maxVal)) * 142;
                        return <circle key={`pt-${item.month}`} cx={x} cy={y} r="2.6" className="calc-point" />;
                      })}
                      <text x="20" y="16">Savings (Rs/month)</text>
                      <text x="560" y="198">Month</text>
                    </svg>
                  </div>
                  <div className="calc-summary-row">
                    <article className="metric-card compact-card">
                      <h3>Rs {(calculator.monthlySavingsRs / 100000).toFixed(2)} L</h3>
                      <p>Monthly estimated savings</p>
                    </article>
                    <article className="metric-card compact-card">
                      <h3>{calculator.paybackMonths.toFixed(1)} months</h3>
                      <p>Estimated payback period</p>
                    </article>
                    <article className="metric-card compact-card">
                      <h3>{calculator.roiPct.toFixed(0)}%</h3>
                      <p>ROI over {analysisMonths} months</p>
                    </article>
                  </div>
                </section>

                <section className="ops-panel">
                  <h4>Figure 2 · Savings composition</h4>
                  <div className="calc-donut-wrap">
                    <svg viewBox="0 0 220 220" className="calc-donut" role="img" aria-label="Savings composition donut chart">
                      <circle cx="110" cy="110" r="72" className="donut-track" />
                      {savingsBreakdown.map((part) => {
                        const r = 72;
                        const c = 2 * Math.PI * r;
                        const len = (part.pct / 100) * c;
                        const offset = ((part.start + 90) / 360) * c;
                        return (
                          <circle
                            key={part.key}
                            cx="110"
                            cy="110"
                            r={r}
                            className="donut-segment"
                            style={{
                              stroke: part.color,
                              strokeDasharray: `${len} ${c - len}`,
                              strokeDashoffset: -offset,
                            }}
                          />
                        );
                      })}
                      <text x="110" y="106" textAnchor="middle" className="donut-center-label">Daily</text>
                      <text x="110" y="124" textAnchor="middle" className="donut-center-value">Rs {(calculator.totalSavingsPerDayRs / 1000).toFixed(1)}k</text>
                    </svg>
                    <div className="donut-legend">
                      {savingsBreakdown.map((part) => (
                        <div key={part.key} className="legend-row">
                          <span className="legend-dot" style={{ background: part.color }} />
                          <span>{part.label}</span>
                          <strong>{part.pct.toFixed(1)}%</strong>
                        </div>
                      ))}
                    </div>
                  </div>

                  <h4 className="subheading">Figure 3 · Before vs after</h4>
                  <div className="compare-bars">
                    {compareBars.map((bar) => {
                      const maxVal = Math.max(...compareBars.flatMap((item) => [item.before, item.after]));
                      return (
                        <div key={bar.label} className="compare-row-viz">
                          <p>{bar.label}</p>
                          <div className="compare-track-pair">
                            <div className="compare-bar before" style={{ width: `${(bar.before / maxVal) * 100}%` }} />
                            <div className="compare-bar after" style={{ width: `${(bar.after / maxVal) * 100}%` }} />
                          </div>
                          <small>
                            before {bar.before.toFixed(2)} · after {bar.after.toFixed(2)}
                          </small>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === "climate" && (
            <div className="tab-view">
              <h2>Climate Case</h2>
              <p className="lead">
                One-page climate story with fixed baseline assumptions: see quantified impact and understand why
                leak prevention is a sustainable strategy for cities.
              </p>

              <div className="climate-hero-grid">
                <article className="climate-hero-card">
                  <p className="panel-label">Climate impact snapshot</p>
                  <h3>{Math.round(climateInfographic.co2AvoidedKg * 365 / 1000)} tCO2/yr</h3>
                  <p>Potential annual indirect emissions avoided under the baseline operating assumptions.</p>
                </article>
                <article className="climate-hero-card">
                  <p className="panel-label">Service resilience snapshot</p>
                  <h3>{climateSummary.annualWaterRecoveredMl.toFixed(0)} ML/yr</h3>
                  <p>Recoverable treated water that can be redirected to consumers instead of being lost.</p>
                </article>
              </div>

              <div className="climate-assumptions-row">
                <article>
                  <p className="panel-label">Baseline leakage</p>
                  <strong>{climateLeakMl.toFixed(1)} ML/day</strong>
                </article>
                <article>
                  <p className="panel-label">Recoverable share</p>
                  <strong>{climateRecoveryPct}%</strong>
                </article>
                <article>
                  <p className="panel-label">Energy intensity</p>
                  <strong>{climateEnergyPerMl} kWh/ML</strong>
                </article>
              </div>

              <div className="climate-pathway-row">
                {climateFlowSteps.map((step, index) => (
                  <div key={step} className="climate-pathway-step">
                    <span>{index + 1}</span>
                    <p>{step}</p>
                    {index < climateFlowSteps.length - 1 && <i aria-hidden="true">-&gt;</i>}
                  </div>
                ))}
              </div>

              <div className="climate-infographic-grid">
                <section className="ops-panel">
                  <h4>Before vs after at baseline</h4>
                  <div className="climate-flow-card">
                    <p>Leakage baseline: <strong>{climateLeakMl.toFixed(2)} ML/day</strong></p>
                    <div className="climate-flow-track">
                      <div className="climate-flow-fill recovered" style={{ width: `${climateRecoveryPct}%` }} />
                    </div>
                    <div className="climate-flow-caption">
                      <span>Recovered: {climateInfographic.recoveredMl.toFixed(2)} ML/day</span>
                      <span>Residual: {climateInfographic.residualMl.toFixed(2)} ML/day</span>
                    </div>
                  </div>

                  <div className="climate-before-after">
                    <article>
                      <p className="panel-label">Without PipeWhisper</p>
                      <strong>{climateSummary.withoutEnergyKwh.toFixed(0)} kWh/day</strong>
                      <small>{climateSummary.withoutCo2Kg.toFixed(0)} kg CO2/day · {climateLeakMl.toFixed(2)} ML/day leakage</small>
                    </article>
                    <article>
                      <p className="panel-label">With PipeWhisper</p>
                      <strong>{(climateSummary.withoutEnergyKwh - climateInfographic.energyAvoidedKwh).toFixed(0)} kWh/day</strong>
                      <small>{(climateSummary.withoutCo2Kg - climateInfographic.co2AvoidedKg).toFixed(0)} kg CO2/day · {climateInfographic.residualMl.toFixed(2)} ML/day leakage</small>
                    </article>
                  </div>

                  <div className="climate-reduction-bars">
                    <div className="reduction-row">
                      <p>Energy reduction</p>
                      <div className="reduction-track"><div className="reduction-fill" style={{ width: `${climateSummary.energySavedPct.toFixed(1)}%` }} /></div>
                      <strong>{climateSummary.energySavedPct.toFixed(1)}%</strong>
                    </div>
                    <div className="reduction-row">
                      <p>CO2 reduction</p>
                      <div className="reduction-track"><div className="reduction-fill" style={{ width: `${climateSummary.co2SavedPct.toFixed(1)}%` }} /></div>
                      <strong>{climateSummary.co2SavedPct.toFixed(1)}%</strong>
                    </div>
                  </div>

                  <div className="metric-grid three-col compact-metrics">
                    <article className="metric-card"><h3>{climateInfographic.energyAvoidedKwh.toFixed(0)} kWh</h3><p>Energy avoided/day</p></article>
                    <article className="metric-card"><h3>{climateInfographic.co2AvoidedKg.toFixed(0)} kg</h3><p>CO2 avoided/day</p></article>
                    <article className="metric-card"><h3>{climateInfographic.householdsEquivalent}</h3><p>Daily household equivalent</p></article>
                  </div>
                </section>

                <section className="ops-panel">
                  <h4>Annualized impact trend</h4>
                  <div className="climate-trend-plot">
                    <svg viewBox="0 0 560 170" role="img" aria-label="CO2 abatement trend chart">
                      <line x1="20" y1="130" x2="540" y2="130" className="axis" />
                      <line x1="20" y1="20" x2="20" y2="130" className="axis" />
                      <path d={climateSeriesPath} className="calc-line" />
                      {climateSeries.map((point, index) => {
                        const maxVal = Math.max(...climateSeries.map((item) => item.value));
                        const x = 20 + (index / Math.max(1, climateSeries.length - 1)) * 510;
                        const y = 130 - (point.value / Math.max(1, maxVal)) * 95;
                        return <circle key={`climate-${point.month}`} cx={x} cy={y} r="2.6" className="calc-point" />;
                      })}
                      <text x="24" y="16">tCO2 / month</text>
                      <text x="490" y="152">months</text>
                    </svg>
                  </div>
                  <div className="climate-mini-kpis">
                    <article><strong>{Math.round(climateInfographic.co2AvoidedKg * 365 / 1000)} tCO2/yr</strong><p>annual abatement</p></article>
                    <article><strong>{climateInfographic.tankerTripsAvoided}</strong><p>tanker trips avoided/day</p></article>
                  </div>

                  <div className="focus-panel climate-summary-note">
                    <p className="mono-highlight">Why this is sustainable and easier to adopt</p>
                    <ul className="roadmap-list">
                      {climateImpactChecks.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <div className="climate-pillars-inline">
                      {climateSustainabilityPillars.map((item) => (
                        <article key={item.title}>
                          <p className="panel-label">{item.title}</p>
                          <p>{item.metric}</p>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === "model" && (
            <div className="tab-view">
              <h2>Classification Model</h2>
              <p className="lead">
                Performance dashboard for the 4-class leak classifier (Normal, Drip, Fracture, Burst)
                with threshold tuning, confusion view, and model quality metrics.
              </p>

              <div className="scenario-row">
                {Object.keys(modelBaselines).map((key) => (
                  <button key={key} type="button" className={`chip ${modelDataset === key ? "active" : ""}`} onClick={() => setModelDataset(key)}>
                    {modelBaselines[key].name}
                  </button>
                ))}
              </div>

              <div className="slider-grid model-controls">
                <label>
                  Decision threshold (%): <strong>{modelThreshold}%</strong>
                  <input type="range" min="50" max="95" step="1" value={modelThreshold} onChange={(e) => setModelThreshold(Number(e.target.value))} />
                </label>
              </div>

              <div className="scenario-row compact-row">
                {modelClasses.map((item) => (
                  <button key={item} type="button" className={`chip ${focusClass === item ? "active" : ""}`} onClick={() => setFocusClass(item)}>
                    {item}
                  </button>
                ))}
              </div>

              <div className="metric-grid three-col">
                <article className="metric-card"><h3>{modelMetrics.accuracy.toFixed(1)}%</h3><p>Overall accuracy</p></article>
                <article className="metric-card"><h3>{modelMetrics.macroF1.toFixed(1)}%</h3><p>Macro F1 score</p></article>
                <article className="metric-card"><h3>{modelMetrics.baseline.samples.toLocaleString()}</h3><p>Validation samples</p></article>
                <article className="metric-card"><h3>{modelMetrics.precision[modelMetrics.classIndex].toFixed(1)}%</h3><p>{focusClass} precision</p></article>
                <article className="metric-card"><h3>{modelMetrics.recall[modelMetrics.classIndex].toFixed(1)}%</h3><p>{focusClass} recall</p></article>
                <article className="metric-card"><h3>{modelMetrics.baseline.latency} ms</h3><p>Edge inference latency</p></article>
              </div>

              <div className="model-grid">
                <section className="ops-panel">
                  <h4>Confusion matrix (%)</h4>
                  <div className="confusion-matrix" role="img" aria-label="Model confusion matrix">
                    <div className="matrix-header" />
                    {modelClasses.map((name) => <div key={`col-${name}`} className="matrix-header">{name}</div>)}
                    {modelMetrics.confusion.map((row, rowIdx) => (
                      <Fragment key={`row-${modelClasses[rowIdx]}`}>
                        <div key={`row-label-${modelClasses[rowIdx]}`} className="matrix-header">{modelClasses[rowIdx]}</div>
                        {row.map((value, colIdx) => (
                          <div
                            key={`cell-${rowIdx}-${colIdx}`}
                            className={`matrix-cell ${rowIdx === colIdx ? "diag" : "off"}`}
                            style={{ opacity: 0.32 + value / 140 }}
                          >
                            {value.toFixed(1)}
                          </div>
                        ))}
                      </Fragment>
                    ))}
                  </div>
                  <p className="mono-highlight">Rows = true class, columns = predicted class</p>
                </section>

                <section className="ops-panel">
                  <h4>Precision / Recall by class</h4>
                  <div className="class-metric-stack">
                    {modelClasses.map((item, idx) => (
                      <div key={item} className="class-metric-row">
                        <p>{item}</p>
                        <div className="class-bars">
                          <div className="class-bar precision" style={{ width: `${modelMetrics.precision[idx]}%` }} />
                          <div className="class-bar recall" style={{ width: `${modelMetrics.recall[idx]}%` }} />
                        </div>
                        <small>P {modelMetrics.precision[idx].toFixed(1)}% · R {modelMetrics.recall[idx].toFixed(1)}%</small>
                      </div>
                    ))}
                  </div>

                  <h4 className="subheading">Threshold curve</h4>
                  <div className="model-curve-plot">
                    <svg viewBox="0 0 580 180" role="img" aria-label="Threshold performance curve">
                      <line x1="20" y1="160" x2="560" y2="160" className="axis" />
                      <line x1="20" y1="20" x2="20" y2="160" className="axis" />
                      <path d={modelMetrics.rocPath} className="calc-line" />
                      {modelMetrics.rocPoints.map((point) => (
                        <circle key={`roc-${point.label}`} cx={point.x} cy={point.y} r="3" className="calc-point" />
                      ))}
                      <text x="24" y="18">Higher threshold → higher precision, lower recall</text>
                      <text x="490" y="174">false positive rate</text>
                    </svg>
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === "roadmap" && (
            <div className="tab-view">
              <h2>Roadmap</h2>
              <p className="lead">
                Linear execution plan from pilot to state replication. Read left-to-right for a clear,
                professional rollout sequence.
              </p>

              <div className="roadmap-progress">
                <div className="roadmap-progress-track">
                  <div
                    className="roadmap-progress-fill"
                    style={{ width: `${((roadmapPhase + 1) / roadmapPhases.length) * 100}%` }}
                  />
                </div>
                <p>
                  Current focus: <strong>{roadmapPhases[roadmapPhase].id} · {roadmapPhases[roadmapPhase].title}</strong>
                </p>
              </div>

              <div className="roadmap-linear">
                {roadmapPhases.map((phase, index) => {
                  const status = index < roadmapPhase ? "completed" : index === roadmapPhase ? "active" : "upcoming";
                  return (
                    <article
                      key={phase.id}
                      className={`roadmap-step ${status}`}
                      onClick={() => setRoadmapPhase(index)}
                    >
                      <div className="roadmap-step-head">
                        <span className="roadmap-id">{phase.id}</span>
                        <p className="roadmap-time">{phase.timeline}</p>
                      </div>
                      <h3>{phase.title}</h3>
                      <p className="roadmap-objective">{phase.objective}</p>
                      <p className="mono-highlight">Key deliverables</p>
                      <ul className="roadmap-list">
                        {phase.actions.map((action) => (
                          <li key={action}>{action}</li>
                        ))}
                      </ul>
                      <p className="mono-highlight">Expected outcomes</p>
                      <ul className="roadmap-list outcomes">
                        {phase.outcomes.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
