import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../App";
import axios from "axios";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { Bell, Clock, CheckCircle, XCircle } from "lucide-react";

const AlertsPage = () => {
  const { token, API } = useContext(AuthContext);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await axios.get(`${API}/alerts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAlerts(response.data);
    } catch (error) {
      toast.error("Failed to load alerts");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Layout><div className="p-8">Loading alerts...</div></Layout>;
  }

  return (
    <Layout>
      <div className="p-8" data-testid="alerts-page">
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
            <Bell className="text-teal-600" size={40} />
            Emergency Alerts
          </h1>
          <p className="text-slate-600">View all sent emergency alert notifications</p>
        </div>

        {alerts.length === 0 ? (
          <div className="card-tactical p-12 text-center">
            <Bell className="mx-auto mb-4 text-slate-300" size={64} />
            <p className="text-lg text-slate-600">No alerts sent yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div key={alert.id} className="card-tactical p-6" data-testid={`alert-${alert.id}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`severity-badge-${alert.severity.toLowerCase()}`}>
                      {alert.severity}
                    </span>
                    <span className="mono text-sm text-slate-600 flex items-center gap-2">
                      <Clock size={14} />
                      {new Date(alert.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <h3 className="font-bold mb-2">Alert Message:</h3>
                  <pre className="bg-slate-50 p-4 rounded-sm text-sm whitespace-pre-wrap border border-slate-200">
                    {alert.message}
                  </pre>
                </div>

                <div>
                  <h3 className="font-bold mb-2">Recipients ({alert.recipients.length}):</h3>
                  <div className="flex flex-wrap gap-2">
                    {alert.recipients.map((recipient, idx) => (
                      <span
                        key={idx}
                        className="bg-slate-100 px-3 py-1 rounded-sm text-sm mono"
                        data-testid={`recipient-${idx}`}
                      >
                        {recipient}
                      </span>
                    ))}
                  </div>
                </div>

                {alert.delivery_status && Object.keys(alert.delivery_status).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <h3 className="font-bold mb-2">Delivery Status:</h3>
                    <div className="space-y-1">
                      {Object.entries(alert.delivery_status).map(([email, status]) => (
                        <div key={email} className="flex items-center gap-2 text-sm" data-testid={`delivery-status-${email}`}>
                          {status.status === 'success' ? (
                            <CheckCircle className="text-teal-600" size={16} />
                          ) : (
                            <XCircle className="text-red-600" size={16} />
                          )}
                          <span className="mono">{email}</span>
                          <span className="text-slate-500">- {status.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AlertsPage;