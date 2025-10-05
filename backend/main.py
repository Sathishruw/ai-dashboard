from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import json
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

app = FastAPI(title="Metrics Dashboard API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Models
class FilterSpec(BaseModel):
    key: str
    value: str
    operator: str  # EQ, NEQ, GT, LT, GTE, LTE, CONTAINS, IN

class MetricInfo(BaseModel):
    metric_name: str
    metric_type: str  # sum, count, avg, max, min, percentage

class MexSpec(BaseModel):
    metric_info: MetricInfo
    group_by: List[str]
    chart_type: str  # line, bar, pie, scatter, area, heatmap
    filters: List[FilterSpec]

class DashboardRequest(BaseModel):
    mex_specs: List[MexSpec]
    confidence_score: float

class DataRequest(BaseModel):
    spec: MexSpec
    date_range: Optional[Dict[str, str]] = None
    limit: Optional[int] = 1000

# Sample data generator
def generate_sample_data(spec: MexSpec, num_records: int = 1000):
    """Generate sample data based on metric specification"""
    
    data = []
    metric_name = spec.metric_info.metric_name
    metric_type = spec.metric_info.metric_type
    
    if "revenue" in metric_name.lower():
        regions = ["North America", "Europe", "Asia", "South America", "Africa"]
        quarters = ["Q1", "Q2", "Q3", "Q4"]
        
        for _ in range(num_records):
            record = {
                "region": random.choice(regions),
                "quarter": random.choice(quarters),
                "year": random.choice([2023, 2024]),
                "value": random.uniform(1000, 10000),
                "date": datetime.now() - timedelta(days=random.randint(0, 365))
            }
            data.append(record)
    
    elif "user" in metric_name.lower():
        for i in range(num_records):
            record = {
                "user_id": f"user_{i}",
                "status": random.choice(["active", "inactive", "pending"]),
                "month": (datetime.now() - timedelta(days=i*30)).strftime("%B"),
                "value": random.uniform(100, 5000),
                "growth": random.uniform(-20, 50)
            }
            data.append(record)
    
    elif "product" in metric_name.lower():
        categories = ["Electronics", "Clothing", "Food & Beverage", "Home & Garden", "Sports", "Books"]
        
        for category in categories:
            record = {
                "product_category": category,
                "value": random.uniform(5, 35),
                "units_sold": random.randint(100, 10000),
                "revenue": random.uniform(10000, 100000)
            }
            data.append(record)
    
    else:
        # Generic data generation
        for i in range(num_records):
            record = {
                "id": i,
                "category": f"Category_{random.randint(1, 5)}",
                "value": random.uniform(0, 100),
                "timestamp": datetime.now() - timedelta(hours=random.randint(0, 720))
            }
            data.append(record)
    
    return data

def apply_filters(data: List[Dict], filters: List[FilterSpec]):
    """Apply filters to the data"""
    df = pd.DataFrame(data)
    
    for filter_spec in filters:
        key = filter_spec.key
        value = filter_spec.value
        operator = filter_spec.operator
        
        if key not in df.columns:
            continue
        
        if operator == "EQ":
            df = df[df[key] == value]
        elif operator == "NEQ":
            df = df[df[key] != value]
        elif operator == "GT":
            df = df[df[key] > float(value)]
        elif operator == "LT":
            df = df[df[key] < float(value)]
        elif operator == "GTE":
            df = df[df[key] >= float(value)]
        elif operator == "LTE":
            df = df[df[key] <= float(value)]
        elif operator == "CONTAINS":
            df = df[df[key].astype(str).str.contains(value, case=False)]
        elif operator == "IN":
            values = value.split(",")
            df = df[df[key].isin(values)]
    
    return df.to_dict("records")

def aggregate_data(data: List[Dict], spec: MexSpec):
    """Aggregate data based on metric type and grouping"""
    df = pd.DataFrame(data)
    
    if not spec.group_by:
        return data
    
    metric_type = spec.metric_info.metric_type
    group_cols = [col for col in spec.group_by if col in df.columns]
    
    if not group_cols:
        return data
    
    # Perform aggregation based on metric type
    if metric_type == "sum":
        result = df.groupby(group_cols)["value"].sum().reset_index()
    elif metric_type == "count":
        result = df.groupby(group_cols).size().reset_index(name="value")
    elif metric_type == "avg":
        result = df.groupby(group_cols)["value"].mean().reset_index()
    elif metric_type == "max":
        result = df.groupby(group_cols)["value"].max().reset_index()
    elif metric_type == "min":
        result = df.groupby(group_cols)["value"].min().reset_index()
    elif metric_type == "percentage":
        # Calculate percentage distribution
        total = df["value"].sum()
        result = df.groupby(group_cols)["value"].sum().reset_index()
        result["value"] = (result["value"] / total * 100).round(2)
    else:
        result = df.groupby(group_cols)["value"].sum().reset_index()
    
    return result.to_dict("records")

# API Endpoints
@app.get("/")
async def root():
    return {"message": "Metrics Dashboard API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/api/validate-spec")
async def validate_spec(request: DashboardRequest):
    """Validate the mex_specs structure"""
    try:
        # Validation logic
        for spec in request.mex_specs:
            if not spec.metric_info.metric_name:
                raise ValueError("metric_name is required")
            if spec.chart_type not in ["line", "bar", "pie", "scatter", "area", "heatmap"]:
                raise ValueError(f"Unsupported chart type: {spec.chart_type}")
            for filter_spec in spec.filters:
                if filter_spec.operator not in ["EQ", "NEQ", "GT", "LT", "GTE", "LTE", "CONTAINS", "IN"]:
                    raise ValueError(f"Unsupported operator: {filter_spec.operator}")
        
        return {
            "valid": True,
            "message": "Specification is valid",
            "specs_count": len(request.mex_specs),
            "confidence_score": request.confidence_score
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/process-spec")
async def process_spec(request: DashboardRequest):
    """Process the mex_specs and return dashboard data"""
    try:
        results = []
        
        for spec in request.mex_specs:
            # Generate sample data
            raw_data = generate_sample_data(spec)
            
            # Apply filters
            filtered_data = apply_filters(raw_data, spec.filters)
            
            # Aggregate data
            aggregated_data = aggregate_data(filtered_data, spec)
            
            # Format for frontend
            result = {
                "metric_name": spec.metric_info.metric_name,
                "metric_type": spec.metric_info.metric_type,
                "chart_type": spec.chart_type,
                "group_by": spec.group_by,
                "filters": [f.dict() for f in spec.filters],
                "data": aggregated_data[:50],  # Limit for performance
                "total_records": len(aggregated_data)
            }
            results.append(result)
        
        return {
            "status": "success",
            "confidence_score": request.confidence_score,
            "results": results,
            "timestamp": datetime.now().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/fetch-data")
async def fetch_data(request: DataRequest):
    """Fetch data for a specific metric specification"""
    try:
        # Generate or fetch data
        raw_data = generate_sample_data(request.spec, request.limit or 1000)
        
        # Apply filters
        filtered_data = apply_filters(raw_data, request.spec.filters)
        
        # Aggregate if needed
        if request.spec.group_by:
            data = aggregate_data(filtered_data, request.spec)
        else:
            data = filtered_data
        
        return {
            "status": "success",
            "data": data[:request.limit] if request.limit else data,
            "total_records": len(data),
            "applied_filters": len(request.spec.filters),
            "timestamp": datetime.now().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/export-dashboard")
async def export_dashboard(request: DashboardRequest):
    """Export dashboard configuration and data"""
    try:
        # Process all specs
        export_data = []
        
        for spec in request.mex_specs:
            raw_data = generate_sample_data(spec)
            filtered_data = apply_filters(raw_data, spec.filters)
            aggregated_data = aggregate_data(filtered_data, spec)
            
            export_data.append({
                "spec": spec.dict(),
                "data": aggregated_data
            })
        
        return {
            "status": "success",
            "export": {
                "confidence_score": request.confidence_score,
                "specs_count": len(request.mex_specs),
                "data": export_data,
                "exported_at": datetime.now().isoformat()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Sample endpoint to get available metrics (for demo)
@app.get("/api/available-metrics")
async def get_available_metrics():
    """Return list of available metrics for demo"""
    return {
        "metrics": [
            {
                "name": "revenue_by_region",
                "type": "sum",
                "dimensions": ["region", "quarter", "year"]
            },
            {
                "name": "user_growth",
                "type": "count",
                "dimensions": ["month", "status"]
            },
            {
                "name": "product_distribution",
                "type": "percentage",
                "dimensions": ["product_category"]
            },
            {
                "name": "sales_performance",
                "type": "avg",
                "dimensions": ["salesperson", "product", "region"]
            },
            {
                "name": "customer_satisfaction",
                "type": "avg",
                "dimensions": ["category", "region", "time_period"]
            }
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
