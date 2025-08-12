import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import DashboardStats from "@/components/DashboardStats";
import MessageVolumeChart from "@/components/MessageVolumeChart";
import ChannelDistribution from "@/components/ChannelDistribution";
import RecentMessages from "@/components/RecentMessages";
import ActiveCampaigns from "@/components/ActiveCampaigns";
import SystemStatus from "@/components/SystemStatus";

export default function Dashboard() {
  return (
    <div className="flex h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Dashboard" 
          subtitle="Monitor your multi-channel communications" 
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Stats Overview */}
          <DashboardStats />

          {/* Charts and Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <MessageVolumeChart />
            <ChannelDistribution />
          </div>

          {/* Recent Activity and Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RecentMessages />
            </div>
            <div className="space-y-6">
              <ActiveCampaigns />
              <SystemStatus />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
