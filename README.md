# Metrics Specification Dashboard Demo

A dynamic dashboard generator that creates visualizations from JSON metric specifications (mex_specs).

## Project Structure

```
mex-dashboard-demo/
├── frontend/               # React TypeScript application
│   ├── src/
│   │   ├── App.tsx        # Main dashboard component
│   │   ├── index.tsx      # React entry point
│   │   └── index.css      # Tailwind CSS styles
│   ├── public/
│   └── package.json
│
└── backend/               # Python FastAPI backend
    ├── main.py           # API endpoints
    └── requirements.txt  # Python dependencies
```

## Features

- **JSON Input**: Accepts `mex_specs` format JSON
- **Dynamic Charts**: Generates bar, line, pie, scatter, and area charts
- **Metric Types**: Supports sum, count, avg, max, min, percentage
- **Filters**: Apply filters with operators (EQ, NEQ, GT, LT, etc.)
- **Grouping**: Group data by multiple dimensions
- **Confidence Score**: Visual confidence indicator

## Quick Start

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The app will run at http://localhost:3000

### Backend Setup (Optional)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

The API will run at http://localhost:8000

## Sample JSON Format

```json
{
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
    }
  ],
  "confidence_score": 0.92
}
```

## Chart Types Supported

- `bar` - Bar charts
- `line` - Line charts  
- `pie` - Pie charts
- `scatter` - Scatter plots
- `area` - Area charts

## Metric Types

- `sum` - Sum aggregation
- `count` - Count records
- `avg` - Average values
- `max` - Maximum values
- `min` - Minimum values
- `percentage` - Percentage distribution

## Filter Operators

- `EQ` - Equals
- `NEQ` - Not equals
- `GT` - Greater than
- `LT` - Less than
- `GTE` - Greater than or equal
- `LTE` - Less than or equal
- `CONTAINS` - Contains string
- `IN` - In list (comma-separated)

## API Endpoints (Backend)

- `GET /` - API info
- `GET /health` - Health check
- `POST /api/validate-spec` - Validate JSON specification
- `POST /api/process-spec` - Process spec and return data
- `POST /api/fetch-data` - Fetch data for specific metric
- `POST /api/export-dashboard` - Export dashboard configuration
- `GET /api/available-metrics` - Get list of available metrics

## Deployment

### Frontend (AWS S3 + CloudFront)

```bash
npm run build
aws s3 sync build/ s3://your-bucket-name --acl public-read
```

### Backend (AWS Lambda)

Use the Serverless Framework or AWS SAM for deployment.

### Docker

```bash
docker build -t mex-dashboard .
docker run -p 3000:3000 mex-dashboard
```

## Environment Variables

Create a `.env` file in the frontend directory:

```env
REACT_APP_API_URL=http://localhost:8000
```

## Tech Stack

### Frontend
- React 18 with TypeScript
- Recharts for visualizations
- Tailwind CSS for styling
- Lucide React for icons

### Backend
- FastAPI (Python)
- Pandas for data processing
- Pydantic for validation
- Uvicorn for ASGI server

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT

## Contact

For questions or support, please contact your development team.
