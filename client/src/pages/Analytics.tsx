import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import DashboardStats from "@/components/DashboardStats";
import MessageVolumeChart from "@/components/MessageVolumeChart";
import ChannelDistribution from "@/components/ChannelDistribution";
import { Skeleton } from "@/components/ui/skeleton";

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("30");

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: channelDistribution, isLoading: distributionLoading } = useQuery({
    queryKey: ["/api/dashboard/channel-distribution"],
  });

  const { data: volumeData, isLoading: volumeLoading } = useQuery({
    queryKey: ["/api/dashboard/message-volume", { days: timeRange }],
  });

  const isLoading = statsLoading || distributionLoading || volumeLoading;

  // Calculate additional metrics
  const getPerformanceMetrics = () => {
    if (!stats) return null;

    const deliveryRate = stats.deliveryRate || 0;
    const responseRate = stats.responseRate || 0;
    const totalMessages = stats.totalMessages || 0;
    const activeContacts = stats.activeContacts || 0;

    return {
      engagementRate: responseRate,
      avgMessagesPerContact: activeContacts > 0 ? Math.round((totalMessages / activeContacts) * 10) / 10 : 0,
      deliverySuccess: deliveryRate,
      growthRate: stats.messageGrowth || 0,
    };
  };

  const performanceMetrics = getPerformanceMetrics();

  return (
    <div className="flex h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Analytics" 
          subtitle="Track performance and insights across all channels" 
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Time Range Selector */}
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Performance Overview</h3>
            <div className="flex items-center space-x-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 3 months</SelectItem>
                  <SelectItem value="180">Last 6 months</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" data-testid="button-export-analytics">
                <i className="fas fa-download mr-2"></i>
                Export Report
              </Button>
            </div>
          </div>

          {/* Main Stats */}
          <DashboardStats />

          {/* Performance Metrics */}
          {performanceMetrics && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card data-testid="metric-engagement-rate">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Engagement Rate</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {performanceMetrics.engagementRate}%
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Response to message ratio
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-heart text-primary text-lg"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="metric-avg-messages">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Avg Messages/Contact</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {performanceMetrics.avgMessagesPerContact}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Messages per active contact
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-whatsapp/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-comments text-whatsapp text-lg"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="metric-delivery-success">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Delivery Success</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {performanceMetrics.deliverySuccess}%
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Successfully delivered messages
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-check-double text-success text-lg"></i>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="metric-growth-rate">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Growth Rate</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {performanceMetrics.growthRate >= 0 ? "+" : ""}{performanceMetrics.growthRate}%
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Month over month growth
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-warning/10 rounded-lg flex items-center justify-center">
                      <i className={`fas ${performanceMetrics.growthRate >= 0 ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'} text-warning text-lg`}></i>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <MessageVolumeChart />
            <ChannelDistribution />
          </div>

          {/* Detailed Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Channel Performance */}
            <Card data-testid="channel-performance">
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Skeleton className="w-8 h-8 rounded-full" />
                          <Skeleton className="h-4 w-20" />
                        </div>
                        <div className="text-right">
                          <Skeleton className="h-4 w-16 mb-1" />
                          <Skeleton className="h-3 w-12" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {channelDistribution ? (
                      Object.entries(channelDistribution).map(([channel, percentage]) => {
                        const getChannelInfo = (ch: string) => {
                          switch (ch) {
                            case "whatsapp":
                              return { icon: "fab fa-whatsapp", color: "text-whatsapp", name: "WhatsApp" };
                            case "sms":
                              return { icon: "fas fa-sms", color: "text-sms", name: "SMS" };
                            case "email":
                              return { icon: "fas fa-envelope", color: "text-primary", name: "Email" };
                            case "facebook":
                              return { icon: "fab fa-facebook", color: "text-facebook", name: "Facebook" };
                            case "instagram":
                              return { icon: "fab fa-instagram", color: "text-instagram", name: "Instagram" };
                            default:
                              return { icon: "fas fa-paper-plane", color: "text-gray-500", name: ch };
                          }
                        };

                        const channelInfo = getChannelInfo(channel);
                        
                        return (
                          <div key={channel} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                <i className={`${channelInfo.icon} ${channelInfo.color} text-sm`}></i>
                              </div>
                              <span className="text-sm font-medium">{channelInfo.name}</span>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold">{percentage}%</p>
                              <p className="text-xs text-muted-foreground">of total messages</p>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-center text-muted-foreground py-4">No channel data available</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Trends */}
            <Card data-testid="recent-trends">
              <CardHeader>
                <CardTitle>Recent Trends</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <Skeleton className="h-4 w-32" />
                        <div className="flex items-center space-x-2">
                          <Skeleton className="h-4 w-8" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Peak messaging hour</span>
                      <div className="text-right">
                        <p className="text-sm font-semibold">2:00 PM</p>
                        <p className="text-xs text-muted-foreground">Most active</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Best performing day</span>
                      <div className="text-right">
                        <p className="text-sm font-semibold">Tuesday</p>
                        <p className="text-xs text-muted-foreground">Highest engagement</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Average response time</span>
                      <div className="text-right">
                        <p className="text-sm font-semibold">4.2 hrs</p>
                        <p className="text-xs text-success">↓ 15% improvement</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Message completion rate</span>
                      <div className="text-right">
                        <p className="text-sm font-semibold">87.3%</p>
                        <p className="text-xs text-warning">↑ 2.1% from last month</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
