import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number;
  icon: string;
  color: string;
}

export default function StatsCard({ title, value, icon, color }: StatsCardProps) {
  const renderIcon = () => {
    const iconClassName = cn(`fas fa-${icon}`);
    const bgClassName = cn(`bg-${color}/10 p-3 rounded-full`);
    const textClassName = cn(`text-${color}`);
    
    return (
      <div className={bgClassName}>
        <i className={`${iconClassName} ${textClassName}`}></i>
      </div>
    );
  };

  const renderSvgIcon = () => {
    let svgIcon;
    const bgClassName = cn(`bg-${color}/10 p-3 rounded-full`);
    const textClassName = cn(`text-${color}`);
    
    if (icon === "bookmark") {
      svgIcon = (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
      );
    } else if (icon === "clock") {
      svgIcon = (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      );
    } else if (icon === "file-export") {
      svgIcon = (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M11 16H9v-6h2"/><path d="m15 16-2-3 2-3"/><path d="M18 13h-5"/></svg>
      );
    }
    
    return (
      <div className={bgClassName}>
        <div className={textClassName}>
          {svgIcon}
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-secondary text-sm">{title}</p>
            <h3 className="text-2xl font-bold">{value}</h3>
          </div>
          {renderSvgIcon()}
        </div>
      </CardContent>
    </Card>
  );
}
