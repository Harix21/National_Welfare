import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Layers, MapPin, BarChart3, FileText, Settings } from 'lucide-react';
import { useT } from '../i18n';
import { useContext } from 'react';
import { LangContext } from '../i18n';

const Sidebar = () => {
  const location = useLocation();

  const t = useT();
  const { lang, setLang } = useContext(LangContext);

  const menuItems = [
    { path: '/', label: t('dashboard'), icon: LayoutDashboard },
    { path: '/schemes', label: t('schemes'), icon: Layers },
    { path: '/districts', label: t('districts'), icon: MapPin },
    { path: '/analytics', label: t('analytics'), icon: BarChart3 },
    { path: '/reports', label: t('reports'), icon: FileText },
    { path: '/admin', label: t('admin'), icon: Settings },
  ];

  return (
    <div className="w-64 bg-slate-800 min-h-screen fixed left-0 top-0 text-white">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold">National Welfare</h1>
        <p className="text-sm text-slate-400 mt-1">Analytics Dashboard</p>
      </div>

      <nav className="mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-6 py-3 transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white border-l-4 border-blue-400'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 mr-3" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-slate-700">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400">Government of India</p>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="text-xs bg-slate-800 border border-slate-700 text-white rounded py-1 px-2"
          >
            <option value="en">EN</option>
            <option value="hi">HI</option>
          </select>
        </div>
        <p className="text-xs text-slate-500 mt-1">v1.0.0</p>
      </div>
    </div>
  );
};

export default Sidebar;
