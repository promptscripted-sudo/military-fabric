import requests
import sys
import json
from datetime import datetime

class ArmyFabricSystemTester:
    def __init__(self, base_url="https://armyweave-ops.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.fabric_ids = []
        self.climate_types = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else f"{self.api_url}/"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                return False, {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout after {timeout}s")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        if success and isinstance(response, dict):
            print(f"   Message: {response.get('message', 'No message')}")
        return success

    def test_get_fabrics(self):
        """Test getting all fabrics"""
        success, response = self.run_test(
            "Get All Fabrics",
            "GET",
            "fabrics",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} fabrics")
            expected_fabrics = ["Advanced Ripstop Cotton", "Climate-Adaptive Synthetic Blend", "Eco-Warrior Hemp Composite"]
            
            # Store fabric IDs for later tests
            self.fabric_ids = [fabric.get('id') for fabric in response if fabric.get('id')]
            
            # Check if expected fabrics are present
            fabric_names = [fabric.get('name') for fabric in response]
            for expected in expected_fabrics:
                if expected in fabric_names:
                    print(f"   ✓ Found expected fabric: {expected}")
                else:
                    print(f"   ⚠ Missing expected fabric: {expected}")
            
            # Validate fabric structure
            if response:
                sample_fabric = response[0]
                required_fields = ['id', 'name', 'weight_gsm', 'breathability_rating', 'durability_rating', 'composition', 'cost_per_meter']
                for field in required_fields:
                    if field in sample_fabric:
                        print(f"   ✓ Has required field: {field}")
                    else:
                        print(f"   ⚠ Missing field: {field}")
        
        return success

    def test_get_climates(self):
        """Test getting all climates"""
        success, response = self.run_test(
            "Get All Climates",
            "GET",
            "climates",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} climates")
            expected_climates = ["cold_desert", "hot_desert", "humid_coast", "jungle"]
            
            # Store climate types for later tests
            self.climate_types = [climate.get('climate_type') for climate in response if climate.get('climate_type')]
            
            # Check if expected climates are present
            found_climates = [climate.get('climate_type') for climate in response]
            for expected in expected_climates:
                if expected in found_climates:
                    print(f"   ✓ Found expected climate: {expected}")
                else:
                    print(f"   ⚠ Missing expected climate: {expected}")
            
            # Validate climate structure
            if response:
                sample_climate = response[0]
                required_fields = ['id', 'climate_type', 'temperature_range', 'humidity_range', 'altitude']
                for field in required_fields:
                    if field in sample_climate:
                        print(f"   ✓ Has required field: {field}")
                    else:
                        print(f"   ⚠ Missing field: {field}")
        
        return success

    def test_dashboard_overview(self):
        """Test dashboard overview endpoint"""
        success, response = self.run_test(
            "Dashboard Overview",
            "GET",
            "dashboard/overview",
            200
        )
        if success and isinstance(response, dict):
            metrics = ['total_fabrics', 'total_analyses', 'total_recommendations']
            for metric in metrics:
                value = response.get(metric, 0)
                print(f"   {metric}: {value}")
            
            # Check if total_fabrics shows expected count (should be 3)
            if response.get('total_fabrics') == 3:
                print("   ✓ Total fabrics count is correct (3)")
            else:
                print(f"   ⚠ Expected 3 fabrics, got {response.get('total_fabrics')}")
        
        return success

    def test_performance_analysis(self):
        """Test AI performance analysis"""
        if not self.fabric_ids or not self.climate_types:
            print("❌ Cannot test performance analysis - missing fabric IDs or climate types")
            return False
        
        # Use first 2 fabrics and first 2 climates for testing
        test_fabric_ids = self.fabric_ids[:2]
        test_climate_types = self.climate_types[:2]
        
        success, response = self.run_test(
            "AI Performance Analysis",
            "POST",
            "analyze/performance",
            200,
            data={
                "fabric_ids": test_fabric_ids,
                "climate_types": test_climate_types,
                "priority_factors": ["comfort", "durability", "sustainability"]
            },
            timeout=60  # AI analysis might take longer
        )
        
        if success and isinstance(response, dict):
            results = response.get('analysis_results', [])
            print(f"   Analysis results for {len(results)} fabrics")
            
            for result in results:
                fabric_name = result.get('fabric_name', 'Unknown')
                climate_performance = result.get('climate_performance', [])
                print(f"   ✓ {fabric_name}: {len(climate_performance)} climate analyses")
                
                # Check if performance data has required fields
                for perf in climate_performance:
                    required_fields = ['climate_type', 'performance_score', 'comfort_rating', 'analysis']
                    missing_fields = [field for field in required_fields if field not in perf]
                    if not missing_fields:
                        print(f"     ✓ {perf.get('climate_type')}: Score {perf.get('performance_score')}")
                    else:
                        print(f"     ⚠ Missing fields in performance data: {missing_fields}")
        
        return success

    def test_sustainability_analysis(self):
        """Test AI sustainability analysis"""
        if not self.fabric_ids:
            print("❌ Cannot test sustainability analysis - missing fabric IDs")
            return False
        
        # Use first 2 fabrics for testing
        test_fabric_ids = self.fabric_ids[:2]
        
        success, response = self.run_test(
            "AI Sustainability Analysis",
            "POST",
            "analyze/sustainability",
            200,
            data=test_fabric_ids,
            timeout=60  # AI analysis might take longer
        )
        
        if success and isinstance(response, dict):
            results = response.get('sustainability_results', [])
            print(f"   Sustainability results for {len(results)} fabrics")
            
            for result in results:
                fabric_name = result.get('fabric_name', 'Unknown')
                sustainability_score = result.get('sustainability_score', 0)
                print(f"   ✓ {fabric_name}: Sustainability score {sustainability_score}")
                
                # Check required fields
                required_fields = ['fabric_id', 'fabric_name', 'sustainability_score', 'recyclability', 'recommendation']
                missing_fields = [field for field in required_fields if field not in result]
                if missing_fields:
                    print(f"     ⚠ Missing fields: {missing_fields}")
        
        return success

    def test_ai_recommendations(self):
        """Test AI fabric recommendations"""
        if not self.climate_types:
            print("❌ Cannot test recommendations - missing climate types")
            return False
        
        # Use first 2 climate types for testing
        test_climate_types = self.climate_types[:2]
        
        success, response = self.run_test(
            "AI Fabric Recommendations",
            "POST",
            "recommend",
            200,
            data={
                "climate_requirements": test_climate_types,
                "budget_constraint": 25.0,
                "sustainability_priority": 7.0,
                "quantity_needed": 5000
            },
            timeout=60  # AI recommendations might take longer
        )
        
        if success and isinstance(response, dict):
            recommended_fabrics = response.get('recommended_fabrics', [])
            confidence_level = response.get('confidence_level', 0)
            reasoning = response.get('reasoning', '')
            
            print(f"   Recommended {len(recommended_fabrics)} fabrics")
            print(f"   Confidence level: {confidence_level}")
            print(f"   Reasoning length: {len(reasoning)} characters")
            
            # Check recommended fabric structure
            for fabric in recommended_fabrics:
                required_fields = ['fabric_name', 'suitability_score', 'reasoning']
                missing_fields = [field for field in required_fields if field not in fabric]
                if not missing_fields:
                    print(f"   ✓ {fabric.get('fabric_name')}: Suitability {fabric.get('suitability_score')}")
                else:
                    print(f"     ⚠ Missing fields in recommendation: {missing_fields}")
        
        return success

def main():
    print("🚀 Starting Army Fabric Selection System API Tests")
    print("=" * 60)
    
    tester = ArmyFabricSystemTester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Get Fabrics", tester.test_get_fabrics),
        ("Get Climates", tester.test_get_climates),
        ("Dashboard Overview", tester.test_dashboard_overview),
        ("Performance Analysis", tester.test_performance_analysis),
        ("Sustainability Analysis", tester.test_sustainability_analysis),
        ("AI Recommendations", tester.test_ai_recommendations),
    ]
    
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend is working correctly.")
        return 0
    else:
        failed_tests = tester.tests_run - tester.tests_passed
        print(f"⚠️  {failed_tests} test(s) failed. Check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())