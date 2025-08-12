import { Card, CardContent } from "@/components/ui/card";

interface ServiceStatus {
  name: string;
  status: "operational" | "limited" | "down";
  testId: string;
}

const services: ServiceStatus[] = [
  { name: "WhatsApp API", status: "operational", testId: "status-whatsapp" },
  { name: "Dialog eSMS", status: "operational", testId: "status-sms" },
  { name: "Facebook API", status: "limited", testId: "status-facebook" },
  { name: "Email SMTP", status: "operational", testId: "status-email" },
];

export default function SystemStatus() {
  const getStatusInfo = (status: string) => {
    switch (status) {
      case "operational":
        return { color: "bg-success", text: "Operational", textColor: "text-success" };
      case "limited":
        return { color: "bg-warning", text: "Limited", textColor: "text-warning" };
      case "down":
        return { color: "bg-destructive", text: "Down", textColor: "text-destructive" };
      default:
        return { color: "bg-gray-500", text: "Unknown", textColor: "text-gray-500" };
    }
  };

  return (
    <Card className="p-6" data-testid="system-status">
      <CardContent className="pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
        <div className="space-y-3">
          {services.map((service) => {
            const statusInfo = getStatusInfo(service.status);
            return (
              <div 
                key={service.name} 
                className="flex items-center justify-between"
                data-testid={service.testId}
              >
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 ${statusInfo.color} rounded-full`}></div>
                  <span className="text-sm">{service.name}</span>
                </div>
                <span 
                  className={`text-xs ${statusInfo.textColor}`}
                  data-testid={`${service.testId}-text`}
                >
                  {statusInfo.text}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
