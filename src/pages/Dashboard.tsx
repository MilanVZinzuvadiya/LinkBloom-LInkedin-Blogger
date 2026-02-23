import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PenTool, History, Settings, TrendingUp, CheckCircle, Clock } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    scheduled: 0,
    drafts: 0
  });

  useEffect(() => {
    fetch('/api/articles')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setStats({
            total: data.length,
            published: data.filter((a: any) => a.status === 'published').length,
            scheduled: data.filter((a: any) => a.status === 'scheduled').length,
            drafts: data.filter((a: any) => a.status === 'draft').length
          });
        }
      })
      .catch(err => console.error('Error fetching stats:', err));
  }, []);

  const cards = [
    { title: 'Total Posts', value: stats.total, icon: PenTool, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Published', value: stats.published, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100' },
    { title: 'Scheduled', value: stats.scheduled, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-100' },
    { title: 'Drafts', value: stats.drafts, icon: History, color: 'text-gray-600', bg: 'bg-gray-100' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome to LinkBloom, your LinkedIn posting automation tool.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
              <div className={`p-3 rounded-lg ${card.bg}`}>
                <Icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link to="/create" className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-indigo-100 hover:bg-indigo-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-100 rounded-md text-indigo-600 group-hover:bg-indigo-200">
                  <PenTool className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Create New Post</p>
                  <p className="text-sm text-gray-500">Generate a new LinkedIn post with AI</p>
                </div>
              </div>
            </Link>
            <Link to="/settings" className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors group">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-md text-gray-600 group-hover:bg-gray-200">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Configure Settings</p>
                  <p className="text-sm text-gray-500">Update API keys and preferences</p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
