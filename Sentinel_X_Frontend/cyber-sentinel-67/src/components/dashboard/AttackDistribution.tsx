import { GlassCard } from "@/components/ui/GlassCard";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface AttackDistributionProps {
  data: { type: string; count: number; color: string }[];
}

export function AttackDistribution({ data }: AttackDistributionProps) {
  return (
    <GlassCard className="p-4">
      <h3 className="data-label mb-4">Attack Distribution</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={70}
              paddingAngle={2}
              dataKey="count"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color}
                  stroke="transparent"
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'hsl(240, 8%, 8%)',
                border: '1px solid hsl(240, 6%, 20%)',
                borderRadius: '8px',
              }}
              itemStyle={{ color: 'hsl(200, 20%, 95%)' }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              formatter={(value) => (
                <span className="text-xs text-muted-foreground">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
