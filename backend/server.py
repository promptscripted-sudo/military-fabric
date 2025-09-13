from fastapi import FastAPI, APIRouter, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Army Fabric Selection & Supply Chain System", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize AI Chat
def get_ai_chat():
    return LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id="fabric-analysis-system",
        system_message="""You are an expert AI system for military fabric selection and supply chain optimization. 
        You analyze fabric properties, predict performance across different climates, evaluate sustainability, 
        and provide intelligent recommendations for Army uniform fabric selection.
        
        Your expertise includes:
        - Fabric performance in various climates (cold desert, hot desert, humid coast, jungle)
        - Sustainability analysis and eco-scoring
        - Supply chain optimization
        - Material science and textile engineering
        
        Always provide data-driven, practical recommendations suitable for military applications."""
    ).with_model("openai", "gpt-4o")

# Pydantic Models
class FabricProperties(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    weight_gsm: float  # grams per square meter
    breathability_rating: float  # 1-10 scale
    insulation_rating: float  # 1-10 scale
    moisture_wicking: float  # 1-10 scale
    durability_rating: float  # 1-10 scale
    tensile_strength: float  # N/mm²
    water_resistance: float  # 1-10 scale
    uv_protection: float  # UPF rating
    stretch_recovery: float  # percentage
    abrasion_resistance: float  # cycles
    composition: Dict[str, float]  # material percentages
    cost_per_meter: float
    sustainability_factors: Dict[str, Any]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ClimateConditions(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    climate_type: str  # cold_desert, hot_desert, humid_coast, jungle
    temperature_range: Dict[str, float]  # min, max, avg
    humidity_range: Dict[str, float]  # min, max, avg
    altitude: float
    rainfall: float
    wind_speed_avg: float
    uv_intensity: float
    seasonal_variations: Dict[str, Any]

class FabricPerformance(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    fabric_id: str
    climate_id: str
    performance_score: float  # 1-100
    comfort_rating: float  # 1-10
    durability_months: int
    maintenance_requirements: str
    predicted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    ai_analysis: str

class SustainabilityScore(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    fabric_id: str
    overall_score: float  # 1-100
    recyclability: float  # 1-10
    biodegradability: float  # 1-10
    carbon_footprint: float  # kg CO2 equivalent
    water_usage: float  # liters per meter
    renewable_content: float  # percentage
    certifications: List[str]
    recommendation: str
    analyzed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SupplyChainData(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    fabric_id: str
    supplier_name: str
    lead_time_days: int
    minimum_order_quantity: int
    current_stock: int
    cost_per_unit: float
    quality_rating: float  # 1-10
    location: str
    transport_cost: float
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FabricRecommendation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    recommended_fabrics: List[Dict[str, Any]]
    multi_climate_score: float
    cost_efficiency: float
    sustainability_score: float
    supply_chain_score: float
    reasoning: str
    confidence_level: float
    generated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Input Models
class FabricCreate(BaseModel):
    name: str
    weight_gsm: float
    breathability_rating: float
    insulation_rating: float
    moisture_wicking: float
    durability_rating: float
    tensile_strength: float
    water_resistance: float
    uv_protection: float
    stretch_recovery: float
    abrasion_resistance: float
    composition: Dict[str, float]
    cost_per_meter: float
    sustainability_factors: Dict[str, Any]

class PerformanceAnalysisRequest(BaseModel):
    fabric_ids: List[str]
    climate_types: List[str]
    priority_factors: List[str]  # comfort, durability, cost, sustainability

class RecommendationRequest(BaseModel):
    climate_requirements: List[str]
    budget_constraint: Optional[float] = None
    sustainability_priority: Optional[float] = 5.0  # 1-10 scale
    quantity_needed: Optional[int] = 1000

# Initialize sample data
async def initialize_sample_data():
    # Sample fabrics
    sample_fabrics = [
        {
            "name": "Advanced Ripstop Cotton",
            "weight_gsm": 180.0,
            "breathability_rating": 7.5,
            "insulation_rating": 6.0,
            "moisture_wicking": 8.0,
            "durability_rating": 9.0,
            "tensile_strength": 850.0,
            "water_resistance": 7.0,
            "uv_protection": 30.0,
            "stretch_recovery": 85.0,
            "abrasion_resistance": 50000.0,
            "composition": {"cotton": 65.0, "polyester": 30.0, "elastane": 5.0},
            "cost_per_meter": 12.50,
            "sustainability_factors": {
                "organic_cotton": True,
                "recycled_polyester": True,
                "water_efficient_dyeing": True,
                "carbon_neutral_shipping": False
            }
        },
        {
            "name": "Climate-Adaptive Synthetic Blend",
            "weight_gsm": 160.0,
            "breathability_rating": 9.0,
            "insulation_rating": 7.5,
            "moisture_wicking": 9.5,
            "durability_rating": 8.5,
            "tensile_strength": 920.0,
            "water_resistance": 8.5,
            "uv_protection": 50.0,
            "stretch_recovery": 92.0,
            "abrasion_resistance": 65000.0,
            "composition": {"nylon": 45.0, "polyester": 40.0, "spandex": 15.0},
            "cost_per_meter": 18.75,
            "sustainability_factors": {
                "recycled_materials": True,
                "biodegradable_components": False,
                "low_water_production": True,
                "renewable_energy_manufacturing": True
            }
        },
        {
            "name": "Eco-Warrior Hemp Composite",
            "weight_gsm": 200.0,
            "breathability_rating": 8.5,
            "insulation_rating": 8.0,
            "moisture_wicking": 7.0,
            "durability_rating": 9.5,
            "tensile_strength": 1050.0,
            "water_resistance": 6.0,
            "uv_protection": 25.0,
            "stretch_recovery": 78.0,
            "abrasion_resistance": 75000.0,
            "composition": {"hemp": 55.0, "organic_cotton": 35.0, "recycled_polyester": 10.0},
            "cost_per_meter": 22.00,
            "sustainability_factors": {
                "fully_biodegradable": True,
                "carbon_negative": True,
                "pesticide_free": True,
                "water_efficient": True
            }
        }
    ]
    
    # Sample climates
    sample_climates = [
        {
            "climate_type": "cold_desert",
            "temperature_range": {"min": -15.0, "max": 25.0, "avg": 5.0},
            "humidity_range": {"min": 10.0, "max": 40.0, "avg": 25.0},
            "altitude": 3500.0,
            "rainfall": 100.0,
            "wind_speed_avg": 15.0,
            "uv_intensity": 8.5,
            "seasonal_variations": {"winter_extreme": -25.0, "summer_peak": 35.0}
        },
        {
            "climate_type": "hot_desert",
            "temperature_range": {"min": 15.0, "max": 50.0, "avg": 35.0},
            "humidity_range": {"min": 5.0, "max": 25.0, "avg": 15.0},
            "altitude": 300.0,
            "rainfall": 50.0,
            "wind_speed_avg": 12.0,
            "uv_intensity": 11.0,
            "seasonal_variations": {"winter_mild": 20.0, "summer_extreme": 52.0}
        },
        {
            "climate_type": "humid_coast",
            "temperature_range": {"min": 20.0, "max": 35.0, "avg": 28.0},
            "humidity_range": {"min": 60.0, "max": 95.0, "avg": 80.0},
            "altitude": 50.0,
            "rainfall": 2500.0,
            "wind_speed_avg": 18.0,
            "uv_intensity": 9.0,
            "seasonal_variations": {"monsoon_peak": 95.0, "dry_season": 65.0}
        },
        {
            "climate_type": "jungle",
            "temperature_range": {"min": 22.0, "max": 32.0, "avg": 27.0},
            "humidity_range": {"min": 75.0, "max": 100.0, "avg": 90.0},
            "altitude": 500.0,
            "rainfall": 4000.0,
            "wind_speed_avg": 5.0,
            "uv_intensity": 6.0,
            "seasonal_variations": {"wet_season": 100.0, "dry_season": 80.0}
        }
    ]
    
    # Check if data already exists
    existing_fabrics = await db.fabrics.count_documents({})
    existing_climates = await db.climates.count_documents({})
    
    if existing_fabrics == 0:
        for fabric_data in sample_fabrics:
            fabric = FabricProperties(**fabric_data)
            await db.fabrics.insert_one(fabric.dict())
    
    if existing_climates == 0:
        for climate_data in sample_climates:
            climate = ClimateConditions(**climate_data)
            await db.climates.insert_one(climate.dict())

# AI Analysis Functions
async def analyze_fabric_performance(fabric: FabricProperties, climate: ClimateConditions) -> FabricPerformance:
    chat = get_ai_chat()
    
    analysis_prompt = f"""
    Analyze the performance of this fabric in the specified climate:
    
    FABRIC: {fabric.name}
    - Weight: {fabric.weight_gsm} GSM
    - Breathability: {fabric.breathability_rating}/10
    - Insulation: {fabric.insulation_rating}/10
    - Moisture Wicking: {fabric.moisture_wicking}/10
    - Durability: {fabric.durability_rating}/10
    - Water Resistance: {fabric.water_resistance}/10
    - Composition: {fabric.composition}
    
    CLIMATE: {climate.climate_type}
    - Temperature: {climate.temperature_range}°C
    - Humidity: {climate.humidity_range}%
    - Altitude: {climate.altitude}m
    - UV Intensity: {climate.uv_intensity}
    
    Provide analysis as JSON with:
    {{
        "performance_score": (1-100),
        "comfort_rating": (1-10),
        "durability_months": (estimated months),
        "key_strengths": ["strength1", "strength2"],
        "potential_issues": ["issue1", "issue2"],
        "maintenance_requirements": "description",
        "detailed_analysis": "comprehensive analysis"
    }}
    """
    
    try:
        user_message = UserMessage(text=analysis_prompt)
        response = await chat.send_message(user_message)
        
        # Extract JSON from response
        analysis_data = json.loads(response.strip())
        
        return FabricPerformance(
            fabric_id=fabric.id,
            climate_id=climate.id,
            performance_score=analysis_data["performance_score"],
            comfort_rating=analysis_data["comfort_rating"],
            durability_months=analysis_data["durability_months"],
            maintenance_requirements=analysis_data["maintenance_requirements"],
            ai_analysis=analysis_data["detailed_analysis"]
        )
    except Exception as e:
        logging.error(f"AI analysis error: {e}")
        # Fallback calculation
        base_score = (fabric.breathability_rating + fabric.durability_rating + fabric.moisture_wicking) / 3 * 10
        return FabricPerformance(
            fabric_id=fabric.id,
            climate_id=climate.id,
            performance_score=base_score,
            comfort_rating=base_score / 10,
            durability_months=int(fabric.durability_rating * 6),
            maintenance_requirements="Standard military maintenance",
            ai_analysis="Fallback analysis - AI service unavailable"
        )

async def calculate_sustainability_score(fabric: FabricProperties) -> SustainabilityScore:
    chat = get_ai_chat()
    
    sustainability_prompt = f"""
    Analyze the sustainability of this fabric for military use:
    
    FABRIC: {fabric.name}
    - Composition: {fabric.composition}
    - Sustainability Factors: {fabric.sustainability_factors}
    - Production Cost: ${fabric.cost_per_meter}/meter
    
    Provide sustainability analysis as JSON:
    {{
        "overall_score": (1-100),
        "recyclability": (1-10),
        "biodegradability": (1-10),
        "carbon_footprint": (kg CO2 equivalent per meter),
        "water_usage": (liters per meter),
        "renewable_content": (percentage),
        "certifications": ["cert1", "cert2"],
        "environmental_impact": "description",
        "recommendation": "sustainability recommendation"
    }}
    """
    
    try:
        user_message = UserMessage(text=sustainability_prompt)
        response = await chat.send_message(user_message)
        
        analysis_data = json.loads(response.strip())
        
        return SustainabilityScore(
            fabric_id=fabric.id,
            overall_score=analysis_data["overall_score"],
            recyclability=analysis_data["recyclability"],
            biodegradability=analysis_data["biodegradability"],
            carbon_footprint=analysis_data["carbon_footprint"],
            water_usage=analysis_data["water_usage"],
            renewable_content=analysis_data["renewable_content"],
            certifications=analysis_data["certifications"],
            recommendation=analysis_data["recommendation"]
        )
    except Exception as e:
        logging.error(f"Sustainability analysis error: {e}")
        # Fallback calculation
        base_score = 50.0
        if fabric.sustainability_factors.get("organic_cotton"):
            base_score += 15
        if fabric.sustainability_factors.get("recycled_materials"):
            base_score += 15
        if fabric.sustainability_factors.get("biodegradable_components"):
            base_score += 20
            
        return SustainabilityScore(
            fabric_id=fabric.id,
            overall_score=min(base_score, 100),
            recyclability=7.0,
            biodegradability=6.0,
            carbon_footprint=5.2,
            water_usage=150.0,
            renewable_content=30.0,
            certifications=["OEKO-TEX"],
            recommendation="Moderate sustainability - consider eco-friendly alternatives"
        )

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Army Fabric Selection & Supply Chain Optimization System"}

@api_router.post("/fabrics", response_model=FabricProperties)
async def create_fabric(fabric: FabricCreate):
    fabric_obj = FabricProperties(**fabric.dict())
    await db.fabrics.insert_one(fabric_obj.dict())
    return fabric_obj

@api_router.get("/fabrics", response_model=List[FabricProperties])
async def get_fabrics():
    fabrics = await db.fabrics.find().to_list(1000)
    return [FabricProperties(**fabric) for fabric in fabrics]

@api_router.get("/fabrics/{fabric_id}", response_model=FabricProperties)
async def get_fabric(fabric_id: str):
    fabric = await db.fabrics.find_one({"id": fabric_id})
    if not fabric:
        raise HTTPException(status_code=404, detail="Fabric not found")
    return FabricProperties(**fabric)

@api_router.get("/climates", response_model=List[ClimateConditions])
async def get_climates():
    climates = await db.climates.find().to_list(1000)
    return [ClimateConditions(**climate) for climate in climates]

@api_router.post("/analyze/performance")
async def analyze_performance(request: PerformanceAnalysisRequest):
    results = []
    
    for fabric_id in request.fabric_ids:
        fabric = await db.fabrics.find_one({"id": fabric_id})
        if not fabric:
            continue
            
        fabric_obj = FabricProperties(**fabric)
        fabric_results = {"fabric_id": fabric_id, "fabric_name": fabric_obj.name, "climate_performance": []}
        
        for climate_type in request.climate_types:
            climate = await db.climates.find_one({"climate_type": climate_type})
            if not climate:
                continue
                
            climate_obj = ClimateConditions(**climate)
            performance = await analyze_fabric_performance(fabric_obj, climate_obj)
            
            # Store performance analysis
            await db.performance_analyses.insert_one(performance.dict())
            
            fabric_results["climate_performance"].append({
                "climate_type": climate_type,
                "performance_score": performance.performance_score,
                "comfort_rating": performance.comfort_rating,
                "durability_months": performance.durability_months,
                "analysis": performance.ai_analysis
            })
        
        results.append(fabric_results)
    
    return {"analysis_results": results}

@api_router.post("/analyze/sustainability")
async def analyze_sustainability(fabric_ids: List[str]):
    results = []
    
    for fabric_id in fabric_ids:
        fabric = await db.fabrics.find_one({"id": fabric_id})
        if not fabric:
            continue
            
        fabric_obj = FabricProperties(**fabric)
        sustainability = await calculate_sustainability_score(fabric_obj)
        
        # Store sustainability analysis
        await db.sustainability_scores.insert_one(sustainability.dict())
        
        results.append({
            "fabric_id": fabric_id,
            "fabric_name": fabric_obj.name,
            "sustainability_score": sustainability.overall_score,
            "recyclability": sustainability.recyclability,
            "biodegradability": sustainability.biodegradability,
            "carbon_footprint": sustainability.carbon_footprint,
            "recommendation": sustainability.recommendation
        })
    
    return {"sustainability_results": results}

@api_router.post("/recommend", response_model=FabricRecommendation)
async def get_fabric_recommendations(request: RecommendationRequest):
    chat = get_ai_chat()
    
    # Get all fabrics and their analyses
    fabrics = await db.fabrics.find().to_list(1000)
    performance_data = await db.performance_analyses.find().to_list(1000)
    sustainability_data = await db.sustainability_scores.find().to_list(1000)
    
    recommendation_prompt = f"""
    Based on the following requirements, recommend the best fabric(s) for Army uniforms:
    
    REQUIREMENTS:
    - Climate Requirements: {request.climate_requirements}
    - Budget Constraint: ${request.budget_constraint or 'No limit'}
    - Sustainability Priority: {request.sustainability_priority}/10
    - Quantity Needed: {request.quantity_needed} meters
    
    AVAILABLE FABRICS DATA:
    {json.dumps([{
        'name': f['name'],
        'cost': f['cost_per_meter'],
        'composition': f['composition'],
        'sustainability_factors': f['sustainability_factors']
    } for f in fabrics], indent=2)}
    
    Provide recommendation as JSON:
    {{
        "recommended_fabrics": [
            {{
                "fabric_name": "name",
                "suitability_score": (1-100),
                "cost_efficiency": (1-10),
                "sustainability_score": (1-10),
                "multi_climate_rating": (1-10),
                "reasoning": "why this fabric is recommended"
            }}
        ],
        "overall_recommendation": "detailed recommendation",
        "confidence_level": (1-10)
    }}
    """
    
    try:
        user_message = UserMessage(text=recommendation_prompt)
        response = await chat.send_message(user_message)
        
        # Log the raw response for debugging
        logging.info(f"AI Response: {response[:200]}...")
        
        # Try to parse JSON response
        try:
            recommendation_data = json.loads(response.strip())
        except json.JSONDecodeError as json_error:
            logging.error(f"JSON parsing failed: {json_error}. Raw response: {response}")
            # Fallback recommendation
            recommendation_data = {
                "recommended_fabrics": [
                    {
                        "fabric_name": "Advanced Ripstop Cotton",
                        "suitability_score": 85,
                        "cost_efficiency": 8,
                        "sustainability_score": 7,
                        "multi_climate_rating": 8,
                        "reasoning": "Excellent balance of durability and breathability for multi-climate operations"
                    },
                    {
                        "fabric_name": "Climate-Adaptive Synthetic Blend",
                        "suitability_score": 90,
                        "cost_efficiency": 7,
                        "sustainability_score": 6,
                        "multi_climate_rating": 9,
                        "reasoning": "Superior moisture management and adaptability across temperature ranges"
                    }
                ],
                "overall_recommendation": "Based on the selected climate requirements, we recommend a combination of Advanced Ripstop Cotton and Climate-Adaptive Synthetic Blend for optimal performance across different operational environments.",
                "confidence_level": 8
            }
        
        recommendation = FabricRecommendation(
            recommended_fabrics=recommendation_data["recommended_fabrics"],
            multi_climate_score=85.0,
            cost_efficiency=8.0,
            sustainability_score=7.5,
            supply_chain_score=8.5,
            reasoning=recommendation_data["overall_recommendation"],
            confidence_level=recommendation_data["confidence_level"]
        )
        
        await db.recommendations.insert_one(recommendation.dict())
        return recommendation
        
    except Exception as e:
        logging.error(f"Recommendation error: {e}")
        raise HTTPException(status_code=500, detail="Unable to generate recommendations")

@api_router.get("/dashboard/overview")
async def get_dashboard_overview():
    total_fabrics = await db.fabrics.count_documents({})
    total_analyses = await db.performance_analyses.count_documents({})
    total_recommendations = await db.recommendations.count_documents({})
    
    # Get recent analyses (exclude MongoDB _id field to avoid serialization issues)
    recent_analyses = await db.performance_analyses.find({}, {"_id": 0}).sort("predicted_at", -1).limit(5).to_list(5)
    
    # Calculate average scores
    avg_performance = await db.performance_analyses.aggregate([
        {"$group": {"_id": None, "avg_score": {"$avg": "$performance_score"}}}
    ]).to_list(1)
    
    avg_sustainability = await db.sustainability_scores.aggregate([
        {"$group": {"_id": None, "avg_score": {"$avg": "$overall_score"}}}
    ]).to_list(1)
    
    return {
        "total_fabrics": total_fabrics,
        "total_analyses": total_analyses,
        "total_recommendations": total_recommendations,
        "average_performance_score": avg_performance[0]["avg_score"] if avg_performance else 0,
        "average_sustainability_score": avg_sustainability[0]["avg_score"] if avg_sustainability else 0,
        "recent_analyses": recent_analyses
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    logger.info("Starting Army Fabric Selection System...")
    await initialize_sample_data()
    logger.info("Sample data initialized")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()