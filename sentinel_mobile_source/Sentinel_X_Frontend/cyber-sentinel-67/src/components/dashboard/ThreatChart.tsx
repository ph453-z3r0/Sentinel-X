import { GlassCard } from "@/components/ui/GlassCard";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Area, AreaChart } from "recharts";

interface ThreatChartProps {
  data: { date: string; count: number }[];
}

export function ThreatChart({ data }: ThreatChartProps) {
  return (
    <GlassCard className="p-4">
      <h3 className="data-label mb-4">Threats Over Time</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(185, 100%, 50%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(185, 100%, 50%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(215, 15%, 55%)', fontSize: 10 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(215, 15%, 55%)', fontSize: 10 }}
              width={30}
            />
            <Tooltip
              contentStyle={{
                background: 'hsl(240, 8%, 8%)',
                border: '1px solid hsl(240, 6%, 20%)',
                borderRadius: '8px',
                boxShadow: '0 0 20px hsl(185, 100%, 50%, 0.2)'
              }}
              labelStyle={{ color: 'hsl(200, 20%, 95%)' }}
              itemStyle={{ color: 'hsl(185, 100%, 50%)' }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="hsl(185, 100%, 50%)"
              strokeWidth={2}
              fill="url(#threatGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
