import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function MessageVolumeChart() {
  const [timeRange, setTimeRange] = useState("7");

  const { data: volumeData, isLoading } = useQuery({
    queryKey: ["/api/dashboard/message-volume", { days: timeRange }],
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-6">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  const chartData = volumeData || [];
  const maxValue = Math.max(
    ...chartData.flatMap(d => [d.whatsapp || 0, d.sms || 0, d.email || 0, d.facebook || 0, d.instagram || 0])
  );

  const getBarHeight = (value: number) => {
    if (maxValue === 0) return 0;
    return Math.max((value / maxValue) * 200, 0);
  };

  const getDayLabel = (dateStr: string, index: number) => {
    if (!dateStr) return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index] || `Day ${index + 1}`;
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  return (
    <Card className="p-6" data-testid="message-volume-chart">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Message Volume</h3>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 3 months</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {chartData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <i className="fas fa-chart-bar text-4xl mb-4"></i>
              <p>No message data available</p>
            </div>
          </div>
        ) : (
          <div className="h-64 flex items-end justify-between space-x-2" data-testid="chart-bars">
            {chartData.slice(0, 7).map((data, index) => (
              <div key={data.date || index} className="flex flex-col items-center flex-1">
                <div className="flex flex-col items-center space-y-1 w-full">
                  {data.whatsapp > 0 && (
                    <div 
                      className="w-full bg-whatsapp rounded-t"
                      style={{ height: `${getBarHeight(data.whatsapp)}px` }}
                      title={`WhatsApp: ${data.whatsapp}`}
                    />
                  )}
                  {data.sms > 0 && (
                    <div 
                      className="w-full bg-sms"
                      style={{ height: `${getBarHeight(data.sms)}px` }}
                      title={`SMS: ${data.sms}`}
                    />
                  )}
                  {data.email > 0 && (
                    <div 
                      className="w-full bg-primary"
                      style={{ height: `${getBarHeight(data.email)}px` }}
                      title={`Email: ${data.email}`}
                    />
                  )}
                  {data.facebook > 0 && (
                    <div 
                      className="w-full bg-facebook"
                      style={{ height: `${getBarHeight(data.facebook)}px` }}
                      title={`Facebook: ${data.facebook}`}
                    />
                  )}
                  {data.instagram > 0 && (
                    <div 
                      className="w-full bg-instagram"
                      style={{ height: `${getBarHeight(data.instagram)}px` }}
                      title={`Instagram: ${data.instagram}`}
                    />
                  )}
                </div>
                <span className="text-xs text-muted-foreground mt-2">
                  {getDayLabel(data.date, index)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
