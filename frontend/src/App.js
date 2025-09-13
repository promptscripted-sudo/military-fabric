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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './components/ui/sheet';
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
  Zap,
  Star,
  Target,
  Compass,
  Mountain,
  Trees,
  Waves,
  Clock,
  Calculator,
  Menu,
  X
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    if (score >= 80) return 'text-green-700';
    if (score >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  // Climate icons with Indian Army theme
  const getClimateIcon = (climateType) => {
    switch (climateType) {
      case 'cold_desert': return <Mountain className="h-4 w-4 text-blue-600" />;
      case 'hot_desert': return <Sun className="h-4 w-4 text-amber-600" />;
      case 'humid_coast': return <Waves className="h-4 w-4 text-cyan-600" />;
      case 'jungle': return <Trees className="h-4 w-4 text-green-700" />;
      default: return <Compass className="h-4 w-4" />;
    }
  };

  const formatClimateType = (type) => {
    return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  // Tab items for mobile navigation
  const tabItems = [
    { value: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { value: 'fabrics', label: 'Fabrics', icon: Package },
    { value: 'analysis', label: 'Analysis', icon: Search },
    { value: 'recommendations', label: 'Recommendations', icon: Award },
    { value: 'supply-chain', label: 'Supply Chain', icon: Factory }
  ];

  return (
    <div className="min-h-screen bg-army-gradient">
      {/* Indian Army Header */}
      <header className="bg-army-header backdrop-blur-md border-b-2 border-army-gold sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Indian Flag */}
              <div className="indian-flag-container">
                <div className="w-8 h-6 sm:w-12 sm:h-8 border border-gray-400 overflow-hidden rounded shadow-md">
                  <div className="w-full h-1/3 bg-saffron"></div>
                  <div className="w-full h-1/3 bg-white flex items-center justify-center">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 border border-blue-800 rounded-full flex items-center justify-center">
                      <div className="w-1 h-1 sm:w-2 sm:h-2 bg-blue-800 rounded-full"></div>
                    </div>
                  </div>
                  <div className="w-full h-1/3 bg-indian-green"></div>
                </div>
              </div>
              
              {/* Army Logo */}
              <div className="w-8 h-8 sm:w-12 sm:h-12 bg-army-crest rounded-lg flex items-center justify-center shadow-lg border-2 border-army-gold">
                <Shield className="h-4 w-4 sm:h-7 sm:w-7 text-army-gold" />
              </div>
              
              <div className="min-w-0 flex-1">
                <h1 className="text-sm sm:text-lg lg:text-2xl font-bold text-army-text font-military truncate">
                  भारतीय सेना Fabric Selection System
                </h1>
                <p className="text-xs sm:text-sm text-army-text-secondary font-semibold hidden sm:block">
                  AI-Powered Supply Chain Optimization • भारत सरकार
                </p>
              </div>
            </div>
            
            {/* Desktop Badges */}
            <div className="hidden lg:flex items-center space-x-4">
              <Badge variant="outline" className="bg-saffron/20 text-saffron-dark border-saffron font-bold">
                <Target className="h-3 w-3 mr-1" />
                जय हिन्द
              </Badge>
              <Badge variant="outline" className="bg-army-green/20 text-army-green-dark border-army-green font-bold">
                <Star className="h-3 w-3 mr-1" />
                Military Grade
              </Badge>
              <Badge variant="outline" className="bg-army-gold/20 text-army-gold-dark border-army-gold font-bold">
                <Zap className="h-3 w-3 mr-1" />
                AI Powered
              </Badge>
            </div>

            {/* Mobile Badges */}
            <div className="flex lg:hidden items-center space-x-2">
              <Badge variant="outline" className="bg-saffron/20 text-saffron-dark border-saffron font-bold text-xs">
                जय हिन्द
              </Badge>
              <Badge variant="outline" className="bg-army-gold/20 text-army-gold-dark border-army-gold font-bold text-xs">
                AI
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
          {/* Desktop Tab Navigation */}
          <TabsList className="hidden md:grid w-full grid-cols-5 bg-army-tabs backdrop-blur-sm border border-army-border h-auto">
            {tabItems.map((item) => (
              <TabsTrigger 
                key={item.value} 
                value={item.value} 
                className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-2 military-tab py-3 sm:py-2"
              >
                <item.icon className="h-4 w-4" />
                <span className="font-semibold text-xs sm:text-sm">{item.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Mobile Tab Navigation */}
          <div className="md:hidden bg-army-tabs backdrop-blur-sm border border-army-border rounded-lg">
            <div className="flex overflow-x-auto scrollbar-hide">
              {tabItems.map((item) => (
                <button
                  key={item.value}
                  onClick={() => setActiveTab(item.value)}
                  className={`flex-shrink-0 flex flex-col items-center space-y-1 px-4 py-3 min-w-[80px] transition-all duration-200 ${
                    activeTab === item.value 
                      ? 'bg-army-green text-white rounded-lg shadow-md' 
                      : 'text-army-text-secondary hover:text-army-text'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-xs font-medium">{item.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              <Card className="military-card">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-army-text-secondary uppercase tracking-wide truncate">Total Fabrics</p>
                      <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-army-text font-military">{dashboardData.total_fabrics || 0}</p>
                    </div>
                    <div className="p-2 sm:p-3 bg-army-green/20 rounded-lg self-center">
                      <Package className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-army-green-dark" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="military-card">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-army-text-secondary uppercase tracking-wide truncate">Analyses Done</p>
                      <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-army-text font-military">{dashboardData.total_analyses || 0}</p>
                    </div>
                    <div className="p-2 sm:p-3 bg-saffron/20 rounded-lg self-center">
                      <Search className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-saffron-dark" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="military-card">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-army-text-secondary uppercase tracking-wide truncate">Avg Performance</p>
                      <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-army-text font-military">
                        {Math.round(dashboardData.average_performance_score || 0)}%
                      </p>
                    </div>
                    <div className="p-2 sm:p-3 bg-indian-green/20 rounded-lg self-center">
                      <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-indian-green-dark" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="military-card">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-army-text-secondary uppercase tracking-wide truncate">Sustainability</p>
                      <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-army-text font-military">
                        {Math.round(dashboardData.average_sustainability_score || 0)}%
                      </p>
                    </div>
                    <div className="p-2 sm:p-3 bg-army-gold/20 rounded-lg self-center">
                      <Leaf className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-army-gold-dark" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Climate Overview */}
            <Card className="military-card">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 text-army-text font-military text-sm sm:text-base lg:text-lg">
                  <Globe className="h-4 w-4 sm:h-5 sm:w-5 text-army-green-dark" />
                  <span>Operational Climate Zones • परिचालन जलवायु क्षेत्र</span>
                </CardTitle>
                <CardDescription className="text-army-text-secondary font-semibold text-xs sm:text-sm">
                  भारतीय सेना परिचालन वातावरण कवरेज
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {climates.map((climate, index) => (
                    <div key={index} className="climate-zone-card">
                      <div className="flex items-center space-x-2 mb-2 sm:mb-3">
                        {getClimateIcon(climate.climate_type)}
                        <span className="font-bold text-army-text text-sm sm:text-base">
                          {formatClimateType(climate.climate_type)}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-army-text-secondary space-y-1 font-medium">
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
          <TabsContent value="fabrics" className="space-y-4 sm:space-y-6">
            <Card className="military-card">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-army-text font-military text-sm sm:text-base lg:text-lg">
                  Available Military Fabrics • उपलब्ध सैन्य कपड़े
                </CardTitle>
                <CardDescription className="text-army-text-secondary font-semibold text-xs sm:text-sm">
                  Military-grade fabrics with detailed specifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                  {fabrics.map((fabric, index) => (
                    <Card key={index} className="fabric-card hover:shadow-xl transition-all duration-300 border-2 border-army-border">
                      <CardHeader className="pb-2 sm:pb-3">
                        <CardTitle className="text-sm sm:text-base lg:text-lg text-army-text font-military truncate">
                          {fabric.name}
                        </CardTitle>
                        <CardDescription className="flex items-center justify-between">
                          <span className="font-semibold text-army-text-secondary text-xs sm:text-sm">
                            {fabric.weight_gsm}g/m²
                          </span>
                          <Badge variant="outline" className="bg-army-gold/20 text-army-gold-dark border-army-gold font-bold text-xs">
                            ₹{fabric.cost_per_meter}/m
                          </Badge>
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3 sm:space-y-4 pt-0">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs sm:text-sm text-army-text-secondary font-semibold">Breathability</span>
                            <span className="text-xs sm:text-sm font-bold text-army-text">{fabric.breathability_rating}/10</span>
                          </div>
                          <Progress value={fabric.breathability_rating * 10} className="h-2 sm:h-3 military-progress" />
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs sm:text-sm text-army-text-secondary font-semibold">Durability</span>
                            <span className="text-xs sm:text-sm font-bold text-army-text">{fabric.durability_rating}/10</span>
                          </div>
                          <Progress value={fabric.durability_rating * 10} className="h-2 sm:h-3 military-progress" />
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs sm:text-sm text-army-text-secondary font-semibold">Moisture Wicking</span>
                            <span className="text-xs sm:text-sm font-bold text-army-text">{fabric.moisture_wicking}/10</span>
                          </div>
                          <Progress value={fabric.moisture_wicking * 10} className="h-2 sm:h-3 military-progress" />
                        </div>

                        <div className="pt-2 sm:pt-3 border-t border-army-border">
                          <p className="text-xs sm:text-sm font-bold text-army-text mb-2">Composition:</p>
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(fabric.composition).map(([material, percentage]) => (
                              <Badge key={material} variant="secondary" className="text-xs bg-army-green/20 text-army-green-dark font-semibold">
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
          <TabsContent value="analysis" className="space-y-4 sm:space-y-6">
            <Card className="military-card">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-army-text font-military text-sm sm:text-base lg:text-lg">
                  Performance Analysis • प्रदर्शन विश्लेषण
                </CardTitle>
                <CardDescription className="text-army-text-secondary font-semibold text-xs sm:text-sm">
                  Select fabrics and climates to analyze performance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs sm:text-sm font-bold text-army-text mb-2 block uppercase tracking-wide">
                      Select Fabrics:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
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
                            className="border-army-border"
                          />
                          <label
                            htmlFor={fabric.id}
                            className="text-xs sm:text-sm font-semibold leading-none text-army-text cursor-pointer min-w-0 flex-1 truncate"
                          >
                            {fabric.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs sm:text-sm font-bold text-army-text mb-2 block uppercase tracking-wide">
                      Select Climates:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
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
                            className="border-army-border"
                          />
                          <label
                            htmlFor={climate.id}
                            className="text-xs sm:text-sm font-semibold leading-none text-army-text cursor-pointer"
                          >
                            {formatClimateType(climate.climate_type)}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                  <Button 
                    onClick={runPerformanceAnalysis} 
                    disabled={loading || selectedFabrics.length === 0 || selectedClimates.length === 0}
                    className="military-button-primary font-bold text-xs sm:text-sm flex-1 sm:flex-none"
                  >
                    {loading ? 'Analyzing...' : 'Run Performance Analysis'}
                  </Button>
                  <Button 
                    onClick={runSustainabilityAnalysis} 
                    disabled={loading || selectedFabrics.length === 0}
                    className="military-button-secondary font-bold text-xs sm:text-sm flex-1 sm:flex-none"
                  >
                    {loading ? 'Analyzing...' : 'Sustainability Analysis'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Performance Results */}
            {analysisResults && (
              <Card className="military-card">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 text-army-text font-military text-sm sm:text-base lg:text-lg">
                    <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 text-army-green-dark" />
                    <span>Performance Analysis Results • प्रदर्शन विश्लेषण परिणाम</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 sm:space-y-6">
                    {analysisResults.map((result, index) => (
                      <div key={index} className="analysis-result-card">
                        <h3 className="font-bold text-base sm:text-lg text-army-text mb-3 font-military">
                          {result.fabric_name}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                          {result.climate_performance.map((perf, perfIndex) => (
                            <div key={perfIndex} className="performance-card">
                              <div className="flex items-center space-x-2 mb-2">
                                {getClimateIcon(perf.climate_type)}
                                <span className="font-bold text-xs sm:text-sm text-army-text">
                                  {formatClimateType(perf.climate_type)}
                                </span>
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between">
                                  <span className="text-xs text-army-text-secondary font-semibold">Performance:</span>
                                  <span className={`text-xs font-bold ${getScoreColor(perf.performance_score)}`}>
                                    {Math.round(perf.performance_score)}%
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs text-army-text-secondary font-semibold">Comfort:</span>
                                  <span className="text-xs font-bold text-army-text">{perf.comfort_rating}/10</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs text-army-text-secondary font-semibold">Durability:</span>
                                  <span className="text-xs font-bold text-army-text">{perf.durability_months}mo</span>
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
              <Card className="military-card">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 text-army-text font-military text-sm sm:text-base lg:text-lg">
                    <Leaf className="h-4 w-4 sm:h-5 sm:w-5 text-army-green-dark" />
                    <span>Sustainability Analysis Results • स्थिरता विश्लेषण परिणाम</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                    {sustainabilityResults.map((result, index) => (
                      <div key={index} className="sustainability-card">
                        <h3 className="font-bold text-base sm:text-lg text-army-text mb-3 font-military">
                          {result.fabric_name}
                        </h3>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-xs sm:text-sm text-army-text-secondary font-semibold">Overall Score:</span>
                            <Badge className={`${getScoreColor(result.sustainability_score)} bg-transparent border font-bold text-xs`}>
                              {Math.round(result.sustainability_score)}%
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs sm:text-sm">
                              <span className="font-semibold text-army-text-secondary">Recyclability:</span>
                              <span className="font-bold text-army-text">{result.recyclability}/10</span>
                            </div>
                            <div className="flex justify-between text-xs sm:text-sm">
                              <span className="font-semibold text-army-text-secondary">Biodegradability:</span>
                              <span className="font-bold text-army-text">{result.biodegradability}/10</span>
                            </div>
                            <div className="flex justify-between text-xs sm:text-sm">
                              <span className="font-semibold text-army-text-secondary">Carbon Footprint:</span>
                              <span className="font-bold text-army-text">{result.carbon_footprint}kg CO₂</span>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-army-border">
                            <p className="text-xs text-army-text-secondary font-medium">{result.recommendation}</p>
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
          <TabsContent value="recommendations" className="space-y-4 sm:space-y-6">
            <Card className="military-card">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="text-army-text font-military text-sm sm:text-base lg:text-lg">
                  AI-Powered Fabric Recommendations • एआई-संचालित कपड़ा सिफारिशें
                </CardTitle>
                <CardDescription className="text-army-text-secondary font-semibold text-xs sm:text-sm">
                  Get intelligent recommendations based on climate and requirements
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs sm:text-sm font-bold text-army-text mb-2 block uppercase tracking-wide">
                      Select Climate Requirements:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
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
                            className="border-army-border"
                          />
                          <label
                            htmlFor={`rec-${climate.id}`}
                            className="text-xs sm:text-sm font-semibold leading-none text-army-text cursor-pointer"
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
                  className="military-button-primary font-bold text-xs sm:text-sm w-full sm:w-auto"
                >
                  {loading ? 'Generating...' : 'Get AI Recommendations'}
                </Button>
              </CardContent>
            </Card>

            {/* Recommendations Results */}
            {recommendations && (
              <Card className="military-card">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 text-army-text font-military text-sm sm:text-base lg:text-lg">
                    <Award className="h-4 w-4 sm:h-5 sm:w-5 text-army-gold-dark" />
                    <span>AI Recommendations • एआई सिफारिशें</span>
                  </CardTitle>
                  <CardDescription className="text-army-text-secondary font-semibold text-xs sm:text-sm">
                    Confidence Level: {Math.round(recommendations.confidence_level * 10)}%
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6">
                  <Alert className="recommendation-alert">
                    <Award className="h-4 w-4 text-army-gold-dark" />
                    <AlertDescription className="text-army-text font-semibold text-xs sm:text-sm">
                      {recommendations.reasoning}
                    </AlertDescription>
                  </Alert>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                    {recommendations.recommended_fabrics.map((fabric, index) => (
                      <Card key={index} className="recommendation-card">
                        <CardHeader className="pb-2 sm:pb-3">
                          <CardTitle className="text-base sm:text-lg text-army-text font-military">
                            {fabric.fabric_name}
                          </CardTitle>
                          <CardDescription>
                            <Badge className="bg-army-gold/20 text-army-gold-dark border-army-gold font-bold text-xs">
                              Suitability: {Math.round(fabric.suitability_score)}%
                            </Badge>
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 pt-0">
                          <div className="grid grid-cols-2 gap-3 sm:gap-4">
                            <div className="text-center p-2 sm:p-3 bg-army-green/10 rounded-lg border border-army-green/30">
                              <p className="text-xs text-army-text-secondary font-semibold uppercase">Cost Efficiency</p>
                              <p className="text-base sm:text-lg font-bold text-army-green-dark font-military">
                                {fabric.cost_efficiency}/10
                              </p>
                            </div>
                            <div className="text-center p-2 sm:p-3 bg-indian-green/10 rounded-lg border border-indian-green/30">
                              <p className="text-xs text-army-text-secondary font-semibold uppercase">Multi-Climate</p>
                              <p className="text-base sm:text-lg font-bold text-indian-green-dark font-military">
                                {fabric.multi_climate_rating}/10
                              </p>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-army-border">
                            <p className="text-xs sm:text-sm text-army-text font-medium">{fabric.reasoning}</p>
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
          <TabsContent value="supply-chain" className="space-y-4 sm:space-y-6">
            <Card className="military-card">
              <CardHeader className="pb-3 sm:pb-4">
                <CardTitle className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-2 text-army-text font-military text-sm sm:text-base lg:text-lg">
                  <Factory className="h-4 w-4 sm:h-5 sm:w-5 text-army-green-dark" />
                  <span>Supply Chain Optimization • आपूर्ति श्रृंखला अनुकूलन</span>
                </CardTitle>
                <CardDescription className="text-army-text-secondary font-semibold text-xs sm:text-sm">
                  AI-powered demand forecasting and inventory optimization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                  <Card className="supply-chain-card">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 mb-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-army-green/20 rounded-lg flex items-center justify-center border border-army-green/30 self-center sm:self-auto">
                          <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-army-green-dark" />
                        </div>
                        <div className="text-center sm:text-left">
                          <h3 className="font-bold text-army-text font-military text-sm sm:text-base">Demand Forecasting</h3>
                          <p className="text-xs sm:text-sm text-army-text-secondary font-semibold">AI predicts fabric needs across all bases</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-army-text-secondary">Next Quarter:</span>
                          <span className="font-bold text-army-text">15,000m²</span>
                        </div>
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-army-text-secondary">Accuracy:</span>
                          <span className="font-bold text-army-green-dark">94%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="supply-chain-card">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 mb-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-saffron/20 rounded-lg flex items-center justify-center border border-saffron/30 self-center sm:self-auto">
                          <Package className="h-5 w-5 sm:h-6 sm:w-6 text-saffron-dark" />
                        </div>
                        <div className="text-center sm:text-left">
                          <h3 className="font-bold text-army-text font-military text-sm sm:text-base">Inventory Optimization</h3>
                          <p className="text-xs sm:text-sm text-army-text-secondary font-semibold">Reduce complexity, improve distribution</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-army-text-secondary">Stock Reduction:</span>
                          <span className="font-bold text-army-green-dark">-32%</span>
                        </div>
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-army-text-secondary">Cost Savings:</span>
                          <span className="font-bold text-army-green-dark">₹2.4Cr</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="supply-chain-card">
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 mb-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-indian-green/20 rounded-lg flex items-center justify-center border border-indian-green/30 self-center sm:self-auto">
                          <Users className="h-5 w-5 sm:h-6 sm:w-6 text-indian-green-dark" />
                        </div>
                        <div className="text-center sm:text-left">
                          <h3 className="font-bold text-army-text font-military text-sm sm:text-base">Supplier Network</h3>
                          <p className="text-xs sm:text-sm text-army-text-secondary font-semibold">Optimized supplier relationships</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-army-text-secondary">Active Suppliers:</span>
                          <span className="font-bold text-army-text">12</span>
                        </div>
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-army-text-secondary">Avg Lead Time:</span>
                          <span className="font-bold text-army-text">18 days</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Supply Chain Insights */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-6">
                  <Card className="military-card">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base sm:text-lg text-army-text font-military">
                        Regional Distribution • क्षेत्रीय वितरण
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 sm:space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs sm:text-sm font-semibold text-army-text">Northern Command</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={85} className="w-16 sm:w-20 h-2 sm:h-3 military-progress" />
                            <span className="text-xs sm:text-sm font-bold text-army-text min-w-[30px]">85%</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs sm:text-sm font-semibold text-army-text">Western Command</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={72} className="w-16 sm:w-20 h-2 sm:h-3 military-progress" />
                            <span className="text-xs sm:text-sm font-bold text-army-text min-w-[30px]">72%</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs sm:text-sm font-semibold text-army-text">Eastern Command</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={68} className="w-16 sm:w-20 h-2 sm:h-3 military-progress" />
                            <span className="text-xs sm:text-sm font-bold text-army-text min-w-[30px]">68%</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs sm:text-sm font-semibold text-army-text">Southern Command</span>
                          <div className="flex items-center space-x-2">
                            <Progress value={91} className="w-16 sm:w-20 h-2 sm:h-3 military-progress" />
                            <span className="text-xs sm:text-sm font-bold text-army-text min-w-[30px]">91%</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="military-card">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base sm:text-lg text-army-text font-military">
                        Cost Analysis • लागत विश्लेषण
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 sm:space-y-4">
                        <div className="flex justify-between">
                          <span className="text-xs sm:text-sm text-army-text-secondary font-semibold">Material Cost:</span>
                          <span className="font-bold text-army-text text-xs sm:text-sm">₹18.50/m²</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs sm:text-sm text-army-text-secondary font-semibold">Transport Cost:</span>
                          <span className="font-bold text-army-text text-xs sm:text-sm">₹2.30/m²</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs sm:text-sm text-army-text-secondary font-semibold">Processing Cost:</span>
                          <span className="font-bold text-army-text text-xs sm:text-sm">₹3.20/m²</span>
                        </div>
                        <div className="flex justify-between border-t pt-2 border-army-border">
                          <span className="text-xs sm:text-sm font-bold text-army-text uppercase">Total Cost:</span>
                          <span className="font-bold text-lg sm:text-xl text-army-text font-military">₹24.00/m²</span>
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