import { Radar, Crosshair, ShieldCheck, ArrowLeftRight, Bell, Zap } from 'lucide-react';
export const steps = [
  { title: 'AUTO SCAN', detail: 'Monitors market conditions', action: 'Monitoring market conditions…', icon: Radar, x: 50, y: 12 },
  { title: 'RULE CHECK', detail: 'Waits for exact trigger', action: 'Waiting for the exact trigger…', icon: Crosshair, x: 82, y: 40 },
  { title: 'RISK CAP', detail: 'Strict position limit', action: 'Applying the strict position limit…', icon: ShieldCheck, x: 70, y: 80 },
  { title: 'AUTO SETTLE', detail: 'Hands-free execution', action: 'Position settling — system executing…', icon: ArrowLeftRight, x: 30, y: 80 },
  { title: 'PHONE ALERT', detail: 'Instant win notification', action: 'Win notification delivered.', icon: Bell, x: 18, y: 40 },
];
export function Workflow({ active }: { active: number }) {
  return <div className="workflow" aria-label="Five-step automated system workflow">
    <svg className="connections" viewBox="0 0 600 340" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="300" cy="172" rx="195" ry="125" className="orbit-guide"/>{steps.map((s,i) => <g key={s.title}><path d={`M300 172 L${s.x*6} ${s.y*3.4}`} className={`signal-line ${i === active ? 'active' : ''}`}/>{i === active && <circle r="3.5" fill="var(--primary)"><animateMotion dur="1.4s" repeatCount="indefinite" path={`M300 172 L${s.x*6} ${s.y*3.4}`}/></circle>}</g>)}</svg>
    <div className="system-core"><div className="core-ring"/><div className="core-inner"><Zap size={29} fill="currentColor"/></div></div>
    {steps.map((s,i) => { const Icon = s.icon; return <div key={s.title} className={`workflow-node ${active === i ? 'active' : ''}`} style={{left:`${s.x}%`,top:`${s.y}%`}} data-testid={`workflow-${i}`} data-active={active === i}><span className="node-icon"><Icon size={20}/></span><div><strong><span className="node-number">0{i+1}</span> {s.title}</strong><p>{s.detail}</p></div><i className="node-light"/></div>; })}
  </div>;
}
