import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ChannelDistribution() {
  const { data: distribution, isLoading } = useQuery({
    queryKey: ["/api/dashboard/channel-distribution"],
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <CardContent className="pt-6">
          <Skeleton className="h-6 w-40 mb-6" />
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-3 h-3 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-32 h-2 rounded-full" />
                  <Skeleton className="h-4 w-12" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const channels = [
    {
      name: "WhatsApp",
      value: distribution?.whatsapp || 0,
      color: "bg-whatsapp",
      dotColor: "bg-whatsapp",
      testId: "channel-whatsapp"
    },
    {
      name: "SMS",
      value: distribution?.sms || 0,
      color: "bg-sms",
      dotColor: "bg-sms",
      testId: "channel-sms"
    },
    {
      name: "Email",
      value: distribution?.email || 0,
      color: "bg-primary",
      dotColor: "bg-primary",
      testId: "channel-email"
    },
    {
      name: "Facebook",
      value: distribution?.facebook || 0,
      color: "bg-facebook",
      dotColor: "bg-facebook",
      testId: "channel-facebook"
    },
    {
      name: "Instagram",
      value: distribution?.instagram || 0,
      color: "bg-instagram",
      dotColor: "bg-instagram",
      testId: "channel-instagram"
    },
  ];

  return (
    <Card className="p-6" data-testid="channel-distribution">
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Channel Distribution</h3>
        {!distribution ? (
          <div className="text-center text-muted-foreground py-8">
            <i className="fas fa-chart-pie text-4xl mb-4"></i>
            <p>No distribution data available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {channels.map((channel) => (
              <div key={channel.name} className="flex items-center justify-between" data-testid={channel.testId}>
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 ${channel.dotColor} rounded-full`}></div>
                  <span className="text-sm font-medium">{channel.name}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${channel.color} h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${channel.value}%` }}
                    ></div>
                  </div>
                  <span 
                    className="text-sm text-muted-foreground w-12 text-right" 
                    data-testid={`${channel.testId}-percentage`}
                  >
                    {channel.value}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
