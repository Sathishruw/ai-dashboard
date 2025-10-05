import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Play, FileJson, AlertCircle, CheckCircle, Filter, BarChart3, Activity, TrendingUp, Layers, Sliders, Copy, RefreshCw } from 'lucide-react';

const MetricsDashboard = () => {
  const [jsonInput, setJsonInput] = useState('');
  const [specs, setSpecs] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('input');
  const [isProcessing, setIsProcessing] = useState(false);

  // Sample JSON for demo
  const sampleJson = {
    "mex_specs": [
      {
        "metric_info": {
          "metric_name": "revenue_by_region",
          "metric_type": "sum"
        },
        "group_by": ["region", "quarter"],
        "chart_type": "bar",
        "filters": [
          {
            "key": "year",
            "value": "2024",
            "operator": "EQ"
          }
        ]
      },
      {
        "metric_info": {
          "metric_name": "user_growth",
          "metric_type": "count"
        },
        "group_by": ["month"],
        "chart_type": "line",
        "filters": [
          {
            "key": "status",
            "value": "active",
            "operator": "EQ"
          }
        ]
      },
      {
        "metric_info": {
          "metric_name": "product_distribution",
          "metric_type": "percentage"
        },
        "group_by": ["product_category"],
        "chart_type": "pie",
        "filters": []
      }
    ],
    "confidence_score": 0.92
  };

  // Generate mock data based on metric spec
  const generateMockData = (spec: any) => {
    const { metric_info, group_by, chart_type } = spec;
    
    if (chart_type === 'bar' && group_by.includes('region')) {
      return [
        { region: 'North America', value: 4500, quarter: 'Q1' },
        { region: 'North America', value: 5200, quarter: 'Q2' },
        { region: 'Europe', value: 3800, quarter: 'Q1' },
        { region: 'Europe', value: 4100, quarter: 'Q2' },
        { region: 'Asia', value: 6200, quarter: 'Q1' },
        { region: 'Asia', value: 6800, quarter: 'Q2' },
        { region: 'South America', value: 2100, quarter: 'Q1' },
        { region: 'South America', value: 2400, quarter: 'Q2' },
      ];
    } else if (chart_type === 'line' && group_by.includes('month')) {
      return [
        { month: 'Jan', value: 1200, growth: 5 },
        { month: 'Feb', value: 1350, growth: 12 },
        { month: 'Mar', value: 1580, growth: 17 },
        { month: 'Apr', value: 1790, growth: 13 },
        { month: 'May', value: 2100, growth: 17 },
        { month: 'Jun', value: 2400, growth: 14 },
        { month: 'Jul', value: 2650, growth: 10 },
        { month: 'Aug', value: 2890, growth: 9 },
      ];
    } else if (chart_type === 'pie') {
      return [
        { name: 'Electronics', value: 35, color: '#3b82f6' },
        { name: 'Clothing', value: 25, color: '#10b981' },
        { name: 'Food & Beverage', value: 20, color: '#f59e0b' },
        { name: 'Home & Garden', value: 12, color: '#8b5cf6' },
        { name: 'Sports', value: 8, color: '#ef4444' },
      ];
    } else if (chart_type === 'scatter') {
      return Array.from({ length: 30 }, (_, i) => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        z: Math.random() * 50 + 10,
      }));
    } else if (chart_type === 'area') {
      return [
        { month: 'Jan', desktop: 4000, mobile: 2400, tablet: 1400 },
        { month: 'Feb', desktop: 4500, mobile: 2800, tablet: 1500 },
        { month: 'Mar', desktop: 4800, mobile: 3200, tablet: 1700 },
        { month: 'Apr', desktop: 5100, mobile: 3600, tablet: 1900 },
        { month: 'May', desktop: 5400, mobile: 4000, tablet: 2100 },
        { month: 'Jun', desktop: 5800, mobile: 4400, tablet: 2300 },
      ];
    }
    
    // Default fallback data
    return [
      { name: 'Item 1', value: Math.random() * 100 },
      { name: 'Item 2', value: Math.random() * 100 },
      { name: 'Item 3', value: Math.random() * 100 },
      { name: 'Item 4', value: Math.random() * 100 },
    ];
  };

  const processJson = () => {
    setError('');
    setIsProcessing(true);
    
    try {
      const parsed = JSON.parse(jsonInput);
      
      if (!parsed.mex_specs || !Array.isArray(parsed.mex_specs)) {
        throw new Error('Invalid format: mex_specs array is required');
      }
      
      // Simulate processing delay for demo effect
      setTimeout(() => {
        setSpecs(parsed);
        
        // Generate mock data for each spec
        const data = parsed.mex_specs.map((spec: any) => ({
          ...spec,
          data: generateMockData(spec)
        }));
        
        setDashboardData(data);
        setActiveTab('dashboard');
        setIsProcessing(false);
      }, 1500);
      
    } catch (err: any) {
      setError(err.message);
      setIsProcessing(false);
    }
  };

  const renderChart = (spec: any, index: number) => {
    const { metric_info, chart_type, group_by, filters, data } = spec;
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];
    
    const ChartWrapper = ({ children, title }: any) => (
      <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-sm text-gray-500">
              Type: <span className="font-medium text-gray-700">{metric_info.metric_type}</span>
            </span>
            {group_by.length > 0 && (
              <span className="text-sm text-gray-500">
                Grouped by: <span className="font-medium text-gray-700">{group_by.join(', ')}</span>
              </span>
            )}
          </div>
          {filters.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <Filter className="w-3 h-3 text-gray-400" />
              <span className="text-xs text-gray-500">
                {filters.map((f: any) => `${f.key} ${f.operator} ${f.value}`).join(', ')}
              </span>
            </div>
          )}
        </div>
        <ResponsiveContainer width="100%" height={300}>
          {children}
        </ResponsiveContainer>
      </div>
    );
    
    switch (chart_type) {
      case 'bar':
        return (
          <ChartWrapper title={metric_info.metric_name.replace(/_/g, ' ').toUpperCase()}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={group_by[0] || 'region'} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#3b82f6" />
            </BarChart>
          </ChartWrapper>
        );
      
      case 'line':
        return (
          <ChartWrapper title={metric_info.metric_name.replace(/_/g, ' ').toUpperCase()}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={group_by[0] || 'month'} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} />
              {data[0]?.growth !== undefined && (
                <Line type="monotone" dataKey="growth" stroke="#f59e0b" strokeWidth={2} />
              )}
            </LineChart>
          </ChartWrapper>
        );
      
      case 'pie':
        return (
          <ChartWrapper title={metric_info.metric_name.replace(/_/g, ' ').toUpperCase()}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry: any) => `${entry.name}: ${entry.value}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry: any, idx: number) => (
                  <Cell key={`cell-${idx}`} fill={entry.color || colors[idx % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ChartWrapper>
        );
      
      case 'area':
        return (
          <ChartWrapper title={metric_info.metric_name.replace(/_/g, ' ').toUpperCase()}>
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="desktop" stackId="1" stroke="#3b82f6" fill="#3b82f6" />
              <Area type="monotone" dataKey="mobile" stackId="1" stroke="#10b981" fill="#10b981" />
              <Area type="monotone" dataKey="tablet" stackId="1" stroke="#f59e0b" fill="#f59e0b" />
            </AreaChart>
          </ChartWrapper>
        );
      
      case 'scatter':
        return (
          <ChartWrapper title={metric_info.metric_name.replace(/_/g, ' ').toUpperCase()}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" />
              <YAxis dataKey="y" />
              <Tooltip />
              <Scatter data={data} fill="#8b5cf6" />
            </ScatterChart>
          </ChartWrapper>
        );
      
      default:
        return (
          <div className="bg-gray-50 rounded-xl p-8 text-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">Chart type "{chart_type}" is not yet supported</p>
          </div>
        );
    }
  };

  const loadSampleJson = () => {
    setJsonInput(JSON.stringify(sampleJson, null, 2));
  };

  const copyJson = () => {
    navigator.clipboard.writeText(jsonInput);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Metrics Specification Dashboard</h1>
            </div>
            
            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('input')}
                className={`px-4 py-2 rounded-md transition-colors ${
                  activeTab === 'input' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FileJson className="w-4 h-4 inline-block mr-2" />
                JSON Input
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                disabled={!specs}
                className={`px-4 py-2 rounded-md transition-colors ${
                  activeTab === 'dashboard' 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900 disabled:opacity-50'
                }`}
              >
                <Activity className="w-4 h-4 inline-block mr-2" />
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'input' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* JSON Input Panel */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">JSON Specification</h2>
                <div className="flex space-x-2">
                  <button
                    onClick={loadSampleJson}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Load Sample
                  </button>
                  <button
                    onClick={copyJson}
                    className="p-1 text-gray-500 hover:text-gray-700"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder="Paste your mex_specs JSON here..."
                className="w-full h-96 p-4 font-mono text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-red-700">{error}</span>
                </div>
              )}
              
              <button
                onClick={processJson}
                disabled={!jsonInput || isProcessing}
                className="mt-4 w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 mr-2" />
                    Generate Dashboard
                  </>
                )}
              </button>
            </div>

            {/* Specification Guide */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Specification Structure</h3>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <Layers className="w-5 h-5 text-blue-500 mr-3 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-700">metric_info</p>
                      <p className="text-sm text-gray-500">Define metric name and aggregation type (sum, count, avg)</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Sliders className="w-5 h-5 text-green-500 mr-3 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-700">group_by</p>
                      <p className="text-sm text-gray-500">Dimensions to group data (region, time, category)</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <BarChart3 className="w-5 h-5 text-purple-500 mr-3 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-700">chart_type</p>
                      <p className="text-sm text-gray-500">Visualization type (line, bar, pie, scatter, area)</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Filter className="w-5 h-5 text-orange-500 mr-3 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-700">filters</p>
                      <p className="text-sm text-gray-500">Apply conditions with operators (EQ, NEQ, GT, LT)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg p-6 text-white">
                <h3 className="text-lg font-semibold mb-2">Quick Start</h3>
                <p className="text-sm opacity-90 mb-3">
                  Click "Load Sample" to see an example specification, then click "Generate Dashboard" to visualize it.
                </p>
                <p className="text-xs opacity-75">
                  The dashboard will automatically generate appropriate visualizations based on your specifications.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Confidence Score Header */}
            {specs?.confidence_score && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-500">Confidence Score</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {(specs.confidence_score * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      {specs.mex_specs.length} Metric{specs.mex_specs.length !== 1 ? 's' : ''} Configured
                    </span>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${specs.confidence_score * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {dashboardData.map((spec: any, index: number) => (
                <div key={index}>
                  {renderChart(spec, index)}
                </div>
              ))}
            </div>

            {/* Empty State */}
            {dashboardData.length === 0 && (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Metrics to Display</h3>
                <p className="text-gray-500">Please provide a valid JSON specification to generate the dashboard.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MetricsDashboard;
