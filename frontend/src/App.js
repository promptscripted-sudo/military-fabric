import React, { useState, useEffect } from 'react';
import './App.css';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Progress } from './components/ui/progress';
import { Alert, AlertDescription } from './components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Checkbox } from './components/ui/checkbox';
import { 
  Shield, 
  Thermometer, 
  Droplets, 
  Wind, 
  Sun, 
  Leaf, 
  TrendingUp, 
  Package, 
  Users, 
  FileText, 
  Search,
  ChevronRight,
  Award,
  BarChart3,
  Globe,
  Factory,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [fabrics, setFabrics] = useState([]);
  const [climates, setClimates] = useState([]);
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedFabrics, setSelectedFabrics] = useState([]);
  const [selectedClimates, setSelectedClimates] = useState([]);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [sustainabilityResults, setSustainabilityResults] = useState(null);
  const [recommendations, setRecommendations] = useState(null);

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [fabricsRes, climatesRes, dashboardRes] = await Promise.all([
          axios.get(`${API}/fabrics`),
          axios.get(`${API}/climates`),
          axios.get(`${API}/dashboard/overview`)
        ]);
        
        setFabrics(fabricsRes.data);
        setClimates(climatesRes.data);
        setDashboardData(dashboardRes.data);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load initial data');
      }
    };

    loadInitialData();
  }, []);

  // Performance Analysis
  const runPerformanceAnalysis = async () => {
    if (selectedFabrics.length === 0 || selectedClimates.length === 0) {
      toast.error('Please select fabrics and climates for analysis');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/analyze/performance`, {
        fabric_ids: selectedFabrics,
        climate_types: selectedClimates,
        priority_factors: ['comfort', 'durability', 'sustainability']
      });
      
      setAnalysisResults(response.data.analysis_results);
      toast.success('Performance analysis completed');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  // Sustainability Analysis
  const runSustainabilityAnalysis = async () => {
    if (selectedFabrics.length === 0) {
      toast.error('Please select fabrics for sustainability analysis');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/analyze/sustainability`, selectedFabrics);
      setSustainabilityResults(response.data.sustainability_results);
      toast.success('Sustainability analysis completed');
    } catch (error) {
      console.error('Sustainability analysis error:', error);
      toast.error('Sustainability analysis failed');
    } finally {
      setLoading(false);
    }
  };

  // Get Recommendations
  const getRecommendations = async () => {
    if (selectedClimates.length === 0) {
      toast.error('Please select climate requirements');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/recommend`, {
        climate_requirements: selectedClimates,
        sustainability_priority: 7.0,
        quantity_needed: 5000
      });
      
      setRecommendations(response.data);
      toast.success('Recommendations generated');
    } catch (error) {
      console.error('Recommendation error:', error);
      toast.error('Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  // Get performance score color
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Climate icons
  const getClimateIcon = (climateType) => {
    switch (climateType) {
      case 'cold_desert': return <Thermometer className="h-4 w-4 text-blue-500" />;
      case 'hot_desert': return <Sun className="h-4 w-4 text-orange-500" />;
      case 'humid_coast': return <Droplets className="h-4 w-4 text-cyan-500" />;
      case 'jungle': return <Leaf className="h-4 w-4 text-green-500" />;
      default: return <Globe className="h-4 w-4" />;
    }
  };

  const formatClimateType = (type) => {
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Army Fabric Selection System</h1>
                <p className="text-sm text-slate-600">AI-Powered Supply Chain Optimization</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <Zap className="h-3 w-3 mr-1" />
                AI Powered
              </Badge>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                <Award className="h-3 w-3 mr-1" />
                Military Grade
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 bg-white/60 backdrop-blur-sm">
            <TabsTrigger value="dashboard" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="fabrics" className="flex items-center space-x-2">
              <Package className="h-4 w-4" />
              <span>Fabrics</span>
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center space-x-2">
              <Search className="h-4 w-4" />
              <span>Analysis</span>
            </TabsTrigger>
            <TabsTrigger value="recommendations" className="flex items-center space-x-2">
              <Award className="h-4 w-4" />
              <span>Recommendations</span>
            </TabsTrigger>
            <TabsTrigger value="supply-chain" className="flex items-center space-x-2">
              <Factory className="h-4 w-4" />
              <span>Supply Chain</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">Total Fabrics</p>
                      <p className="text-3xl font-bold text-slate-800">{dashboardData.total_fabrics || 0}</p>
                    </div>
                    <Package className="h-8 w-8 text-indigo-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">Analyses Done</p>
                      <p className="text-3xl font-bold text-slate-800">{dashboardData.total_analyses || 0}</p>
                    </div>
                    <Search className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">Avg Performance</p>
                      <p className="text-3xl font-bold text-slate-800">
                        {Math.round(dashboardData.average_performance_score || 0)}%
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">Sustainability</p>
                      <p className="text-3xl font-bold text-slate-800">
                        {Math.round(dashboardData.average_sustainability_score || 0)}%
                      </p>
                    </div>
                    <Leaf className="h-8 w-8 text-emerald-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Climate Overview */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="h-5 w-5 text-indigo-600" />
                  <span>Climate Zones Coverage</span>
                </CardTitle>
                <CardDescription>Supported operational environments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {climates.map((climate, index) => (
                    <div key={index} className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        {getClimateIcon(climate.climate_type)}
                        <span className="font-medium text-slate-700">
                          {formatClimateType(climate.climate_type)}
                        </span>
                      </div>
                      <div className="text-sm text-slate-600 space-y-1">
                        <p>Temp: {climate.temperature_range.min}°C to {climate.temperature_range.max}°C</p>
                        <p>Humidity: {climate.humidity_range.min}% - {climate.humidity_range.max}%</p>
                        <p>Altitude: {climate.altitude}m</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fabrics Tab */}
          <TabsContent value="fabrics" className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Available Fabrics</CardTitle>
                <CardDescription>Military-grade fabrics with detailed specifications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {fabrics.map((fabric, index) => (
                    <Card key={index} className="bg-gradient-to-br from-white to-slate-50 border border-slate-200 hover:shadow-lg transition-all duration-300">
                      <CardHeader>
                        <CardTitle className="text-lg">{fabric.name}</CardTitle>
                        <CardDescription className="flex items-center justify-between">
                          <span>{fabric.weight_gsm}g/m²</span>
                          <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                            ${fabric.cost_per_meter}/m
                          </Badge>
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-600">Breathability</span>
                            <span className="text-sm font-medium">{fabric.breathability_rating}/10</span>
                          </div>
                          <Progress value={fabric.breathability_rating * 10} className="h-2" />
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-600">Durability</span>
                            <span className="text-sm font-medium">{fabric.durability_rating}/10</span>
                          </div>
                          <Progress value={fabric.durability_rating * 10} className="h-2" />
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-600">Moisture Wicking</span>
                            <span className="text-sm font-medium">{fabric.moisture_wicking}/10</span>
                          </div>
                          <Progress value={fabric.moisture_wicking * 10} className="h-2" />
                        </div>

                        <div className="pt-2 border-t border-slate-200">
                          <p className="text-sm font-medium text-slate-700 mb-1">Composition:</p>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(fabric.composition).map(([material, percentage]) => (
                              <Badge key={material} variant="secondary" className="text-xs">
                                {material} {percentage}%
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-6">
            {/* Fabric Selection */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Performance Analysis</CardTitle>
                <CardDescription>Select fabrics and climates to analyze performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Select Fabrics:</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {fabrics.map((fabric) => (
                        <div key={fabric.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={fabric.id}
                            checked={selectedFabrics.includes(fabric.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedFabrics([...selectedFabrics, fabric.id]);
                              } else {
                                setSelectedFabrics(selectedFabrics.filter(id => id !== fabric.id));
                              }
                            }}
                          />
                          <label
                            htmlFor={fabric.id}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {fabric.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Select Climates:</label>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                      {climates.map((climate) => (
                        <div key={climate.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={climate.id}
                            checked={selectedClimates.includes(climate.climate_type)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedClimates([...selectedClimates, climate.climate_type]);
                              } else {
                                setSelectedClimates(selectedClimates.filter(type => type !== climate.climate_type));
                              }
                            }}
                          />
                          <label
                            htmlFor={climate.id}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {formatClimateType(climate.climate_type)}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <Button 
                    onClick={runPerformanceAnalysis} 
                    disabled={loading || selectedFabrics.length === 0 || selectedClimates.length === 0}
                    className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700"
                  >
                    {loading ? 'Analyzing...' : 'Run Performance Analysis'}
                  </Button>
                  <Button 
                    onClick={runSustainabilityAnalysis} 
                    disabled={loading || selectedFabrics.length === 0}
                    variant="outline"
                    className="border-green-200 text-green-700 hover:bg-green-50"
                  >
                    {loading ? 'Analyzing...' : 'Sustainability Analysis'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Performance Results */}
            {analysisResults && (
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-indigo-600" />
                    <span>Performance Analysis Results</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {analysisResults.map((result, index) => (
                      <div key={index} className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-lg">
                        <h3 className="font-semibold text-lg text-slate-800 mb-3">{result.fabric_name}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          {result.climate_performance.map((perf, perfIndex) => (
                            <div key={perfIndex} className="p-3 bg-white rounded-md shadow-sm">
                              <div className="flex items-center space-x-2 mb-2">
                                {getClimateIcon(perf.climate_type)}
                                <span className="font-medium text-sm">
                                  {formatClimateType(perf.climate_type)}
                                </span>
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-xs text-slate-600">Performance:</span>
                                  <span className={`text-xs font-medium ${getScoreColor(perf.performance_score)}`}>
                                    {Math.round(perf.performance_score)}%
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs text-slate-600">Comfort:</span>
                                  <span className="text-xs font-medium">{perf.comfort_rating}/10</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs text-slate-600">Durability:</span>
                                  <span className="text-xs font-medium">{perf.durability_months}mo</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Sustainability Results */}
            {sustainabilityResults && (
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Leaf className="h-5 w-5 text-green-600" />
                    <span>Sustainability Analysis Results</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sustainabilityResults.map((result, index) => (
                      <div key={index} className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
                        <h3 className="font-semibold text-lg text-slate-800 mb-3">{result.fabric_name}</h3>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-600">Overall Score:</span>
                            <Badge className={`${getScoreColor(result.sustainability_score)} bg-transparent border`}>
                              {Math.round(result.sustainability_score)}%
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Recyclability:</span>
                              <span>{result.recyclability}/10</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Biodegradability:</span>
                              <span>{result.biodegradability}/10</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Carbon Footprint:</span>
                              <span>{result.carbon_footprint}kg CO₂</span>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-green-200">
                            <p className="text-xs text-slate-600">{result.recommendation}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>AI-Powered Fabric Recommendations</CardTitle>
                <CardDescription>Get intelligent recommendations based on climate and requirements</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700 mb-2 block">Select Climate Requirements:</label>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                      {climates.map((climate) => (
                        <div key={climate.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`rec-${climate.id}`}
                            checked={selectedClimates.includes(climate.climate_type)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedClimates([...selectedClimates, climate.climate_type]);
                              } else {
                                setSelectedClimates(selectedClimates.filter(type => type !== climate.climate_type));
                              }
                            }}
                          />
                          <label
                            htmlFor={`rec-${climate.id}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {formatClimateType(climate.climate_type)}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={getRecommendations} 
                  disabled={loading || selectedClimates.length === 0}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                >
                  {loading ? 'Generating...' : 'Get AI Recommendations'}
                </Button>
              </CardContent>
            </Card>

            {/* Recommendations Results */}
            {recommendations && (
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Award className="h-5 w-5 text-purple-600" />
                    <span>AI Recommendations</span>
                  </CardTitle>
                  <CardDescription>
                    Confidence Level: {Math.round(recommendations.confidence_level * 10)}%
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <Alert className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <Award className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800">
                      {recommendations.reasoning}
                    </AlertDescription>
                  </Alert>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendations.recommended_fabrics.map((fabric, index) => (
                      <Card key={index} className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200">
                        <CardHeader>
                          <CardTitle className="text-lg">{fabric.fabric_name}</CardTitle>
                          <CardDescription>
                            <Badge className="bg-purple-100 text-purple-700 border-purple-300">
                              Suitability: {Math.round(fabric.suitability_score)}%
                            </Badge>
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-2 bg-white/60 rounded-md">
                              <p className="text-xs text-slate-600">Cost Efficiency</p>
                              <p className="text-lg font-bold text-indigo-600">{fabric.cost_efficiency}/10</p>
                            </div>
                            <div className="text-center p-2 bg-white/60 rounded-md">
                              <p className="text-xs text-slate-600">Multi-Climate</p>
                              <p className="text-lg font-bold text-green-600">{fabric.multi_climate_rating}/10</p>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-purple-200">
                            <p className="text-sm text-slate-700">{fabric.reasoning}</p>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Supply Chain Tab */}
          <TabsContent value="supply-chain" className="space-y-6">
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Factory className="h-5 w-5 text-indigo-600" />
                  <span>Supply Chain Optimization</span>
                </CardTitle>
                <CardDescription>AI-powered demand forecasting and inventory optimization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <TrendingUp className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800">Demand Forecasting</h3>
                          <p className="text-sm text-slate-600">AI predicts fabric needs across all bases</p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Next Quarter:</span>
                          <span className="font-medium">15,000m²</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Accuracy:</span>
                          <span className="font-medium text-green-600">94%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                          <Package className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800">Inventory Optimization</h3>
                          <p className="text-sm text-slate-600">Reduce complexity, improve distribution</p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Stock Reduction:</span>
                          <span className="font-medium text-green-600">-32%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Cost Savings:</span>
                          <span className="font-medium text-green-600">₹2.4Cr</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                          <Users className="h-6 w-6 text-orange-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800">Supplier Network</h3>
                          <p className="text-sm text-slate-600">Optimized supplier relationships</p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Active Suppliers:</span>
                          <span className="font-medium">12</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Avg Lead Time:</span>
                          <span className="font-medium">18 days</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Supply Chain Insights */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <Card className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200">
                    <CardHeader>
                      <CardTitle className="text-lg">Regional Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Northern Command</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={85} className="w-20 h-2" />
                            <span className="text-sm font-medium">85%</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Western Command</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={72} className="w-20 h-2" />
                            <span className="text-sm font-medium">72%</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Eastern Command</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={68} className="w-20 h-2" />
                            <span className="text-sm font-medium">68%</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Southern Command</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={91} className="w-20 h-2" />
                            <span className="text-sm font-medium">91%</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200">
                    <CardHeader>
                      <CardTitle className="text-lg">Cost Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-600">Material Cost:</span>
                          <span className="font-medium">₹18.50/m²</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-600">Transport Cost:</span>
                          <span className="font-medium">₹2.30/m²</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-slate-600">Processing Cost:</span>
                          <span className="font-medium">₹3.20/m²</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="text-sm font-medium">Total Cost:</span>
                          <span className="font-bold text-lg">₹24.00/m²</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default App;