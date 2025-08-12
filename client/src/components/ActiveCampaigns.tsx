import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ActiveCampaigns() {
  const { data: campaigns, isLoading } = useQuery({
    queryKey: ["/api/campaigns/active"],
  });

  if (isLoading) {
    return (
      <Card className="p-6">
        <CardContent className="pt-6">
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="border border-border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-success text-white";
      case "scheduled":
        return "bg-warning text-white";
      case "paused":
        return "bg-gray-500 text-white";
      case "completed":
        return "bg-primary text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getProgress = (campaign: any) => {
    if (campaign.totalRecipients === 0) return 0;
    return Math.round((campaign.sentCount / campaign.totalRecipients) * 100);
  };

  return (
    <Card className="p-6" data-testid="active-campaigns">
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Campaigns</h3>
        {!campaigns || campaigns.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <i className="fas fa-bullhorn text-4xl mb-4"></i>
            <p>No active campaigns</p>
          </div>
        ) : (
          <div className="space-y-4">
            {campaigns.slice(0, 3).map((campaign: any) => (
              <div 
                key={campaign.id} 
                className="border border-border rounded-lg p-4"
                data-testid={`campaign-${campaign.id}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span 
                    className="text-sm font-medium" 
                    data-testid={`campaign-${campaign.id}-name`}
                  >
                    {campaign.name}
                  </span>
                  <span 
                    className={`text-xs px-2 py-1 rounded-full ${getStatusColor(campaign.status)}`}
                    data-testid={`campaign-${campaign.id}-status`}
                  >
                    {campaign.status?.charAt(0).toUpperCase() + campaign.status?.slice(1)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                  <span data-testid={`campaign-${campaign.id}-sent`}>
                    {campaign.sentCount || 0} sent
                  </span>
                  <span data-testid={`campaign-${campaign.id}-rate`}>
                    {campaign.openedCount && campaign.sentCount 
                      ? Math.round((campaign.openedCount / campaign.sentCount) * 100)
                      : 0}% opened
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-success h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${getProgress(campaign)}%` }}
                    data-testid={`campaign-${campaign.id}-progress`}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
