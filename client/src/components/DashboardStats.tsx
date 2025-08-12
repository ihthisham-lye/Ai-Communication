import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardStats() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-6">
            <CardContent className="pt-6">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">No data available</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statItems = [
    {
      title: "Total Messages",
      value: stats.totalMessages?.toLocaleString() || "0",
      growth: stats.messageGrowth || 0,
      icon: "fas fa-paper-plane",
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      testId: "stat-total-messages"
    },
    {
      title: "Active Contacts",
      value: stats.activeContacts?.toLocaleString() || "0",
      growth: stats.contactGrowth || 0,
      icon: "fas fa-users",
      iconBg: "bg-whatsapp/10",
      iconColor: "text-whatsapp",
      testId: "stat-active-contacts"
    },
    {
      title: "Delivery Rate",
      value: `${stats.deliveryRate || 0}%`,
      growth: stats.deliveryImprovement || 0,
      icon: "fas fa-check-circle",
      iconBg: "bg-success/10",
      iconColor: "text-success",
      testId: "stat-delivery-rate"
    },
    {
      title: "Response Rate",
      value: `${stats.responseRate || 0}%`,
      growth: stats.responseChange || 0,
      icon: "fas fa-reply",
      iconBg: "bg-warning/10",
      iconColor: "text-warning",
      testId: "stat-response-rate"
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statItems.map((item) => (
        <Card key={item.title} className="p-6" data-testid={item.testId}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{item.title}</p>
                <p className="text-3xl font-bold text-gray-900" data-testid={`${item.testId}-value`}>
                  {item.value}
                </p>
                <p className={`text-sm mt-1 flex items-center ${
                  item.growth >= 0 ? "text-success" : "text-warning"
                }`}>
                  <i className={`fas ${item.growth >= 0 ? "fa-arrow-up" : "fa-arrow-down"} mr-1`}></i>
                  <span data-testid={`${item.testId}-growth`}>
                    {item.growth >= 0 ? "+" : ""}{item.growth}%
                  </span>
                  <span className="ml-1">from last month</span>
                </p>
              </div>
              <div className={`w-12 h-12 ${item.iconBg} rounded-lg flex items-center justify-center`}>
                <i className={`${item.icon} ${item.iconColor} text-lg`}></i>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
